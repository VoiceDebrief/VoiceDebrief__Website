/* Integration — the workflow on the HOME page (issue 060, M3).

   The original brief asked for the main workflow to be available directly from
   the home page. The risk in granting that is a second implementation: a panel
   that looks like the product and drifts from it. So this asserts the two things
   that make the home panel trustworthy, and one thing that makes it honest.

   1. IT IS THE SAME PASS. The home page boots the app's own engine and pipeline
      and runs the declared workflow — same events, same trace, same executors.
      If the two ever diverge, the trace assertions here stop matching.
   2. NO KEY IS ASKED FOR BEFORE RUN. The design's first rule, and the one most
      likely to be quietly traded away for a signup metric later. Asserted on the
      panel's STATE and on what is actually painted, not on an attribute.
   3. THE ROUTING STATEMENT IS ON SCREEN, in every pre-result state, welded to
      the panel, and not styled as a warning. Also asserted by measurement: it is
      inside the panel's bounding box and above the fold at 1100x1000.
   4. ALL OF THAT HOLDS IN EVERY DESIGN ON TRIAL (issue 052). The candidates have
      words and a layout of their own, so what those can break is measured in each:
      the statement, what is on the first screen, what was promised to stay, and
      whether the page fits its window. What the words say is checked without a
      browser, in tests/unit/designs.test.mjs.

   No key is set for the keyless part, and every request to OpenRouter is ABORTED
   rather than mocked — so if the home panel ever reached the network without a
   key, this breaks instead of quietly costing somebody money.

   The LAST section is different on purpose: it runs a real pass against the
   scripted OpenRouter the screenshot suite uses, because the infographic is the
   one artefact that cannot be proved any other way. It shipped broken — the
   mount handed to the renderer was a detached node, so the custom element inside
   it never upgraded, never connected and never made a request, and the step sat
   at "running" for 86 seconds with nothing behind it (Dinis, from QA). Nothing
   short of drawing one catches that.

   Run: node tests/integration/home-workflow.test.mjs
   Or 4 alone, in the designs named: node tests/integration/home-workflow.test.mjs scale talk */

import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { installMockOpenRouter, MOCK_SVG } from '../qa-to-docs/mock-openrouter.mjs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SITE_DIR = process.env.SITE_DIR || path.join(repo, 'website')
const TOOLS_ORIGIN = process.env.TOOLS_ORIGIN || 'https://dev.tools.sgraph.ai'
const MIRROR_DIR = process.env.MIRROR_DIR || ''
const PORT = 8133
const ONLY = process.argv.slice(2)

let failures = 0
const check = (name, ok, extra = '') => {
    console.log(`${ok ? 'ok ' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`)
    if (!ok) failures++
}

const site = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', SITE_DIR], { stdio: 'ignore' })
await new Promise(r => setTimeout(r, 1200))

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox', ...(MIRROR_DIR ? ['--no-proxy-server'] : [])] })
const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } })
const errs = []
page.on('pageerror', e => errs.push(String(e).slice(0, 180)))

if (MIRROR_DIR) {
    await page.route(TOOLS_ORIGIN + '/**', route => {
        const u = new URL(route.request().url())
        try { route.fulfill({ body: readFileSync(path.join(MIRROR_DIR, u.pathname)), contentType: 'text/javascript',
            headers: { 'access-control-allow-origin': '*' } }) }
        catch { route.fulfill({ status: 404, body: 'not mirrored' }) }
    })
}

const openrouterCalls = []
await page.route('https://openrouter.ai/**', route => {
    openrouterCalls.push(route.request().url())
    route.abort()
})

const panelState = () => page.evaluate(() => document.querySelector('vd-workflow').state)
const painted = (sel) => page.evaluate((s) => {
    const n = document.querySelector('vd-workflow').shadowRoot.querySelector(s)
    return !!n && getComputedStyle(n).display !== 'none' && n.getBoundingClientRect().height > 0
}, sel)

/* ── the tool, in Signal ───────────────────────────────────────────────── */

async function theTool () {
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(() => document.querySelector('vd-workflow')?.shadowRoot?.querySelector('.panel'),
        null, { timeout: 20000 })

    // ── 1. the first screen, before any engine has answered ──────────────
    check('the panel renders without waiting on the engine origin', await painted('.panel'))
    check('it starts empty', await panelState() === 'empty')
    check('no key field is anywhere on the page', !(await painted('[data-el=key]')))

    /* The routing statement, measured rather than asserted from markup: inside
       the panel's box (welded, not a separate section), and on screen without
       scrolling. This is the claim the design says must never be traded away. */
    const routing = await page.evaluate(() => {
        const el = document.querySelector('vd-workflow')
        const sr = el.shadowRoot
        const h = sr.querySelector('.honesty')
        if (!h) return null
        const hb = h.getBoundingClientRect(), pb = sr.querySelector('.panel').getBoundingClientRect()
        const cs = getComputedStyle(h)
        return {
            text: h.textContent.replace(/\s+/g, ' ').trim(),
            insidePanel: hb.top >= pb.top - 1 && hb.bottom <= pb.bottom + 1,
            aboveFold: hb.top < window.innerHeight,
            fontPx: parseFloat(getComputedStyle(h.querySelector('p')).fontSize),
            bg: cs.backgroundColor,
            amber: getComputedStyle(document.documentElement).getPropertyValue('--vd-wb').trim(),
        }
    })
    check('the routing statement names OpenRouter and says we cannot control the provider',
        /OpenRouter/.test(routing.text) && /no control over what they do/.test(routing.text))
    check('it is welded INSIDE the panel, not a section elsewhere', routing.insidePanel)
    check('it is on screen without scrolling', routing.aboveFold)
    check('it is at body size, not caption size', routing.fontPx >= 14, `${routing.fontPx}px`)
    // Not styled as a warning: the caveat's amber is the only place that pair is
    // used, and this block must not borrow it.
    check('it is NOT styled as a warning', !routing.bg.includes(routing.amber.replace('#', '')),
        `${routing.bg} vs caveat ${routing.amber}`)

    await page.waitForFunction(() => !!window.__tool, null, { timeout: 30000 })
    await page.evaluate(() => localStorage.removeItem('sg-openrouter-mgmt-key'))

    // ── 2. load a recording, read the price, still no key ────────────────
    await page.evaluate(() => document.querySelector('vd-workflow')
        .dispatchEvent(new CustomEvent('vd:sample', { bubbles: true, composed: true })))
    await page.waitForFunction(() => document.querySelector('vd-workflow').state === 'ready', null, { timeout: 20000 })
    check('a sample loads straight into ready', await panelState() === 'ready')

    const quoted = await page.waitForFunction(() => {
        const t = document.querySelector('vd-workflow').shadowRoot.querySelector('.quote')?.textContent
        return t && /£/.test(t) ? t : null
    }, null, { timeout: 20000 }).then(h => h.jsonValue()).catch(() => '')
    check('the maximum is quoted before anything runs', /Maximum for this recording/.test(quoted), quoted)
    check('and STILL no key has been asked for', !(await painted('[data-el=key]')))

    // ── 3. run → the key is requested, and nothing starts ────────────────
    await page.evaluate(() => document.querySelector('vd-workflow').shadowRoot
        .querySelector('[data-act=run]').click())
    await page.waitForFunction(() => document.querySelector('vd-workflow').state === 'key', null, { timeout: 10000 })
    check('pressing run asks for the key', await panelState() === 'key')
    check('the key field is now painted', await painted('[data-el=key]'))
    check('save is disabled until the field looks like a key', await page.evaluate(() =>
        document.querySelector('vd-workflow').shadowRoot.querySelector('[data-el=save]').disabled))
    check('the key panel links the guide', await page.evaluate(() =>
        !!document.querySelector('vd-workflow').shadowRoot.querySelector('a[href="/openrouter-key/"]')))
    check('NOTHING was sent to OpenRouter', openrouterCalls.length === 0, openrouterCalls.join(' '))

    /* ── 4. the demo path, driven through the BUTTON a person presses ────
       Not runPass({demo:true}) directly: the stamp that stops a scripted result
       being mistaken for the reader's own recording is applied by the page
       module on that path, so calling the API behind it would test everything
       except the thing most worth testing. */
    await page.evaluate(() => document.querySelector('vd-workflow').reset())
    const trace = page.evaluate(() => new Promise(res => {
        window.addEventListener('wa:pass:complete', async () => {
            const r = window.__tool.getResults()
            res({ steps: [], summary: (r.summary || '').slice(0, 20) })
        }, { once: true })
    }))
    await page.evaluate(() => document.querySelector('vd-workflow').shadowRoot
        .querySelector('[data-act=demo]').click())
    await page.waitForFunction(() => document.querySelector('vd-workflow').state === 'results',
        null, { timeout: 30000 })
    await trace
    const demo = await page.evaluate(() => {
        const sr = document.querySelector('vd-workflow').shadowRoot
        return { stamp: sr.querySelector('.demo')?.textContent.replace(/\s+/g, ' ').trim() || '',
                 steps: [], demo: true, spent: 0,
                 rendered: sr.querySelector('[data-pane=debrief]')?.innerHTML || '' }
    })
    /* THE BUG THIS FILE EXISTS FOR NOW (Dinis, from QA, with a screenshot):
       "Translating…" sat spinning while "Writing the debrief" had already
       ticked. The panel kept its own step list and advanced it by guessing, and
       a guess cannot see a SKIPPED step — translate is skipped whenever the
       recording is already in the reader's language, and emits no completion
       event to guess from. Asserted on what the row actually SAYS, because a
       reader cannot see a data attribute. */
    const rows = await page.evaluate(() => [...document.querySelector('vd-workflow')
        .shadowRoot.querySelectorAll('.steps li')].map(li => ({
            status: li.dataset.status,
            text: li.textContent.replace(/\s+/g, ' ').trim(),
        })))
    check('every declared step is listed, with the status the RUN gave it',
        rows.length >= 5 && rows.every(r => r.status), rows.map(r => `${r.status}`).join(' '))
    check('no step is left looking like it is still running when the pass is over',
        rows.every(r => r.status !== 'running'), rows.filter(r => r.status === 'running').map(r => r.text).join(' | '))
    const skipped = rows.filter(r => r.status === 'skipped')
    check('a skipped step SAYS it was skipped, rather than spinning', skipped.length >= 1 &&
        skipped.every(r => /not needed/.test(r.text)), skipped.map(r => r.text).join(' | '))

    check('a scripted result is STAMPED, at the top, above the artefacts',
        /DEMO/.test(demo.stamp) && /not a real recording/.test(demo.stamp), demo.stamp.slice(0, 60))
    check('the debrief is rendered markdown, not markdown source',
        demo.rendered.includes('<strong>') && !demo.rendered.includes('**'),
        demo.rendered.slice(0, 70))

    const traced = await page.evaluate(async () => {
        const r = await window.__tool.runPass({ demo: true, infographic: false, translate: false })
        return { steps: (r.trace?.steps || []).map(s => `${s.id}:${s.status}`),
                 demo: r.trace?.demo, spent: r.trace?.spentUsd }
    })
    Object.assign(demo, traced)
    check('the home page runs the REAL declared path', demo.steps.includes('transcribe:done') &&
        demo.steps.includes('classify:done'), demo.steps.join(' '))
    check('the trace is marked as a demo and spends nothing', demo.demo === true && demo.spent === 0)
    check('still nothing sent to OpenRouter', openrouterCalls.length === 0, openrouterCalls.join(' '))
    check('and no key was ever created', await page.evaluate(() =>
        !localStorage.getItem('sg-openrouter-mgmt-key')))

    // ── 5. results replace the routing statement with the caveat ─────────
    await page.evaluate(() => document.querySelector('vd-workflow').showResults({
        summary: 'Key points\n- one', transcript: 'the words that were said', costText: '£0.003' }))
    check('results state reached', await panelState() === 'results')
    check('the caveat appears WITH the transcript', await painted('.caveat'))
    check('and the routing statement steps aside for it', !(await painted('.honesty')))
    const caveat = await page.evaluate(() => document.querySelector('vd-workflow')
        .shadowRoot.querySelector('.caveat').textContent.replace(/\s+/g, ' ').trim())
    check('the caveat says the model can invent, not just err',
        /mishear/.test(caveat) && /add words nobody said/.test(caveat))

    /* A running pass must be leaveable, and what it already produced must not be
       thrown away when it is. This was the other half of "the UX is just stuck". */
    await page.evaluate(() => {
        const el = document.querySelector('vd-workflow')
        el.reset()
        el.startRun([{ id: 'ingest', label: 'Reading' }, { id: 'transcribe', label: 'Transcribing' }])
        el.artefact('transcript', 'words that were already transcribed')
    })
    check('a pass in flight offers a way to stop it', await painted('[data-act=stop]'))
    check('an artefact is readable WHILE the pass is still running',
        await page.evaluate(() => /already transcribed/.test(
            document.querySelector('vd-workflow').shadowRoot.querySelector('[data-pane=transcript]')?.textContent || '')))
    check('and the caveat is already with it, mid-run', await painted('.caveat'))

    const stopped = page.evaluate(() => new Promise(r =>
        document.querySelector('vd-workflow').addEventListener('vd:stop', () => r(true), { once: true })))
    await page.evaluate(() => document.querySelector('vd-workflow').shadowRoot
        .querySelector('[data-act=stop]').click())
    check('stopping emits the event the page acts on', await stopped)

    await page.evaluate(() => document.querySelector('vd-workflow').showError({
        title: 'Stopped.', body: 'x', actions: [{ label: 'Run it again', event: 'retry', primary: true }] }))
    check('after a stop, what was finished is still on screen',
        await page.evaluate(() => /already transcribed/.test(
            document.querySelector('vd-workflow').shadowRoot.querySelector('[data-pane=transcript]')?.textContent || '')))
    check('and there is a way forward from it', await painted('[data-act=retry]'))

    /* ── 6. an infographic, actually drawn ───────────────────────────────
       A second page, with the scripted OpenRouter installed and a key set, so
       the pass reaches the infographic step for real. */
    const p2 = await browser.newPage({ viewport: { width: 1100, height: 1000 } })
    const p2errs = []
    p2.on('pageerror', e => p2errs.push(String(e).slice(0, 180)))
    if (MIRROR_DIR) {
        await p2.route(TOOLS_ORIGIN + '/**', route => {
            const u = new URL(route.request().url())
            try { route.fulfill({ body: readFileSync(path.join(MIRROR_DIR, u.pathname)), contentType: 'text/javascript',
                headers: { 'access-control-allow-origin': '*' } }) }
            catch { route.fulfill({ status: 404, body: 'not mirrored' }) }
        })
    }
    await installMockOpenRouter(p2)
    await p2.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded' })
    await p2.waitForFunction(() => !!window.__tool, null, { timeout: 30000 })
    await p2.evaluate(async () => {
        localStorage.setItem('sg-openrouter-mgmt-key', 'sk-or-v1-mock-home')
        await window.__tool.setApiKey({ apiKey: 'sk-or-v1-mock-home' })
    })

    // The mount must be a CONNECTED node or the renderer's custom element never
    // upgrades. Asserted directly, because this is the bug.
    check('the infographic mount is in the document, not detached', await p2.evaluate(() => {
        const m = document.getElementById('infographic-mount')
        return !!m && m.isConnected && m.getRootNode() === document
    }))

    await p2.evaluate(() => document.querySelector('vd-workflow')
        .dispatchEvent(new CustomEvent('vd:sample', { bubbles: true, composed: true })))
    await p2.waitForFunction(() => document.querySelector('vd-workflow').state === 'ready', null, { timeout: 20000 })
    await p2.evaluate(() => document.querySelector('vd-workflow').shadowRoot.querySelector('[data-act=run]').click())

    // The tab exists WHILE it draws — that is the difference between a slow step
    // and one that looks broken.
    const tabEarly = await p2.waitForFunction(() => {
        const sr = document.querySelector('vd-workflow').shadowRoot
        return sr.querySelector('[data-tab=infographic]') ? true : null
    }, null, { timeout: 30000 }).then(() => true).catch(() => false)
    check('the Infographic tab is there while it is still drawing', tabEarly)

    await p2.waitForFunction(() => ['results', 'error'].includes(document.querySelector('vd-workflow').state),
        null, { timeout: 90000 }).catch(() => {})
    check('the pass finishes rather than sitting at running', await p2.evaluate(() =>
        document.querySelector('vd-workflow').state) === 'results')

    /* THE DRAWING PATH ITSELF. The product's default is an image model, which the
       scripted OpenRouter cannot produce — so this redraws with the drawn-SVG
       model, exactly as the screenshot suite does for the same reason. What is
       being proved is the thing that was broken: that the renderer, given this
       page's mount, connects and produces. With the old detached mount it never
       returned at all. */
    const redrawn = await p2.evaluate(async () => {
        try { await window.__tool.redrawInfographic({ model: 'google/gemini-3.5-flash' }); return 'ok' }
        catch (e) { return String(e?.message || e).slice(0, 120) }
    })
    check('redrawing returns instead of hanging', redrawn === 'ok', redrawn)
    const drew = await p2.evaluate(async () => {
        const m = document.getElementById('infographic-mount')
        // Awaited: a registered action returns a promise even when declared
        // sync, so reading .svg off the call itself is always undefined.
        const r = (await window.__tool.getResults()) || {}
        // The drawn SVG lives inside the renderer's own shadow root, so the DOM
        // probe is for the renderer having CONNECTED at all — the thing a
        // detached mount prevented. The artefact itself is the returned string.
        return { mounted: m.children.length > 0,
                 renderer: !!m.querySelector('sg-llm-infographic, sg-llm-request'),
                 svgLen: (r.svg || '').length, isSvg: /^<svg|<svg /.test(r.svg || '') }
    })
    check('the renderer connected inside the page\'s mount', drew.mounted && drew.renderer,
        JSON.stringify(drew))
    check('an infographic is actually produced', drew.svgLen > 50 && drew.isSvg,
        `${drew.svgLen} chars`)
    const shown = await p2.evaluate(() => {
        const sr = document.querySelector('vd-workflow').shadowRoot
        sr.querySelector('[data-tab=infographic]')?.click()
        const pane = sr.querySelector('[data-pane=infographic]')
        const slot = pane?.querySelector('slot[name=infographic]')
        return { paneVisible: pane && !pane.hidden,
                 slotted: (slot?.assignedElements() || []).length > 0,
                 mountHasContent: (document.getElementById('infographic-mount')?.children.length || 0) > 0 }
    })
    check('and it is reachable as a tab, through the slot',
        shown.paneVisible && shown.slotted && shown.mountHasContent, JSON.stringify(shown))

    /* IT MUST FIT THE TAB IT IS IN. The image model returns something 1024px+
       wide and the mount is LIGHT DOM: `::slotted()` reaches the mount itself
       and nothing inside it, so the component's own `max-width` never touched
       the <img> and the drawing ran out of the panel (Dinis, from QA: "not all
       is visible"). Injected here exactly the way infographic.js delivers it —
       `mount.replaceChildren(img)` — and then measured against the pane, because
       what is being asserted is a painted width, not a stylesheet's intentions. */
    const fit = await p2.evaluate(async () => {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"></svg>'
        const img = document.createElement('img')
        img.alt = 'Generated infographic'
        img.src = 'data:image/svg+xml;base64,' + btoa(svg)
        document.getElementById('infographic-mount').replaceChildren(img)
        await img.decode().catch(() => {})
        await new Promise(r => requestAnimationFrame(r))
        const pane = document.querySelector('vd-workflow').shadowRoot.querySelector('[data-pane=infographic]')
        return { img: img.getBoundingClientRect().width, pane: pane.getBoundingClientRect().width,
                 natural: img.naturalWidth }
    })
    check('a 1600px infographic is scaled down to the tab it sits in',
        fit.natural === 1600 && fit.img > 0 && fit.img <= fit.pane + 0.5, JSON.stringify(fit))
    check('no page errors on the drawing run', p2errs.length === 0, p2errs.slice(0, 3).join(' | '))
    await p2.close()
}

/* ── what the designs can break ────────────────────────────────────────── */

async function theDesigns () {
    /* ── 7. the designs on trial (issue 052) ─────────────────────────────
       Only layout is asked about here, so nothing outside this origin answers.
       The engine is left LOADING rather than refused: that is the first screen a
       visitor gets, and a refusal would swap it for an error. */
    const DESIGNS = ['signal', 'markedup', 'copies', 'reply', 'boil', 'scale', 'talk', 'machine']
        .filter(d => !ONLY.length || d === 'signal' || ONLY.includes(d))
    // Two of these are what a laptop leaves a page under its tabs and toolbar, and
    // 390x664 is a phone with the browser's own bars showing.
    const SIZES = [[1440, 900], [1366, 768], [1280, 720], [1100, 1000], [1010, 900], [900, 1000], [768, 1024], [390, 844], [390, 664], [360, 740]]
    const BIG = [1920, 2560]
    const EXAMPLES = ['example', 'short', 'pot', 'pts', 'mum', 'paper']        // what each design has beside its tool
    const openIn = async (design, w, h, page = '/') => {
        const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })
        await ctx.addInitScript(d => { if (!sessionStorage.getItem('seeded')) {
            sessionStorage.setItem('seeded', '1'); localStorage.setItem('vd.theme', d) } }, design)
        const p = await ctx.newPage()
        p.on('pageerror', e => errs.push(`${design}: ${String(e).slice(0, 180)}`))
        await p.route(u => u.hostname !== '127.0.0.1', r => r.request().url().startsWith(TOOLS_ORIGIN) ? undefined : r.abort())
        await p.goto(`http://127.0.0.1:${PORT}${page}`, { waitUntil: 'load' })
        if (/^\/(#|$)/.test(page)) await p.waitForFunction(() => document.querySelector('vd-workflow')?.shadowRoot?.querySelector('.panel'))
        await p.evaluate(() => document.fonts.ready)
        return p
    }
    const measure = (p) => p.evaluate(() => {
        const sr = document.querySelector('vd-workflow').shadowRoot
        const h = sr.querySelector('.honesty'), hb = h.getBoundingClientRect()
        const pb = sr.querySelector('.panel').getBoundingClientRect()
        const words = document.createRange(); words.selectNodeContents(h)
        const lines = [...words.getClientRects()]
        const shown = (sel) => { const b = document.querySelector(sel)?.getBoundingClientRect(); return !!b && b.width > 10 && b.height > 10 }
        // Every run of words that has a box to be read in.
        const seen = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let n; (n = walk.nextNode());) {
            if (!/\w/.test(n.data) || !n.parentElement.closest('.wrap,footer')) continue
            const r = document.createRange(); r.selectNodeContents(n)
            const b = r.getBoundingClientRect()
            if (b.width > 2 && b.height > 2 && getComputedStyle(n.parentElement).visibility === 'visible')
                seen.push(n.data.replace(/\s+/g, ' ').trim())
        }
        return {
            design: document.documentElement.getAttribute('data-vd-theme'),
            state: document.querySelector('vd-workflow').state,
            text: h.textContent.replace(/\s+/g, ' ').trim(),
            inside: hb.top >= pb.top - 1 && hb.bottom <= pb.bottom + 1 && hb.left >= pb.left - 1 && hb.right <= pb.right + 1,
            whole: hb.top >= 0 && hb.bottom <= innerHeight, bottom: Math.round(hb.bottom),
            px: parseFloat(getComputedStyle(h.querySelector('p')).fontSize),
            right: Math.max(...lines.map(r => r.right)),
            wide: document.documentElement.scrollWidth - innerWidth,
            // How far down the last of what has to be on the first screen reaches.
            first: Math.round(Math.max(...lines.map(r => r.bottom), ...[document.querySelector('h1'), document.querySelector('.lede'),
                sr.querySelector('[data-act=demo]')].map(e => e.getBoundingClientRect().bottom))),
            // One of the examples, with the line that says what it is.
            example: ['example ex', 'short short', 'pot pot', 'pts pts', 'mum mum', 'paper paper'].map(s => s.split(' '))
                .filter(([block, note]) => shown('.' + block) && shown(`.${note}-note`)).length,
            // Room between the words on a sheet and the line printed at its foot.
            // Offsets, because the sheets lie at an angle.
            foot: Math.min(...[...document.querySelectorAll('.example .ex-foot')].filter(f => f.offsetHeight > 1).map(f =>
                f.offsetTop - Math.max(...[...f.parentElement.children].filter(c => c !== f && c.offsetHeight).map(c => c.offsetTop + c.offsetHeight)))),
            seen,
        }
    })
    const at = {}
    await Promise.all(DESIGNS.map(async (design) => {
        const p = await openIn(design, ...SIZES[0])
        for (const [w, h] of SIZES) {               // one load, resized: every layout here is CSS
            await p.setViewportSize({ width: w, height: h })
            await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
            at[`${design} ${w}x${h}`] = await measure(p)
            // In Boil it down the window says how large the note can be written.
            if (design === 'boil') at[`boil ${w}x${h}`].smallest = await p.evaluate(() => {
                const pot = document.querySelector('vd-boil'); pot.to(0)
                const px = [...pot.shadowRoot.querySelectorAll('.fit p:not([hidden]) span:not(.gone)')].map(s => parseFloat(getComputedStyle(s).fontSize))
                pot.to(1)
                return px.length ? Math.min(...px) : 0
            })
        }
        // And on a big monitor: from where to where the words of the first screen go. A
        // band of colour may well run on to the edge of the window.
        for (const w of BIG) {
            await p.setViewportSize({ width: w, height: 1100 })
            await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
            at[`${design} ${w}`] = await p.evaluate((examples) => {
                const boxes = []
                for (const from of [...['h1', '.lede', ...examples].map(sel => document.querySelector(sel)), document.querySelector('vd-workflow').shadowRoot.querySelector('.panel')]) {
                    if (!from) continue
                    const walk = document.createTreeWalker(from, NodeFilter.SHOW_TEXT)
                    for (let n; (n = walk.nextNode());) {
                        const r = document.createRange(); r.selectNodeContents(n)
                        const b = r.getBoundingClientRect()
                        // Words for a screen reader alone are in a box of one pixel.
                        if (/\w/.test(n.data) && b.width > 2 && n.parentElement.getBoundingClientRect().width > 2 && getComputedStyle(n.parentElement).visibility === 'visible') boxes.push(b)
                    }
                }
                return [Math.min(...boxes.map(b => b.left)), Math.max(...boxes.map(b => b.right))].map(Math.round)
            }, EXAMPLES.map(c => '.' + c))
        }
        // The same words come out a little wider on another system, and take a line
        // more: a first screen that fits to the pixel here is cut off there. So the
        // designs are measured again with every letter a fifth of a pixel wider.
        if (design !== 'signal') {
            await p.addStyleTag({ content: '*{letter-spacing:.2px !important}' })
            for (const [w, h] of SIZES) {
                await p.setViewportSize({ width: w, height: h })
                await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
                at[`${design} ${w}x${h}`].firstWider = (await measure(p)).first
            }
        }
        await p.context().close()
    }))
    /* Said in the designs whatever the width. The owner asked for the first five
       to stay; the rest is what the audit wanted said plainly. */
    const KEPT = ['Getting a key takes about two minutes', 'If your device can produce an audio file, this will read it',
        '~£0.003', 'under £0.20', 'not affiliated with, or endorsed by',
        'Up to 8.7p', 'Up to 24p in total', 'We can’t tell you which', 'What you write there goes to an outside AI service', 'This is a scripted example']
    const says = at['signal 1440x900'].text
    for (const design of DESIGNS) {
        const all = SIZES.map(([w, h]) => [`${w}x${h}`, at[`${design} ${w}x${h}`]])
        const not = (f) => all.filter(([, m]) => !f(m)).map(([s]) => s).join(' ')
        check(`${design}: the page is in that design, and waiting for a recording, at every size`,
            !not(m => m.design === design && m.state === 'empty'), not(m => m.design === design && m.state === 'empty'))
        check(`${design}: the statement is word for word the same, inside the panel, at body size`,
            !not(m => m.text === says && m.inside && m.px >= 14), not(m => m.text === says && m.inside && m.px >= 14))
        check(`${design}: nothing makes the page scroll sideways`, !not(m => m.wide <= 0), not(m => m.wide <= 0))
        const aside = BIG.filter(w => Math.abs(at[`${design} ${w}`][0] + at[`${design} ${w}`][1] - w) > 80)
        check(`${design}: on a big monitor the page stands in the middle, as its header does`, !aside.length, aside.map(w => `${w}: ${at[`${design} ${w}`].join(' to ')}`).join(' | '))
        if (design === 'signal') {
            for (const s of ['1440x900', '1100x1000'])
                check(`signal: the whole statement is on the first screen at ${s}`, at[`signal ${s}`].whole, `ends at ${at[`signal ${s}`].bottom}px`)
            check('signal: today\'s page does not show the worked example', !not(m => !m.example), not(m => !m.example))
            continue
        }
        const below = all.filter(([s, m]) => Math.max(m.first, m.firstWider) > +s.split('x')[1]).map(([s, m]) => `${s}: ${m.first}px, or ${m.firstWider}px in wider letters`)
        check(`${design}: the headline, the sample's button and the whole statement are on the first screen, at every size`, !below.length, below.join(' '))
        const lost = all.flatMap(([s, m]) => KEPT.filter(k => !m.seen.some(t => t.includes(k))).map(k => `${s}: ${k}`))
        check(`${design}: what was to stay can be read at every size`, !lost.length, lost.slice(0, 4).join(' | '))
        check(`${design}: one example is shown, with the line that says what it is`, !not(m => m.example === 1), not(m => m.example === 1))
        check(`${design}: nothing in the example is printed over anything else`, !not(m => m.foot >= 6), not(m => m.foot >= 6))
        if (design === 'boil') check('boil: with every word there, every word can be read', !not(m => m.smallest >= 15), all.map(([s, m]) => `${s}: ${m.smallest}px`).join(' '))
        // The chat button floats 16px in from the right and is 60px wide. On a
        // phone these designs do without it, and the menu opens the chat.
        const under = all.filter(([s, m]) => parseInt(s) > 620 && parseInt(s) < 1366 && m.right > parseInt(s) - 76).map(([s]) => s)
        check(`${design}: the statement's words stay clear of the chat button`, !under.length, under.join(' '))
    }

    await Promise.all(DESIGNS.slice(1).map(async (design) => {
        // Following a topic, with the arrow keys that radio buttons come with. It is
        // marked in colour, and in Boil it down, which marks nothing, by its size.
        const p = await openIn(design, 1280, 800)
        const marks = () => p.evaluate((boil) => [1, 2, 3].map(n => {
            const css = (sel) => { const e = document.querySelector(sel); return e && getComputedStyle(e) }
            const mark = css(`.gets-said .t${n}`), part = css(`.gets-drawn g.t${n}`), wave = css(`.gets-wave .t${n}`)
            const stands = boil ? parseFloat(mark.fontSize) > 1.2 * parseFloat(css('.gets-said p').fontSize) : !mark.backgroundSize.startsWith('0') && +wave.opacity === 1
            return +(stands && +part.opacity === 1)
        }).join(''), design === 'boil')
        const before = await marks()
        await p.locator('[name=topic]').first().focus()
        await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight')
        const chosen = await p.evaluate(() => { const i = document.activeElement, name = i.nextElementSibling; return i.name === 'topic' ? { what: name.textContent.trim(), ring: getComputedStyle(name).outlineStyle } : { what: i.tagName } })
        check(`${design}: a topic can be followed with the keyboard`, before === '111' && chosen.what === 'Migration' && chosen.ring === 'solid' && await marks() === '010',
            JSON.stringify([before, chosen, await marks()]))
        await p.context().close()

        // A link shared from one design opens in another, at the part it names.
        const off = []
        for (const id of ['how', 'cost', 'privacy']) {
            const q = await openIn(design, 1280, 800, '/#' + id)
            const top = await q.waitForFunction(i => Math.abs(document.getElementById(i).getBoundingClientRect().top) < 40, id, { timeout: 4000 })
                .then(() => 0, () => q.evaluate(i => Math.round(document.getElementById(i).getBoundingClientRect().top), id))
            if (top) off.push(`#${id}: ${top}px`)
            await q.context().close()
        }
        check(`${design}: the site's published addresses open at the part they name`, !off.length, off.join(' '))
    }))

    // The 404 page used to put its only link on the dark chrome colour, and a
    // design's accent can BE that colour: in The reply it was, and the way back was
    // gone. Measured against whatever the first way on lies on.
    await Promise.all(DESIGNS.slice(1).map(async (design) => {
        const p = await openIn(design, 1280, 800, '/404.html')
        const ratio = await p.evaluate(() => {
            const light = (el, prop) => getComputedStyle(el)[prop].match(/\d+/g).slice(0, 3)
                .map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
                .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], .05)
            const link = document.querySelector('main a')
            let on = link
            while (/, 0\)$/.test(getComputedStyle(on).backgroundColor)) on = on.parentElement
            const [a, b] = [light(link, 'color'), light(on, 'backgroundColor')]
            return Math.max(a, b) / Math.min(a, b)
        })
        check(`${design}: the way back from the 404 page can be read`, ratio >= 4.5, `${ratio.toFixed(1)}:1`)
        await p.context().close()
    }))

    // Chosen the way a person does it, from the header, and still there on return.
    const p3 = await openIn('signal', 1440, 900)
    const pick = async (from, to) => {
        await p3.getByRole('button', { name: `Design: ${from}` }).press('Enter')
        await p3.getByRole('button', { name: new RegExp('^' + to) }).press('Enter')
    }
    // The page's own HTML, less what other scripts put in it.
    const own = () => p3.evaluate(() => {
        const page = document.body.cloneNode(true)
        page.querySelectorAll('.vd-chat,.chat-window-wrapper,[data-llm-bus]').forEach(e => e.remove())
        return page.innerHTML
    })
    await p3.waitForFunction(() => document.getElementById('site-version').textContent !== '')
    const today = await own()
    await pick('Signal', 'Three copies')
    const heading = async () => (await p3.locator('h1').allInnerTexts()).join('|').replace(/\s+/g, ' ')
    check('a design chosen from the header menu is applied, words and all', (await measure(p3)).design === 'copies'
        && await heading() === 'Record it once. Get three copies.')
    // The tool sets its offers out another way in this one, so it is drawn again.
    await pick('Three copies', 'Boil it down')
    const tool = () => p3.locator('vd-workflow .panel').evaluate(e => [e.className.trim(), e.querySelectorAll('.say').length].join())
    check('and so is the next one chosen, in the tool as well', await heading() === 'Boil a voice note down to what matters'
        && await tool() === 'panel trial boil empty,1', await tool())
    await pick('Boil it down', 'Three copies')
    check('and back', await heading() === 'Record it once. Get three copies.' && await tool() === 'panel trial empty,0', await tool())
    await pick('Three copies', 'Signal')
    check('and going back to Signal gives today\'s page back exactly', await own() === today)
    await pick('Signal', 'Three copies')
    await p3.reload({ waitUntil: 'load' })
    check('a chosen design is still in force on the next visit', (await measure(p3)).design === 'copies')
    await p3.context().close()
}

try {
    if (!ONLY.length) await theTool()
    await theDesigns()
    check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '))
} catch (e) {
    check('test run completed', false, e.message)
} finally {
    await browser.close().catch(() => {})
    site.kill()
}

console.log(failures ? `\n${failures} check(s) FAILED` : '\nhome workflow healthy')
process.exit(failures ? 1 : 0)
