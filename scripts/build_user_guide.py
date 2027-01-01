#!/usr/bin/env python3
"""Build the user guide from the QA-to-docs captures (issue 038, M-qtd-2).

The guide is not written by hand and is never hand-illustrated. Its pictures are
the screenshots the QA journeys took while PROVING the product works: if a shot
is on this page, a test drove the real app to that exact state on CI. That is the
whole point of QA-to-docs — docs that cannot quietly drift from the product,
because the same run that captures them also asserts the behaviour.

Inputs
  tests/qa-to-docs/journeys.json      the shot manifest: id, caption, slot
  website/user-guide/screenshots/     the baselines, committed by CI only

Outputs (generated, not committed — see .gitignore)
  website/user-guide/index.html       rendered from scripts/templates/user-guide.html
  website/user-guide/guide.json       the same structure as data, for agents

A shot with no baseline yet renders as an honest placeholder rather than a broken
image: on the very first CI run the manifest exists and the PNGs do not, and the
page must still build. Never invent a caption for a picture that was not taken.

Run:  python3 scripts/build_user_guide.py [--check] [--out website]
"""

import argparse, html, json, os, struct, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, 'tests/qa-to-docs/journeys.json')
TEMPLATE = os.path.join(ROOT, 'scripts/templates/user-guide.html')

# The guide's shape. Slots in journeys.json are "<section>/<anchor>"; a shot
# whose section is not listed here is a manifest error, not a silent omission —
# adding a journey should force a deliberate decision about where it is taught.
SECTIONS = [
    ('getting-started', 'Getting started',
     'What you need before the first voice note: the page, and nothing else. No '
     'account, nothing to install, and no key until something is ready to run.'),
    ('one-pass', 'The one pass',
     'Drop the voice note in and everything happens in a single pass — transcript, '
     'a translation when you need one, the debrief, and an infographic if you asked '
     'for one. Your OpenRouter key is asked for at the moment it is needed, once.'),
    ('chat', 'Chatting with your materials',
     'Once the pass is done you can talk to what it produced — and ask the assistant '
     'to do the work, not just describe it.'),
]

# The designs on trial (issue 052) start with the tool on the main page,
# which this guide never showed, and teach the workbench after it. Its sections
# keep their addresses.
TRIAL_SECTIONS = [
    ('main-page', 'On the main page',
     'This is the whole job: add a recording, and read the debrief.'),
    ('getting-started', 'In the workbench',
     'The workbench is the same tool with everything opened up. Take a finished result '
     'there to question it or change it, or start there.'),
    ('one-pass', 'A run in the workbench',
     'The steps are the ones on the main page. Here you can see more of them, and change more.'),
    ('chat', 'Talk to your recording',
     'Once there is a result, ask about it in your own words, or ask for it to be changed.'),
]
GUIDES = {'': SECTIONS, 'trial': TRIAL_SECTIONS}
DESIGNS = ('markedup', 'copies', 'reply', 'boil', 'scale', 'talk', 'machine')


def load_manifest(problems):
    if not os.path.exists(MANIFEST):
        problems.append(f'missing manifest: {os.path.relpath(MANIFEST, ROOT)}')
        return []
    with open(MANIFEST, encoding='utf-8') as f:
        shots = json.load(f).get('shots', [])
    seen_slots = set()
    out = []
    for s in shots:
        where = f'shot {s.get("id", "?")}'
        for field in ('id', 'caption', 'slot'):
            if not s.get(field):
                problems.append(f'{where}: missing "{field}"')
        slot = s.get('slot', '')
        if '/' not in slot:
            problems.append(f'{where}: slot "{slot}" must be "<section>/<anchor>"')
            continue
        guide = s.get('guide', '')
        if guide not in GUIDES:
            problems.append(f'{where}: "guide" must be "trial" or left out, got {guide!r}')
            continue
        known = [k for k, _, _ in GUIDES[guide]]
        section, anchor = slot.split('/', 1)
        if section not in known:
            problems.append(f'{where}: unknown section "{section}" — add it to SECTIONS '
                            f'in build_user_guide.py (known: {", ".join(known)})')
            continue
        if (guide, slot) in seen_slots:
            problems.append(f'{where}: duplicate slot "{slot}" — two shots cannot teach the same step')
        seen_slots.add((guide, slot))
        if guide and not s.get('title'):
            problems.append(f'{where}: missing "title"')
        designs = s.get('designs', [])
        if designs and (not guide or set(designs) != set(DESIGNS)):
            problems.append(f'{where}: "designs" must name every design on trial, or be left out')
        theirs = s.get('in', {})       # a title or a caption of one design's own
        if any(d not in designs or not words or set(words) - {'title', 'caption'} for d, words in theirs.items()):
            problems.append(f'{where}: "in" gives a design the shot is taken in a "title" or a "caption"')
        out.append({'id': s['id'], 'caption': s.get('caption', ''), 'section': section,
                    'anchor': anchor, 'journey': s.get('journey', ''),
                    **({'guide': guide, 'title': s.get('title', '')} if guide else {}),
                    **({'designs': designs} if designs else {}),
                    **({'in': theirs} if theirs else {}),
                    **({'scale': s['scale']} if s.get('scale', 1) != 1 else {})})
    return out


def png_size(path):
    """Its real size, so the page keeps the right space for a picture that has not
    arrived yet. Every shot used to claim 1280x800, and most are not."""
    with open(path, 'rb') as f:
        head = f.read(24)
    return struct.unpack('>II', head[16:24]) if head[:8] == b'\x89PNG\r\n\x1a\n' else (1280, 800)


def render(shots, shot_dir, guide=''):
    """One <section> per guide section, one figure per shot, in manifest order. A
    shot taken in several designs is as many figures, and the page keeps the one for
    the design it is shown in (data-in, see website/vd-theme.js)."""
    blocks, captured, missing = [], 0, 0
    pictures = [dict(s, **s.get('in', {}).get(d, {}), file=f'{s["id"]}--{d}' if d else s['id'], design=d)
                for s in shots if s.get('guide', '') == guide for d in s.get('designs', [''])]
    for key, label, blurb in GUIDES[guide]:
        group = [s for s in pictures if s['section'] == key]
        if not group:
            continue
        figures = []
        for s in group:
            png = f'{s["file"]}.png'
            exists = os.path.exists(os.path.join(shot_dir, png))
            captured += exists
            missing += not exists
            cap = html.escape(s['caption'], quote=False)
            alt = s['caption']
            if guide:      # the words are beside the picture, so its own say what it is a picture of
                cap = f'<h3>{html.escape(s["title"], quote=False)}</h3> <p>{cap}</p>'
                alt = f'{s["title"]}: how it looks on the page.'
            if exists:
                k = s.get('scale', 1)      # taken larger than life, so shown at its real size and sharp
                w, h = (n // k for n in png_size(os.path.join(shot_dir, png)))
                sharp = f' srcset="screenshots/{png} {k}x"' if k != 1 else ''
                room = f' style="--w:{w}px"' if guide else ''    # its own width, before it has arrived
                media = (f'        <img src="screenshots/{png}"{sharp} alt="{html.escape(alt, quote=True)}"\n'
                         f'             loading="lazy" width="{w}" height="{h}"{room}>')
            else:
                media = ('        <div class="shot__pending">This screenshot has not been captured yet — '
                         'it appears here automatically once CI has run the journey that takes it.</div>')
            figures.append(
                f'      <figure class="shot" id="{html.escape(s["anchor"], quote=True)}"'
                + (f' data-in="{s["design"]}"' if s['design'] else '') + '>\n'
                f'{media}\n'
                f'        <figcaption>{cap}</figcaption>\n'
                f'      </figure>')
        blocks.append(
            f'    <section class="guide-group" id="{key}">\n'
            f'      <h2>{html.escape(label, quote=False)}</h2>\n'
            f'      <p class="guide-group__blurb">{html.escape(blurb, quote=False)}</p>\n'
            + '\n'.join(figures) + '\n    </section>')

    if not blocks:
        body = ('    <p class="guide-empty">The guide is assembled from the QA journeys, and none are '
                'published yet. <a href="/app/">The app itself</a> is the quickest look in the meantime.</p>')
    else:
        body = '\n\n'.join(blocks)
    return body, captured, missing


def build(out_dir, check_only=False):
    problems = []
    shots = load_manifest(problems)
    shot_dir = os.path.join(out_dir, 'user-guide/screenshots')
    body, captured, missing = render(shots, shot_dir)
    trial, more, fewer = render(shots, shot_dir, 'trial')
    captured, missing = captured + more, missing + fewer

    if problems:
        for p in problems:
            print(f'  ERROR  {p}', file=sys.stderr)
        return 1

    if check_only:
        print(f'user guide ok: {len(shots)} shot(s) across {len(SECTIONS)} section(s); '
              f'{captured} captured, {missing} awaiting CI')
        return 0

    with open(TEMPLATE, encoding='utf-8') as f:
        page = f.read().replace('<!--GUIDE-->', body).replace('<!--GUIDE-TRIAL-->', trial)
    dest = os.path.join(out_dir, 'user-guide')
    os.makedirs(dest, exist_ok=True)
    with open(os.path.join(dest, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(page)
    with open(os.path.join(dest, 'guide.json'), 'w', encoding='utf-8') as f:
        json.dump({'note': 'Generated by scripts/build_user_guide.py from tests/qa-to-docs/journeys.json. '
                           'Every screenshot was taken by a passing QA journey.',
                   'sections': [{'key': k, 'label': l, 'blurb': b} for k, l, b in SECTIONS],
                   'trial_sections': [{'key': k, 'label': l, 'blurb': b} for k, l, b in TRIAL_SECTIONS],
                   'shots': shots}, f, indent=2)
        f.write('\n')
    print(f'built the user guide: {len(shots)} shot(s), {captured} captured, {missing} awaiting CI')
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', default=os.path.join(ROOT, 'website'), help='site directory to write into')
    ap.add_argument('--check', action='store_true', help='validate the manifest, write nothing')
    args = ap.parse_args()
    return build(args.out, check_only=args.check)


if __name__ == '__main__':
    sys.exit(main())
