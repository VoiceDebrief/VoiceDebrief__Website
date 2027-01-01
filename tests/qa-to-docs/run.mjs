/* QA-to-docs (issue 038, review pack v0.1.20 doc 08): one run, three outputs —
   a pass/fail QA verdict over the key user journeys, the screenshots that ARE
   the user docs, and an image-diff gate that tells pixel noise from real UI
   change.

   Journeys are deterministic and keyless: the scripted OpenRouter (same
   playbook as the chat-loop integration test) returns identical output every
   run; animations are disabled; dynamic regions (version chip, costs,
   latencies) are masked per the manifest.

   Baseline policy (M-qtd-3, Dinis 7 Aug — REPLACES M-qtd-1's blocking gate):
   baselines live in website/user-guide/screenshots/ and are ONLY ever produced
   by CI (a laptop's font rendering differs). A changed shot UPDATES its baseline
   and is LOGGED; it does not fail the run. UX changes are expected, and a pixel
   threshold cannot tell an intended redesign from a regression — it can only
   tell that something moved. What matters is whether the change landed where the
   work was supposed to land, and that judgement belongs to an agent reading the
   log, not to a number in a test.

   So each run produces:
     output/candidates/  shots with no baseline yet  → CI commits them
     output/updated/     shots whose picture moved   → CI commits them
     output/<id>.diff.png  where it moved (artifact only, never committed)
     output/changes.json the run's verdict as data   → CI turns it into
                         website/user-guide/baseline-changes.md, the review log,
                         each entry tied to the commit and CI run that moved it.

   Environment:
     SITE_DIR, TOOLS_ORIGIN, MIRROR_DIR, CHROMIUM_PATH   as the integration tests
     UPDATE_BASELINES=1   write captures straight into the baseline dir
                          (intended for the CI refresh flow, not laptops)

   Run: node tests/qa-to-docs/run.mjs */

import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { PNG } from 'pngjs'
import pixelmatch from 'pixelmatch'
import { installMockOpenRouter } from './mock-openrouter.mjs'
import { EXAMPLE, QUESTION, TRANSLATE } from './worked-example.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SITE_DIR = process.env.SITE_DIR || path.join(repo, 'website')
const TOOLS_ORIGIN = process.env.TOOLS_ORIGIN || 'https://dev.tools.sgraph.ai'
const MIRROR_DIR = process.env.MIRROR_DIR || ''
const UPDATE = process.env.UPDATE_BASELINES === '1'
const PORT = 8127

const manifest = JSON.parse(readFileSync(path.join(repo, 'tests/qa-to-docs/journeys.json'), 'utf8'))
const BASELINE_DIR = path.join(repo, 'website/user-guide/screenshots')
const OUT_DIR = path.join(repo, 'tests/qa-to-docs/output')
const CANDIDATE_DIR = path.join(OUT_DIR, 'candidates')
const UPDATED_DIR = path.join(OUT_DIR, 'updated')

let failures = 0, candidates = 0
const seen = new Set()     // the pictures this run took
// Shots whose picture moved this run. Written to output/changes.json for the
// commit job, which turns it into the reviewable log the agent reads.
const changes = []
const check = (n, ok, x = '') => { console.log(`${ok ? 'ok ' : 'FAIL'}  ${n}${x ? '  — ' + x : ''}`); if (!ok) failures++ }

const site = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', SITE_DIR], { stdio: 'ignore' })
await new Promise(r => setTimeout(r, 1200))

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox', '--force-device-scale-factor=1', ...(MIRROR_DIR ? ['--no-proxy-server'] : [])] })
const errs = []

/* One tab with a memory of its own: the scripted model in place of OpenRouter, the
   local copy of the engine where there is one, and deterministic rendering (no
   animations, no blinking caret, no smooth scroll). `example` scripts the worked
   example (issue 052); `design` opens the site in one of the designs on trial. */
async function open({ example = null, design = '', scale = 1, width = manifest.viewport.width } = {}) {
    const context = await browser.newContext({ viewport: { ...manifest.viewport, width }, deviceScaleFactor: scale, reducedMotion: 'reduce' })
    const page = await context.newPage()
    page.on('pageerror', e => errs.push(String(e).slice(0, 180)))
    if (MIRROR_DIR) {
        await page.route(TOOLS_ORIGIN + '/**', route => {
            const u = new URL(route.request().url())
            try { route.fulfill({ body: readFileSync(path.join(MIRROR_DIR, u.pathname)), contentType: 'text/javascript',
                headers: { 'access-control-allow-origin': '*' } }) }
            catch { route.fulfill({ status: 404, body: 'not mirrored' }) }
        })
    }
    await installMockOpenRouter(page, { example })
    await page.addInitScript((design) => {
        if (design) localStorage.setItem('vd.theme', design)
        const style = document.createElement('style')
        style.textContent = '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}html{scroll-behavior:auto!important}'
        document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style))
    }, design)
    if (example) await page.addInitScript((seconds) =>
        Object.defineProperty(HTMLMediaElement.prototype, 'duration', { get: () => seconds }), example.seconds)
    return page
}

const shotsById = Object.fromEntries(manifest.shots.map(s => [s.id, s]))

/* In two designs the tool has no straight edge: a card with round corners on a green
   page, and a machine on a shelf. Cut at its box the first brings bits of the page in
   its corners, and the words of the second touch the frame. So they bring a little of
   what is around them: so many pixels at the top, the sides and the bottom. */
const ROOM = { talk: [14, 14, 14], machine: [20, 20, 0] }

async function capture(page, shot, design = '') {
    const spec = shotsById[shot]
    if (!spec) throw new Error(`shot ${shot} not in journeys.json`)
    if (!(spec.designs || ['']).includes(design)) throw new Error(`shot ${shot} is not declared for "${design}"`)
    const id = design ? `${shot}--${design}` : shot      // a shot in seven designs is seven pictures
    seen.add(id)
    if (design) await page.mouse.move(0, 0)      // whatever the last click left it on is shown as if it were next
    await page.waitForTimeout(350)   // let the last DOM change settle
    const masks = (spec.masks || []).map(sel => page.locator(sel))
    /* Framing (manifest "clip"): absent = the whole page, "viewport" = the first
       screen, any other value = that element. These shots are the user guide, and
       a full-page capture of a long app page buries the thing being taught under
       the hero; framing on the relevant region also shrinks the diff surface, so
       the gate stops reacting to changes elsewhere on the page. */
    const shotOpts = { mask: masks, maskColor: '#0b1f3a', animations: 'disabled' }
    const room = spec.clip === 'vd-workflow' && ROOM[design]
    const around = room && await page.locator(spec.clip).evaluate((el, [above, beside, below]) => {
        const { left, top, width, height } = el.getBoundingClientRect()
        return { x: left + scrollX - beside, y: top + scrollY - above, width: width + 2 * beside, height: height + above + below }
    }, room)
    const png = around ? await page.screenshot({ ...shotOpts, fullPage: true, clip: around })
        : spec.clip && spec.clip !== 'viewport' ? await page.locator(spec.clip).screenshot(shotOpts)
            : await page.screenshot({ ...shotOpts, fullPage: spec.clip !== 'viewport' })
    const baseline = path.join(BASELINE_DIR, `${id}.png`)

    if (UPDATE) {
        mkdirSync(BASELINE_DIR, { recursive: true })
        writeFileSync(baseline, png)
        console.log(`ok    ${id}: baseline updated`)
        return
    }
    if (!existsSync(baseline)) {
        mkdirSync(CANDIDATE_DIR, { recursive: true })
        writeFileSync(path.join(CANDIDATE_DIR, `${id}.png`), png)
        candidates++
        console.log(`ok    ${id}: no baseline yet — candidate captured (commit it to arm the gate)`)
        return
    }
    /* A changed shot RECORDS, it does not block (Dinis, 7 Aug): "UX changes are
       to be expected — what we need to keep an eye on is if the change happened
       in the correct place, and that needs to be done via an agent, not a CI
       pipeline". A pixel gate over an evolving UI only manufactures red builds
       and trains people to refresh baselines without looking.

       So the run stays green, the new capture becomes the baseline, and the
       change is written to the log CI commits — every changed shot named, with
       how much moved, tied to the commit that moved it. The log is the review
       surface; the agent reads it and asks whether the movement is where the
       change was supposed to land. A REGRESSION is still caught — just by a
       reader who can judge intent, not by a threshold that cannot. */
    const a = PNG.sync.read(readFileSync(baseline))
    const b = PNG.sync.read(png)
    mkdirSync(UPDATED_DIR, { recursive: true })
    mkdirSync(OUT_DIR, { recursive: true })

    if (a.width !== b.width || a.height !== b.height) {
        // Reframed: no pixel comparison is meaningful, so report the geometry.
        writeFileSync(path.join(UPDATED_DIR, `${id}.png`), png)
        changes.push({ id, kind: 'resized', from: `${a.width}x${a.height}`, to: `${b.width}x${b.height}`,
                       caption: spec.caption, slot: spec.slot })
        console.log(`ok    ${id}: CHANGED — resized ${a.width}x${a.height} → ${b.width}x${b.height} (new capture recorded — CI commits it as the baseline)`)
        return
    }
    const diff = new PNG({ width: a.width, height: a.height })
    const differing = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 })
    const fraction = differing / (a.width * a.height)
    const limit = spec.threshold ?? manifest.threshold
    if (fraction >= limit) {
        writeFileSync(path.join(UPDATED_DIR, `${id}.png`), png)
        // The diff image travels as an artifact so a reviewer can see WHERE it
        // moved without checking out two commits; it is not committed (bloat).
        writeFileSync(path.join(OUT_DIR, `${id}.diff.png`), PNG.sync.write(diff))
        changes.push({ id, kind: 'changed', pixels: differing, area: a.width * a.height,
                       percent: +(fraction * 100).toFixed(3), threshold: +(limit * 100).toFixed(3),
                       caption: spec.caption, slot: spec.slot })
        console.log(`ok    ${id}: CHANGED — ${(fraction * 100).toFixed(3)}% of pixels moved (new capture recorded — CI commits it as the baseline)`)
    } else {
        console.log(`ok    ${id}: matches baseline (${(fraction * 100).toFixed(3)}% < ${(limit * 100).toFixed(3)}%)`)
    }
}

/* ── The workbench: the one pass, then chat with the materials ──────────────── */

async function workbench() {
    const page = await open()

    // No ?origin= — the parameter is gone (issue 041); the MIRROR_DIR route
    // intercepts requests to the real hardcoded origin instead.
    await page.goto(`http://127.0.0.1:${PORT}/app/`, { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => !!window.__tool, null, { timeout: 30000 })
    check('one-pass: app boots', true)
    await capture(page, '01-app-start')

    /* The journey follows the product's own order, and that order CHANGED with
       issue 060: the key is no longer the first thing on the page. A visitor
       loads a file, sets the options and reads the quoted maximum first; only
       pressing Transcribe asks for a key. The guide is generated from these
       shots, so walking the old order would document a page that no longer
       exists. */

    // [data-sample]: the keyless demo button shares the styling but loads no file.
    await page.locator('.sample-chip[data-sample]').first().click()
    await page.waitForFunction(() => !document.querySelector('#file-section').hidden, null, { timeout: 10000 })
    check('one-pass: sample loads into the options screen', true)
    check('one-pass: no key was asked for to get this far',
        await page.evaluate(() => getComputedStyle(document.querySelector('#key-section')).display === 'none'))
    await capture(page, '03-options')

    // The drawn-SVG model renders the mock's deterministic SVG stream — the
    // image-model path would need a mocked image payload instead. The picker
    // lives on the (still hidden) results card, so set it directly.
    await page.evaluate(() => {
        const sel = document.querySelector('#infographic-model')
        sel.value = 'google/gemini-3.5-flash'
        sel.dispatchEvent(new Event('change'))
    })

    // Transcribe → the key is requested here, and the pass resumes by itself
    // once it is saved: being stopped for a key must not cost the click.
    await page.locator('#go').click()
    const key = page.locator('wa-key-panel input')
    await key.fill('sk-or-v1-mock-qa-to-docs')
    // Named, not positional: the panel gained a change/cancel pair when it
    // learned to collapse (issue 063), so "the button" is now three of them.
    await page.locator('wa-key-panel .wa-key__save').click()
    // v0.1.3 signals a saved key by COLLAPSING the form rather than by rewriting
    // the placeholder — the panel is a setup step and a finished setup step
    // should get out of the way (issue 063).
    await page.waitForFunction(() => {
        const sr = document.querySelector('wa-key-panel').shadowRoot
        const saved = sr.querySelector('.wa-key__saved')
        return saved && !saved.hidden
    }, null, { timeout: 10000 })
    check('one-pass: key saves via the panel', true)
    await capture(page, '02-key-saved')
    // DOM-state predicate only: waitForFunction does not await async
    // predicates on every poll, so window.__tool calls cannot be used here.
    // #work-section hides on wa:pass:complete; the cards unhide as they fill.
    await page.waitForFunction(() =>
        document.querySelector('#work-section').hidden &&
        !document.querySelector('#transcript-card').hidden &&
        !document.querySelector('#summary-card').hidden &&
        !document.querySelector('#infographic-card').hidden, null, { timeout: 60000 })
    const results = await page.evaluate(async () => window.__tool.getResults())
    check('one-pass: transcript arrived', /voice memo/.test(results?.transcript || ''), JSON.stringify(results)?.slice(0, 120))
    check('one-pass: summary arrived', /Key points/.test(results?.summary || ''))
    check('one-pass: infographic drawn', !!results?.svg)
    await capture(page, '04-results')

    // The flow panel over the finished run (issue 043): the declared workflow
    // with the execution trace — "what actually happened".
    await page.locator('wa-flow-panel .wa-flow__toggle').click()
    await page.waitForFunction(() =>
        document.querySelector('wa-flow-panel').shadowRoot.querySelectorAll('.step--done').length >= 4,
        null, { timeout: 10000 })
    check('flow panel shows the executed steps', true)
    await capture(page, '08-flow-run')

    // ── chat with the materials ────────────────────────────────────────────
    await page.locator('wa-chat-panel .wa-chat__toggle').click()
    await page.waitForFunction(() => document.querySelector('wa-chat-panel').shadowRoot
        .querySelector('.wa-chat__panel.open'), null, { timeout: 10000 })
    check('chat: panel opens with context rows', true)
    await capture(page, '05-chat-open')

    const a2 = await page.evaluate(async () => window.__tool.chatExchange({ text: 'Please generate the infographic now.' }))
    check('chat: tool-driven exchange ran one step', a2.steps === 1, String(a2.steps))
    await capture(page, '06-chat-thread')

    const a3 = await page.evaluate(async () => window.__tool.chatExchange({ text: 'Translate the summary into Spanish.' }))
    check('chat: edit exchange ran one step', a3.steps === 1, String(a3.steps))
    await page.waitForFunction(() => !document.querySelector('#summary-edit-note').hidden, null, { timeout: 10000 })
    check('chat: "edited by the assistant" note shows', true)
    await capture(page, '07-chat-edited')
}

/* ── The same walk with the worked example (issue 052) ──────────────────────────
   For the designs on trial: the same product, driven the same way, on a
   recording worth reading. */

const recording = () => ({ name: EXAMPLE.name, mimeType: 'audio/ogg',
    buffer: readFileSync(path.join(repo, 'tests/fixtures/whatsapp-voice-note-1.opus')) })

async function workbenchExample(design) {
    const page = await open({ example: EXAMPLE, design })
    await page.goto(`http://127.0.0.1:${PORT}/app/`, { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => !!window.__tool, null, { timeout: 30000 })
    await capture(page, 'w1-start', design)
    await page.locator('wa-drop-zone input[type=file]').setInputFiles(recording())
    await page.waitForFunction(() => !document.querySelector('#file-section').hidden, null, { timeout: 10000 })
    check(`example, ${design}: the recording is loaded in the workbench`, true)
    await capture(page, 'w2-options', design)
    await page.evaluate(() => {
        const sel = document.querySelector('#infographic-model')
        sel.value = 'google/gemini-3.5-flash'
        sel.dispatchEvent(new Event('change'))
    })
    await page.locator('#go').click()
    await page.locator('wa-key-panel input').fill('sk-or-v1-mock-qa-to-docs')
    await capture(page, 'w3-key', design)
    await page.locator('wa-key-panel .wa-key__save').click()
    await page.waitForFunction(() => document.querySelector('#work-section').hidden &&
        ['transcript', 'summary', 'infographic'].every(c => !document.querySelector(`#${c}-card`).hidden), null, { timeout: 60000 })
    const r = await page.evaluate(async () => window.__tool.getResults())
    check(`example, ${design}: the run produced the worked example`, /Nakamura/.test(r?.transcript || '') && /£11,000/.test(r?.summary || '') && !!r?.svg)
    await capture(page, 'w4-results', design)
    await page.locator('wa-flow-panel .wa-flow__toggle').click()
    await page.waitForFunction(() => document.querySelector('wa-flow-panel').shadowRoot.querySelectorAll('.step--done').length >= 4, null, { timeout: 10000 })
    await capture(page, 'w5-steps', design)
    await page.locator('wa-chat-panel .wa-chat__toggle').click()
    await page.waitForFunction(() => document.querySelector('wa-chat-panel').shadowRoot.querySelector('.wa-chat__panel.open'), null, { timeout: 10000 })
    const drawer = page.locator('wa-chat-panel .wa-chat__drawer > summary').first()
    await drawer.click()                    // what it may read: the thing this picture is about
    await capture(page, 'w6-chat', design)
    await drawer.click()
    await page.evaluate(async (text) => window.__tool.chatExchange({ text }), QUESTION)
    await capture(page, 'w7-ask', design)
    const edit = await page.evaluate(async (text) => window.__tool.chatExchange({ text }), TRANSLATE)
    await page.waitForFunction(() => !document.querySelector('#summary-edit-note').hidden, null, { timeout: 10000 })
    check(`example, ${design}: asking for a change makes it`, edit.steps === 1, String(edit.steps))
    await page.locator('wa-chat-panel .wa-chat__close').click()      // it would cover the change
    await capture(page, 'w8-changed', design)
}

/* ── The main page, in each design on trial (issue 052) ─────────────────────────
   Where everybody starts, and the guide never showed it. */

async function mainPage(design) {
    // Three copies sets the tool in two columns when there is room, and the newer ones
    // give a result the whole window. A picture that wide is too small to read on a phone.
    const page = await open({ example: EXAMPLE, design, scale: shotsById['m1-add'].scale, width: ['markedup', 'reply'].includes(design) ? undefined : 660 })
    const panel = page.locator('vd-workflow')
    const state = (want) => page.waitForFunction((w) => document.querySelector('vd-workflow').state === w, want, { timeout: 60000 })
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => !!window.__tool, null, { timeout: 30000 })
    // The support chat's button floats over the corner of whatever is underneath.
    await page.addStyleTag({ content: '.vd-chat{display:none!important}' })
    await capture(page, 'm1-add', design)
    await panel.locator('input[type=file]').setInputFiles(recording())
    await state('ready')
    await panel.locator('.quote, [data-el=most]').filter({ hasText: /£|p\b/ }).first().waitFor()     // the machine shows it on a display
    check(`main page, ${design}: a price before anything is sent`, true)
    if (['scale', 'talk', 'machine'].includes(design)) {
        await panel.getByText(/\b1:37\b/).first().waitFor()
        check(`main page, ${design}: and how long the recording is`, true)
    }
    await capture(page, 'm2-price', design)
    await panel.locator('[data-act=run]').click()
    await state('key')
    await capture(page, 'm3-key', design)
    await panel.locator('[data-el=key]').fill('sk-or-v1-mock-qa-to-docs')
    await panel.locator('[data-el=save]').click()
    await state('results')
    check(`main page, ${design}: the debrief is back`, /£11,000/.test(await panel.locator('[data-pane=debrief]').textContent()))
    await capture(page, 'm4-result', design)
}

try {
    await workbench()
    // A tab of its own for each design, so they can be walked at the same time: a few,
    // because a machine that is busy with all of them is slow to answer any.
    const designs = [...new Set(manifest.shots.flatMap(s => s.designs || []))]
    const walks = [mainPage, workbenchExample].flatMap(walk => designs.map(d => () => walk(d)))
    await Promise.all(Array.from({ length: 4 }, async () => { for (let w; (w = walks.shift());) await w() }))
    const taken = manifest.shots.flatMap(s => (s.designs || ['']).map(d => d ? `${s.id}--${d}` : s.id))
    check('every declared picture was taken', taken.every(id => seen.has(id)), taken.filter(id => !seen.has(id)).join(' '))

    check('no page errors', errs.length === 0, errs.slice(0, 4).join(' | '))
} catch (e) {
    check('journeys completed', false, e.message)
    console.log((e.stack || '').split('\n').slice(0, 5).join('\n'))
} finally {
    await browser.close().catch(() => {})
    site.kill()
}

/* Hand the run's verdict to the commit job as data, not as log text to be
   grepped. Written even when empty, so a missing file means the run died. */
mkdirSync(OUT_DIR, { recursive: true })
writeFileSync(path.join(OUT_DIR, 'changes.json'), JSON.stringify({ changes, candidates }, null, 2) + '\n')

if (candidates) console.log(`\n${candidates} new shot(s) in tests/qa-to-docs/output/candidates/ — CI commits these as baselines`)
if (changes.length) {
    console.log(`\n${changes.length} shot(s) CHANGED — the new capture is recorded for review, and CI commits it as the baseline:`)
    for (const c of changes)
        console.log(`  ${c.id}  ${c.kind === 'resized' ? `${c.from} → ${c.to}` : `${c.percent}% of pixels`}  (${c.slot})`)
    console.log('  Not a failure: UI changes are expected. The question an agent answers from the log is whether')
    console.log('  the change landed where the work was supposed to land — see website/user-guide/baseline-changes.md')
}
console.log(failures ? `\n${failures} check(s) FAILED` : '\nqa-to-docs healthy')
process.exit(failures ? 1 : 0)
