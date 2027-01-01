/* The design trial's own promises (issue 052).

   The candidate designs sit beside today's page in the header menu. They look
   different and they say different things: each is the redesign plan made real.
   So these are the promises that hold whichever one is on screen. Signal, the
   control, is untouched. A price, a limit or a quotation on the page is the
   product's own. What the owner asked to keep is there word for word, and what
   the audit found to be untrue is not. Every page of the site is in it, put
   together the same way. How each one actually paints is measured in a browser,
   in tests/integration/home-workflow.test.mjs and pages.test.mjs. */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { DEMO_TRANSCRIPT, DEMO_SUMMARY } from '../../website/app/demo.js'
import { pathUsd } from '../../website/app/workflow.js'
import { USD_TO_GBP } from '../../website/app/config.js'
import { MAX_BYTES } from '../../website/app/audio-normalise.js'
import { versions, words, sharedFooter, TRIAL } from './page-versions.mjs'

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../website')
const read = (p) => readFileSync(path.join(site, p), 'utf8')
const sheet = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, '')
const css = sheet('home-designs.css')
const home = versions(read('index.html'))

/* ── Signal is untouched ───────────────────────────────────────────────── */

/* Every rule as [selector, declarations], whatever @media it sits in. Keyframes
   are stops, not selectors: they paint nothing until a scoped rule names them. */
const rulesOf = (css) => [...css.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, '')
    .replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, sel, body]) => [sel.replace(/\s+/g, ' ').trim(), body])
/* The main page's sheet, every other page's, and the workbench's. */
const SHEETS = { 'home-designs.css': 150, 'page-designs.css': 120, 'app/app-designs.css': 50 }

const splitList = (sel) => {            // top-level commas only: :is(a,b) is one selector
    const out = ['']
    let depth = 0
    for (const c of sel) {
        if (c === '(') depth++
        if (c === ')') depth--
        if (c === ',' && !depth) out.push('')
        else out[out.length - 1] += c
    }
    return out.map(s => s.trim())
}

for (const [file, least] of Object.entries(SHEETS)) {
    const rules = rulesOf(sheet(file))

    test(`no rule in ${file} can reach today's design`, () => {
        assert.ok(rules.length > least, `the stylesheet was parsed (${rules.length} rules)`)
        const design = /^\[data-vd-(trial|theme="(markedup|copies|reply|boil)")\]/
        for (const [list] of rules) for (const sel of splitList(list))
            assert.ok(design.test(sel), `"${sel}" is not scoped to a design on trial`)
    })

    test(`${file} changes how the page looks and adds no words to it`, () => {
        for (const [sel, body] of rules) for (const [, v] of body.matchAll(/(?:^|;)\s*content\s*:\s*([^;]+)/g))
            assert.equal(v.trim(), '""', `${sel} writes text from the stylesheet`)
    })
}

/* A page writes --ink or --line, and vd-tokens.css says what colour that is. A
   design may choose another colour for one of them. One used --line for a width of
   its own, on the whole page, and every outline drawn in it was gone in three designs. */
test('a name the pages use for a colour is a colour in every design', () => {
    const names = [...sheet('vd-tokens.css').matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1])
    const taken = new Set(names.filter(n => !n.startsWith('--vd-') && n !== '--radius'))
    assert.ok(taken.has('--line') && taken.has('--ink'), [...taken].join(' '))
    for (const file of Object.keys(SHEETS)) for (const [sel, body] of rulesOf(sheet(file)))
        for (const [, name, value] of body.matchAll(/(?:^|;)\s*(--[\w-]+)\s*:\s*([^;]+)/g))
            if (taken.has(name)) assert.match(value, /^(var\(--vd-|transparent$)/, `${file}: ${sel} makes ${name} something else`)
})

test('only vd-theme.js says which designs are on trial, and only for those', () => {
    const theme = read('vd-theme.js')
    const list = /var TRIAL = \{([^}]*)\}/.exec(theme)?.[1] ?? ''
    assert.deepEqual([...list.matchAll(/(\w+): true/g)].map(m => m[1]), TRIAL)
    // A page that carried the attribute in its own HTML would be on trial in Signal.
    const marked = readdirSync(site, { recursive: true }).filter(f => f.endsWith('.html') && !f.startsWith('design/'))
        .filter(f => /<html[^>]*\sdata-vd-trial/.test(read(f)))
    assert.deepEqual(marked, [])
})

test('Signal\'s page holds nothing of the designs on trial', () => {
    for (const theirs of ['class="example"', '<vd-boil', 'class="short"', 'id="example"', 'data-tool=', 'data-in=', '<template'])
        assert.ok(!home.signal.includes(theirs), `${theirs} is in the page Signal shows`)
})

/* ── the worked example ────────────────────────────────────────────────── */

const part = (html, cls) => {
    const at = html.search(new RegExp(`<(p|div|ul|dl)\\b[^>]*class="${cls}[ "]`))
    assert.ok(at >= 0, `the page has a .${cls}`)
    const tag = /<([a-z]+)/.exec(html.slice(at))[1]
    return html.slice(at, html.indexOf(`</${tag}>`, at))
}
const demo = words(DEMO_TRANSCRIPT), debrief = words(DEMO_SUMMARY.replace(/\*\*|\[you\] /g, ''))
/** Whatever stands between two cuts has to be in the original, in those words. */
const quotes = (text, original, least) => {
    const pieces = text.split('…').map(s => s.replace(/^[."\s]+|[.?"\s]+$/g, '')).filter(Boolean)
    assert.ok(pieces.length >= least, text)
    for (const p of pieces) assert.ok(original.includes(p), `the demo never says "${p}"`)
}

/* On the first screen three of them show a finished debrief, and Boil it down shows
   a friend's note that the reader boils down. Further down all four show the demo. */
for (const design of TRIAL) {
    const page = home[design], pot = design === 'boil'

    test(`${design}: the example says what it is, wherever it stands`, () => {
        if (pot) assert.match(words(part(page, 'pot-note')), /^This is a scripted note from a friend, not a real recording\. Nothing in it is rewritten\.$/)
        else {
            assert.match(words(part(page, 'ex-note')), /^This is a scripted example, not a real recording\. The picture is an illustration\.$/)
            assert.match(words(page), /Scripted example/)                   // the short one, on a phone
        }
        assert.match(words(part(page, 'gets-foot')), pot ? /^This is a scripted example\. We made some words larger/ : /^This is a scripted example\. We added the highlights/)
        assert.match(words(part(page, 'gets-drawn')), /Illustration only$/)
        assert.match(words(part(page, 'ask')), /To agree the wording/)
        assert.match(words(page), /Illustration, based on the scripted demo/)
    })

    test(`${design}: the example quotes the scripted demo, cutting only where it shows a cut`, () => {
        if (!pot) quotes(words(/<div class="ex-said">[\s\S]*?<p>([\s\S]*?)<\/p>/.exec(page)[1]), demo, 6)
        quotes(words(/<div class="gets-said">[\s\S]*?<p>([\s\S]*?)<\/p>/.exec(page)[1]), demo, 4)
        for (const [, li] of (part(page, 'gets-written') + part(page, 'gets-todo')).matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g))
            quotes(words(li), debrief, 1)
    })

    test(`${design}: the picture is one picture, wherever it is shown`, () => {
        const drawn = [...page.matchAll(/<svg viewBox="0 0 480 330"[\s\S]*?<\/svg>/g)].map(m => m[0].replace(/\s+/g, ' '))
        assert.equal(drawn.length, pot ? 1 : 2)
        assert.equal(new Set(drawn).size, 1)
    })
}

/* The page marks what matters in the note, and <vd-boil> does the rest: that it
   rewrites nothing is tested where it runs, in website/tests/browser. */
test('boil: at its end the note says four things, and a small screen never loses them all', () => {
    const note = /<vd-boil\b[\s\S]*?<\/vd-boil>/.exec(home.boil)[0]
    const subjects = [...note.matchAll(/<p(?: data-spare="(\d)")?>([\s\S]*?)<\/p>/g)].map(([, spare, html]) => ({ spare: +spare || 0,
        point: [...html.matchAll(/<span\s+data-keep="3">([\s\S]*?)<\/span>/g)].map(m => words(m[1])).join(' ') }))
    assert.deepEqual(subjects.map(s => s.point).filter(Boolean),
        ['Saturday, not Friday.', 'bring the big pan,', "Jo can't eat nuts,", 'tell me by Wednesday'])
    const spare = subjects.map(s => s.spare).filter(Boolean)
    assert.deepEqual([...spare].sort(), spare.map((_, i) => i + 1), 'two subjects would be left out at the same time')
    assert.ok(subjects.filter(s => !s.spare).length >= 2 && subjects.every(s => s.spare || s.point), 'what is never left out has a point')
})

test('the short example quotes the demo too', () => {
    quotes(words(part(home.markedup, 'short-said')), demo, 2)
    quotes(words(part(home.copies, 'short-said')).replace(/^Transcript/, ''), demo, 2)
    assert.equal(words(part(home.reply, 'ex-line')), words(DEMO_SUMMARY.split('## In one sentence')[1]))
})

/* ── what it says about the product ────────────────────────────────────── */

test('the prices on the page are the limits the workflow declares', () => {
    const def = JSON.parse(read('app/workflows/standard.json'))
    const pence = (o) => pathUsd(def, { translate: true, language: 'English', ...o }) * USD_TO_GBP * 100
    const alone = `${pence({ infographic: false }).toFixed(1)}p`, drawn = `${Math.round(pence({ infographic: true }))}p`
    for (const d of TRIAL) {
        const said = words(home[d])
        assert.deepEqual([...said.matchAll(/(?<![£\d.])\d+(?:\.\d+)?p\b/g)].map(m => m[0]), [alone, alone, drawn], d)
        assert.ok(said.includes(`Up to ${alone}`) && said.includes(`Up to ${drawn} in total`), d)
        // The bar that shows one inside the other is drawn to the same numbers.
        const [, a, b] = /\.most\{display:grid;grid-template-columns:minmax\(0,([\d.]+)fr\) minmax\(0,([\d.]+)fr\)/.exec(css)
        assert.ok(Math.abs(a / (+a + +b) - pence({ infographic: false }) / pence({ infographic: true })) < .01, 'the bar is to scale')
    }
    // Agents are told the same two amounts.
    assert.ok(words(read('llms.txt')).includes(`shown before each run: ${alone}, or ${drawn} with an infographic`), 'llms.txt')
})

test('the size limit on the page is the one the tool keeps', () => {
    for (const d of TRIAL) assert.ok(words(home[d]).includes(`A file can be up to ${MAX_BYTES / 1024 / 1024} MB.`), d)
})

/* The owner asked for these to stay as they are, in every design. */
const KEPT = [
    'Getting a key takes about two minutes',
    'If your device can produce an audio file, this will read it.',
    'A 42-second note, transcript + debrief ~£0.003',
    'A three-minute note, everything on under £0.20',
    'What VoiceDebrief adds nothing',
    'Chat apps are named here descriptively. VoiceDebrief is not affiliated with, or endorsed by, any of them.',
    'There is no plan, no credit and no card on this site',
    'Site content under CC BY 4.0, code under Apache 2.0.',
]
const footer = sharedFooter(read('components/vd-footer/v0/v0.1/v0.1.1/vd-footer.js')).html
test('what was to stay is there word for word, in every design', () => {
    for (const [d, html] of Object.entries(home)) {
        const said = words(html.replace(/<\/span><span>/g, '</span> <span>').replace('<vd-footer>', footer))
        for (const line of KEPT) assert.ok(said.includes(line), `${d} no longer says "${line}"`)
    }
})

/* The audit found no evidence for these, or evidence against them. */
const NOT_SO = [/nothing of it remains anywhere/, /straight into this page/, /\bamr\b/i, /on real runs/, /a few pence at most/,
    /four artefacts/, /only if asked/, /already\s+there/, /no upload/i, /everything runs in/i]
test('what the audit found untrue is not said by the designs on trial', () => {
    for (const d of TRIAL) for (const claim of NOT_SO)
        assert.doesNotMatch(words(home[d]), claim, d)
})

/* ── every other page ──────────────────────────────────────────────────── */

/* Found, not listed. The three that a build writes are read from their templates;
   the workbench in other languages is written from /app/, so /app/ answers for it. */
const templates = path.resolve(site, '../scripts/templates')
const PAGES = Object.fromEntries([
    ...readdirSync(site, { recursive: true }).map(f => String(f).split(path.sep).join('/'))
        .filter(f => /(^|\/)(index|404)\.html$/.test(f) && !/^(design|tests|components|content|fonts|shared|updates|videos|user-guide)\/|^app\/\w\w-/.test(f))
        .map(f => ['/' + f.replace(/index\.html$/, ''), read(f)]),
    ...['updates', 'videos', 'user-guide'].map(n => [`/${n}/`, readFileSync(path.join(templates, `${n}.html`), 'utf8')]),
])

test('every page is in the trial, with the same parts, and gives Signal none of them', () => {
    assert.ok(Object.keys(PAGES).length >= 22, Object.keys(PAGES).join(' '))
    const count = (html, re) => (html.match(re) || []).length
    for (const [at, html] of Object.entries(PAGES)) for (const [design, shown] of Object.entries(versions(html))) {
        const trial = design !== 'signal', where = `${at} in ${design}`
        assert.equal(count(shown, /<h1\b/g), 1, `${where}: one main heading`)
        assert.equal(count(shown, /<vd-footer>/g), +trial, `${where}: the shared footer`)
        if (trial) assert.equal(count(shown, /<footer\b/g), 0, `${where}: today's footer as well as the new one`)
        if (trial && at !== '/') assert.equal(count(shown, /class="(page-head|hero)[^"]*" data-group="(product|help|built|about)"/g), 1, `${where}: the shared heading`)
        assert.match(html, at === '/' ? /href="\/home-designs\.css"/ : /href="(\/|(\.\.\/)+)page-designs\.css"/, where)
    }
})

test('the page for an address that is not there works at any depth', () => {
    for (const [, to] of PAGES['/404.html'].matchAll(/\b(?:href|src)="([^"]+)"/g))
        assert.match(to, /^\//, `${to} would be looked for beside the address that was not found`)
})

test('the About page can be found, by a person, a search engine and an agent', () => {
    const nav = read('components/wa-site-nav/v0/v0.1/v0.1.17/wa-site-nav.js')
    assert.match(nav, /'\/about\/', 'About and contact'/)
    assert.match(readFileSync(path.join(site, '../scripts/build_content.py'), 'utf8'), /\('\/about\/', None\)/)
    assert.match(read('llms.txt'), /https:\/\/voicedebrief\.ai\/about\//)
    assert.ok(existsSync(path.join(site, 'about/index.html')))
})

/* The workbench is held in Signal's colours, because its panels print the dark
   band's ink straight onto its paper. A design on trial may take it over only
   while those two are one colour (pin() in vd-theme.js). */
test('the workbench may follow a design whose paper is the ink of its dark band, and only then', () => {
    const tokens = sheet('vd-tokens.css')
    for (const d of TRIAL) {
        const block = new RegExp(`\\[data-vd-theme="${d}"\\]\\s*\\{([^}]*--vd-c:[^}]*)\\}`).exec(tokens)?.[1] ?? ''
        const [paper, ink] = ['--vd-c', '--vd-ki'].map(t => new RegExp(`${t}:\\s*([^;]+)`).exec(block)?.[1].trim().toUpperCase())
        assert.ok(paper && paper === ink, `${d}: paper ${paper}, ink ${ink}`)
    }
})
