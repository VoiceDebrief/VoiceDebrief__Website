/* Browser unit tests (issue 049) — the same modules the Node suite covers,
   but under REAL browser semantics: genuine File/Blob for the audio sniffing,
   genuine localStorage for the debug store, genuine custom-element upgrade for
   wa-site-nav, and the declared-workflow machine end to end with stub
   executors. The Node suite stays the fast gate; this one proves the browser
   truths Node can only shim. Ships WITH the site (/tests/browser/) so the same
   page runs against the deployed modules — see index.html. */

/* global QUnit */

// The headless CI driver (run.mjs) reads these; the visual runner ignores them.
window.__qunit = { tests: [], done: null }
QUnit.testDone(t => window.__qunit.tests.push({
    module: t.module, name: t.name, failed: t.failed, total: t.total }))
QUnit.done(d => { window.__qunit.done = d })

import { validateWorkflow, pathFor, pathUsd, maxUsd, runWorkflow } from '../../app/workflow.js'
import { ORIGIN, fmtGbp, USD_TO_GBP } from '../../app/config.js'
import { sniffAudio, normaliseAudioFile } from '../../app/audio-normalise.js'
import { debugStore } from '../../app/debug-store.js'
import '../../components/wa-site-nav/v0/v0.1/v0.1.17/wa-site-nav.js'
import '../../components/wa-locale-picker/v0/v0.1/v0.1.5/wa-locale-picker.js'
import '../../components/vd-boil/v0/v0.1/v0.1.0/vd-boil.js'
import { edges } from '../../components/vd-mouth/v0/v0.1/v0.1.0/vd-mouth.js'
import '../../components/vd-tape/v0/v0.1/v0.1.0/vd-tape.js'
import '../../components/vd-digits/v0/v0.1/v0.1.0/vd-digits.js'
import '../../components/vd-footer/v0/v0.1/v0.1.1/vd-footer.js'
import { newsScript, speak, wirePage, publishApi, bytesToBase64, VOICES } from '../../tools/text-to-speech/tts-tool.js'
import { extract, publishApi as publishExtractApi } from '../../tools/extract-audio/extract-tool.js'
import { stash, take, peek, clear, receive } from '../../shared/handoff.js'

const standard = await (await fetch('../../app/workflows/standard.json')).json()
/* The designs on trial, in the order the menu has them (issue 052). */
const TRIAL = ['markedup', 'copies', 'reply', 'boil', 'scale', 'talk', 'machine']

/* ── the declared workflow (issue 042) ──────────────────────────────────── */
QUnit.module('workflow — the declared state machine', () => {
    QUnit.test('the shipped standard.json validates', assert => {
        const v = validateWorkflow(standard)
        assert.deepEqual(v.errors, [], 'no validation errors')
        assert.true(v.ok)
    })

    QUnit.test('the quote follows the options', assert => {
        // Two optional branches since issue 055 added translate.
        assert.true(pathUsd(standard, { infographic: true }) > pathUsd(standard, {}),
            'the infographic branch costs more')
        assert.true(pathUsd(standard, { translate: true }) > pathUsd(standard, {}),
            'the translate branch costs more')
        assert.strictEqual(maxUsd(standard), pathUsd(standard, { infographic: true, translate: true }),
            'all options on = the absolute ceiling')
        assert.deepEqual(pathFor(standard, {}).map(s => s.id),
            ['normalise', 'ingest', 'transcribe', 'classify', 'summary'])
        // Translate sits between transcribe and summary: the summary is built
        // from it, so anywhere else would summarise the wrong text.
        assert.deepEqual(pathFor(standard, { translate: true }).map(s => s.id),
            ['normalise', 'ingest', 'transcribe', 'classify', 'translate', 'summary'])
    })

    const stubbed = (overrides = {}) => ({
        'local': async () => ({ costUsd: 0 }), 'engine': async () => ({ costUsd: 0 }),
        'llm-transcribe': async () => ({ costUsd: 0.004 }),
        // classify declares the fact the translate branch is guarded on (issue 061)
        'llm-classify': async () => ({ costUsd: 0.002, facts: { needsTranslation: true } }),
        'llm-translate': async () => ({ costUsd: 0.006 }),
        'llm-text': async () => ({ costUsd: 0.001 }),
        'llm-infographic': async () => ({ costUsd: 0.02 }), ...overrides,
    })

    QUnit.test('a run completes with the skipped branch marked', async assert => {
        const trace = await runWorkflow(standard, { options: { infographic: false }, executors: stubbed() })
        assert.strictEqual(trace.status, 'complete')
        assert.strictEqual(trace.steps.find(s => s.id === 'infographic').status, 'skipped')
        assert.true(Math.abs(trace.spentUsd - 0.007) < 1e-9, 'spend summed from the executors')
    })

    QUnit.test('degrade continues, abort stops, the budget gate blocks (the declared behaviours)', async assert => {
        const degraded = await runWorkflow(standard, { options: { infographic: true },
            executors: stubbed({ 'llm-text': async () => { throw Object.assign(new Error('x'), { code: 'llm-error' }) } }) })
        assert.strictEqual(degraded.steps.find(s => s.id === 'summary').status, 'degraded')
        assert.strictEqual(degraded.steps.find(s => s.id === 'infographic').status, 'done',
            'the run continued past the degraded step')

        await assert.rejects(
            runWorkflow(standard, { options: {},
                executors: stubbed({ 'llm-transcribe': async () => { throw Object.assign(new Error('x'), { code: 'rate-limited' }) } }) }),
            e => e.code === 'rate-limited', 'abort rethrows the original code')

        let trace
        await assert.rejects(
            runWorkflow(standard, { options: { infographic: true },
                executors: stubbed({ 'llm-transcribe': async () => ({ costUsd: 99 }) }),
                emit: (n, d) => { if (d?.trace) trace = d.trace } }),
            e => e.code === 'workflow-budget', 'an overrun is stopped at the next step boundary')
        assert.true(trace.steps.find(s => s.id === 'transcribe').overrun, 'the overrun itself is recorded')
        assert.strictEqual(trace.steps.find(s => s.id === 'classify').status, 'blocked',
            'the gate blocks the first step after the overrun, which is now classify')
    })
})

/* ── config (issue 041) ─────────────────────────────────────────────────── */
QUnit.module('config — the hardcoded origin', () => {
    QUnit.test('ORIGIN is the engine origin and nothing reads the query string', async assert => {
        assert.strictEqual(ORIGIN, 'https://dev.tools.sgraph.ai')
        const src = await (await fetch('../../app/config.js')).text()
        for (const forbidden of ['location.search', 'URLSearchParams', 'searchParams'])
            assert.false(src.includes(forbidden), `config.js must not use ${forbidden}`)
    })

    QUnit.test('fmtGbp: fixed rate, three decimals under 10p, honest dash for unknowns', assert => {
        assert.strictEqual(fmtGbp(1), '£' + (1 * USD_TO_GBP).toFixed(2))
        assert.strictEqual(fmtGbp(0.004), '£' + (0.004 * USD_TO_GBP).toFixed(3))
        assert.strictEqual(fmtGbp(null), '£—')
    })
})

/* ── audio-normalise (issue 025) with REAL browser File objects ─────────── */
QUnit.module('audio-normalise — real File/Blob, not Node shims', () => {
    const OGG_OPUS = () => {
        // A minimal OggS page whose first packet starts with OpusHead — the
        // exact byte shape the sniffer keys on (issue 025).
        const b = new Uint8Array(64)
        b.set([0x4f, 0x67, 0x67, 0x53, 0, 2], 0)                    // "OggS" + version + BOS
        b[26] = 1; b[27] = 19                                        // one segment, 19 bytes
        b.set([0x4f, 0x70, 0x75, 0x73, 0x48, 0x65, 0x61, 0x64], 28) // "OpusHead"
        return b
    }

    QUnit.test('an .ogg mislabelled by the OS is renamed to tell the engine the truth', async assert => {
        const file = new File([OGG_OPUS()], 'note.ogg', { type: 'application/ogg' })
        const norm = await normaliseAudioFile(file)
        assert.true(norm.changed, 'the mislabelled file was normalised')
        assert.true(norm.file.name.endsWith('.opus'), `renamed to the decoder path: ${norm.file.name}`)
    })

    QUnit.test('sniffing reads bytes, not names', async assert => {
        // sniffAudio takes bytes; the name never enters the decision. In the
        // browser we produce those bytes from a REAL File via arrayBuffer().
        const lyingName = new File([OGG_OPUS()], 'lying-name.mp3', { type: 'audio/mpeg' })
        const sniffed = sniffAudio(new Uint8Array(await lyingName.arrayBuffer()))
        assert.deepEqual(sniffed, { container: 'ogg', codec: 'opus' }, 'content wins over the filename')
        assert.strictEqual(sniffAudio(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])).container, 'unknown',
            'junk bytes are unknown, whatever a name might claim')
    })
})

/* ── debug-store with REAL localStorage ─────────────────────────────────── */
QUnit.module('debug-store — real localStorage round-trips', hooks => {
    hooks.beforeEach(() => {
        for (const k of Object.keys(localStorage)) if (k.startsWith('wa-prompt-override')) localStorage.removeItem(k)
        debugStore.clearExchanges()
    })

    QUnit.test('prompt overrides persist to localStorage and reset cleanly', assert => {
        debugStore.setPromptDefault('summary', 'DEFAULT')
        debugStore.setPrompt({ kind: 'summary', text: 'OVERRIDE' })
        assert.strictEqual(localStorage.getItem('wa-prompt-override:summary'), 'OVERRIDE',
            'the override is really in localStorage')
        assert.strictEqual(debugStore.getPrompt('summary'), 'OVERRIDE')
        debugStore.resetPrompt({ kind: 'summary' })
        assert.strictEqual(localStorage.getItem('wa-prompt-override:summary'), null)
        assert.strictEqual(debugStore.getPrompt('summary'), 'DEFAULT')
    })

    QUnit.test('the exchange log records and clears', assert => {
        const rec = debugStore.record({ kind: 'chat', model: 'm/x', status: 'pending', request: {} })
        debugStore.update(rec.id, { status: 'done' })
        assert.strictEqual(debugStore.getExchanges({ kind: 'chat' }).length, 1)
        debugStore.clearExchanges()
        assert.strictEqual(debugStore.getExchanges().length, 0)
    })
})

/* ── wa-site-nav as a REAL custom element (issue 048) ───────────────────── */
QUnit.module('wa-site-nav — real custom-element upgrade', () => {
    QUnit.test('two-level menu: two primary links, four groups, twenty-one grouped pages, none a fragment (v0.1.13)', assert => {
        const el = document.createElement('wa-site-nav')
        el.setAttribute('badge', 'BETA')
        document.getElementById('qunit-fixture').appendChild(el)
        const sr = el.shadowRoot
        // Since v0.1.3 the App link is wrapped in a flag span (it is the one page
        // that exists in other languages), so it is no longer a DIRECT child of
        // nav.main — count both shapes rather than only the old one.
        assert.strictEqual(sr.querySelectorAll('nav.main > a, nav.main > .i18n-link > a').length, 2,
            'App and What it costs stay primary')
        assert.strictEqual(sr.querySelectorAll('nav.main .group').length, 4,
            'Library + Tools + News + Engineering groups (Tools added, issue 064)')
        assert.strictEqual(sr.querySelectorAll('nav.main .group .menu a').length, 21,
            '5 library + 4 tools + 3 news + 9 engineering pages in the dropdowns')
        // Every Library entry is a PAGE since v0.1.12 — the three home-page
        // fragments it used to carry sent "How it works" to the top of the page
        // the reader was already on (Dinis, from QA).
        assert.strictEqual([...sr.querySelectorAll('nav.main .group .menu a')]
            .filter(a => a.getAttribute('href').includes('#')).length, 0,
            'no dropdown entry is a same-page fragment')
        for (const href of ['/tools/text-to-speech/', '/tools/extract-audio/'])
            assert.true([...sr.querySelectorAll('a')].some(a => a.getAttribute('href') === href),
                `every tool is reachable from every page on the site (${href})`)
        assert.strictEqual(sr.querySelector('.badge').textContent, 'BETA')
        assert.strictEqual(sr.querySelector('.sub'), null, 'no section row outside /engineering/')
        assert.true([...sr.querySelectorAll('a')].some(a => a.getAttribute('href') === '/app/'),
            'the App is always in the menu (it was not, before issue 048)')
        // Nobody can use this product without an OpenRouter key, so the page that
        // explains how to get one has to be reachable from every page, not only
        // from inside the app (issue 060).
        assert.true([...sr.querySelectorAll('a')].some(a => a.getAttribute('href') === '/openrouter-key/'),
            'the key guide is in the menu')
    })

    /* The design menu (issue 052; it was the colour menu until v0.1.14). It is
       chrome, so it is asserted here rather than on one page — and on the
       COMPUTED result of switching, inside the shadow root, because an attribute
       on <html> proves only that something was set, not that anything was
       painted. */
    QUnit.test('a design can be chosen, and switching repaints the shadow DOM (v0.1.14)', assert => {
        const done = assert.async()
        const saved = window.__vdTheme && window.__vdTheme.get()
        const el = document.createElement('wa-site-nav')
        document.getElementById('qunit-fixture').appendChild(el)
        const sr = el.shadowRoot
        if (!window.__vdTheme) {
            assert.strictEqual(sr.querySelector('.scheme'), null,
                'without vd-theme.js the control does not render — the nav never depends on it')
            return done()
        }
        const listed = () => [...sr.querySelectorAll('[data-scheme]')].map(b => b.dataset.scheme)
        const names = () => sr.querySelector('[data-scheme-toggle]').getAttribute('aria-label')
        window.__vdTheme.set('signal')
        assert.deepEqual(listed(), ['signal', ...TRIAL],
            'today\'s design first, then the ones on trial, and none of the other four colours')

        // The nav re-renders on vd:theme-changed, so the header is read again each time.
        const bg = () => getComputedStyle(sr.querySelector('header')).backgroundColor
        const before = bg()
        window.__vdTheme.set('copies')
        assert.notStrictEqual(bg(), before, `the header repainted (${before} → ${bg()})`)
        assert.strictEqual(document.documentElement.getAttribute('data-vd-theme'), 'copies')
        assert.strictEqual(names(), 'Design: Three copies',
            'and the button names the design now in force, however it was changed')

        // Off the menu is not gone: somebody who chose Night before the trial
        // still gets Night, and still sees it in the list their button opens.
        window.__vdTheme.set('night')
        assert.strictEqual(document.documentElement.getAttribute('data-vd-theme'), 'night')
        assert.strictEqual(names(), 'Design: Night')
        assert.deepEqual(listed(), ['signal', ...TRIAL, 'night'],
            'a colour chosen before the trial is still listed, for that person')

        // An unknown value must degrade to a readable page, never to an unstyled
        // one — and must not reach the DOM at all (the issue-041 rule).
        window.__vdTheme.set('nonsense-scheme')
        assert.strictEqual(document.documentElement.getAttribute('data-vd-theme'), 'night',
            'an unknown design is refused rather than applied')

        window.__vdTheme.set(saved || 'signal')
        done()
    })

    /* Comparing designs means opening this menu again and again, and choosing one
       re-renders the header it lives in. Without care that throws a keyboard user
       back to the top of the page on every single choice. */
    QUnit.test('the design menu keeps its place for someone on a keyboard (v0.1.14)', assert => {
        const saved = window.__vdTheme && window.__vdTheme.get()
        const el = document.createElement('wa-site-nav')
        document.getElementById('qunit-fixture').appendChild(el)
        const sr = el.shadowRoot
        if (!window.__vdTheme) return assert.strictEqual(sr.querySelector('.scheme'), null)
        const toggle = () => sr.querySelector('[data-scheme-toggle]')
        const menu = () => sr.querySelector('.designs')

        toggle().focus()
        toggle().click()
        assert.false(menu().hidden, 'the button opens it')
        assert.strictEqual(toggle().getAttribute('aria-expanded'), 'true')

        sr.querySelector('[data-scheme="reply"]').focus()
        sr.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }))
        assert.true(menu().hidden, 'Escape closes it')
        assert.strictEqual(sr.activeElement, toggle(), 'and gives the focus back to the button')

        toggle().click()
        sr.querySelector('[data-scheme="markedup"]').click()
        assert.strictEqual(document.documentElement.getAttribute('data-vd-theme'), 'markedup')
        assert.true(menu().hidden, 'choosing closes it')
        assert.strictEqual(sr.activeElement, toggle(), 'and the focus is on the button that now names the choice')
        assert.strictEqual(sr.querySelector('[data-scheme="markedup"]').getAttribute('aria-current'), 'true')

        toggle().click()
        document.body.click()
        assert.true(menu().hidden, 'a click anywhere else closes it')
        window.__vdTheme.set(saved || 'signal')
    })

    /* Some browsers refuse localStorage outright: cookies blocked, a sandboxed
       frame. The choice cannot be remembered there, but it was made, and the
       button has to name the design that is on screen. */
    QUnit.test('a browser that will not store the choice still names it (v0.1.14)', assert => {
        if (!window.__vdTheme) return assert.ok(true, 'no theme script on this harness')
        const saved = window.__vdTheme.get()
        const el = document.createElement('wa-site-nav')
        document.getElementById('qunit-fixture').appendChild(el)
        const { getItem, setItem } = Storage.prototype
        Storage.prototype.getItem = Storage.prototype.setItem = () => { throw new DOMException('blocked', 'SecurityError') }
        try {
            window.__vdTheme.set('copies')
            assert.strictEqual(document.documentElement.getAttribute('data-vd-theme'), 'copies', 'the design is applied')
            assert.strictEqual(el.shadowRoot.querySelector('[data-scheme-toggle]').getAttribute('aria-label'), 'Design: Three copies')
        } finally {
            Object.assign(Storage.prototype, { getItem, setItem })
            window.__vdTheme.set(saved)
        }
    })

    /* The header of the designs on trial (issue 052). It leads with three
       links and folds the rest away, which is only an improvement if nothing is
       lost on the way: every page today's menus reach must still be one press
       away, and on a phone as well as on a desk. */
    const onTrial = (assert, run) => {
        if (!window.__vdTheme) return assert.ok(true, 'no theme script on this harness')
        const saved = window.__vdTheme.get()
        const el = document.createElement('wa-site-nav')
        document.getElementById('qunit-fixture').appendChild(el)
        try { return run(el, el.shadowRoot) } finally { window.__vdTheme.set(saved) }
    }
    const hrefs = (sr, sel) => [...sr.querySelectorAll(sel)].map(a => a.getAttribute('href'))

    QUnit.test('the trial header reaches every page today\'s does, and names each once (v0.1.15)', assert => onTrial(assert, (el, sr) => {
        window.__vdTheme.set('signal')
        const today = new Set(hrefs(sr, 'nav.main a'))
        assert.strictEqual(sr.querySelector('.lead, .more'), null, 'Signal keeps the header it had')
        for (const design of TRIAL) {
            window.__vdTheme.set(design)
            assert.strictEqual(sr.querySelector('nav.main'), null, `${design}: one header, not two`)
            assert.deepEqual([...sr.querySelectorAll('.lead a')].map(a => a.textContent), ['How it works', 'What it costs', 'Workbench'])
            assert.deepEqual([...sr.querySelectorAll('.all .g p')].map(p => p.textContent), ['Library', 'Tools', 'News', 'Engineering'],
                `${design}: the same four groups, in the same order`)
            for (const [where, sel] of [['on a desk', '.lead a, .all a'], ['on a phone', '.panel a']])
                assert.deepEqual([...today].filter(h => !hrefs(sr, sel).includes(h)), [], `${design}: every page is still there ${where}`)
            // A page listed under two names is a page people open twice.
            const listed = hrefs(sr, '.all li a')
            assert.deepEqual(listed.filter((h, i) => listed.indexOf(h) !== i), [], `${design}: no page is in two groups`)
        }
    }))

    QUnit.test('More opens on a press, closes on Escape and gives the focus back (v0.1.15)', assert => onTrial(assert, (el, sr) => {
        window.__vdTheme.set('markedup')
        const more = sr.querySelector('.more'), all = sr.querySelector('.all')
        const escape = () => sr.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }))
        assert.true(all.hidden, 'closed to begin with')
        more.focus(); more.click()
        assert.false(all.hidden)
        assert.strictEqual(more.getAttribute('aria-expanded'), 'true')
        all.querySelector('li a').focus(); escape()
        assert.true(all.hidden, 'Escape closes it')
        assert.strictEqual(sr.activeElement, more, 'and the focus is where it was')
        assert.strictEqual(more.getAttribute('aria-expanded'), 'false')
        more.click(); document.body.click()
        assert.true(all.hidden, 'a click anywhere else closes it')
        more.click(); sr.querySelector('[data-scheme-toggle]').click()
        assert.true(all.hidden, 'and so does opening the design menu: never two at once')
    }))

    QUnit.test('the phone\'s menu folds, and following a link puts it away (v0.1.15)', assert => onTrial(assert, (el, sr) => {
        window.__vdTheme.set('reply')
        const burger = sr.querySelector('.burger')
        assert.strictEqual(sr.querySelectorAll('.panel details[open]').length, 0, 'every group starts folded')
        burger.click()
        assert.true(el.classList.contains('open'))
        const cost = sr.querySelector('.panel a[href="/#cost"]')
        cost.addEventListener('click', (e) => e.preventDefault())      // the harness must not navigate
        cost.click()
        assert.false(el.classList.contains('open'), 'or the menu covers the part of the page it was asked for')
        assert.strictEqual(burger.getAttribute('aria-expanded'), 'false')
        assert.strictEqual(sr.querySelector('.panel .chat').getAttribute('href'), '/#support-chat', 'support chat is in the list')
    }))

    QUnit.test('the first stop for the Tab key goes past the menu, in every design (v0.1.15)', assert => onTrial(assert, (el, sr) => {
        const page = document.createElement('main')
        el.after(page)
        for (const design of ['signal', 'copies']) {
            window.__vdTheme.set(design)
            const first = sr.querySelector('a, button')
            assert.true(first.classList.contains('skip'), `${design}: it is the first thing in the header`)
            first.click()
            assert.strictEqual(document.activeElement, page, `${design}: and it leads to what comes after the header`)
        }
    }))

    QUnit.test('Escape puts the phone\'s menu away, in every design (v0.1.15)', assert => onTrial(assert, (el, sr) => {
        for (const design of ['signal', 'markedup']) {
            window.__vdTheme.set(design)
            const burger = sr.querySelector('.burger')
            burger.click()
            assert.true(el.classList.contains('open'), `${design}: open`)
            burger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true }))
            assert.false(el.classList.contains('open'), `${design}: closed`)
            assert.strictEqual(burger.getAttribute('aria-expanded'), 'false')
            // Where the focus goes is asked on a phone's screen, where the button
            // exists: tests/integration/home-journeys.test.mjs.
        }
    }))

    /* BETA is a standing statement about the product, so it cannot depend on a
       page remembering to ask for it. v0.1.7 put it on the app page alone while
       the home page made the same claim in hero copy that scrolls away. */
    QUnit.test('BETA is persistent chrome, not an opt-in attribute (v0.1.8)', assert => {
        const el = document.createElement('wa-site-nav')            // NO badge attribute
        document.getElementById('qunit-fixture').appendChild(el)
        assert.strictEqual(el.shadowRoot.querySelector('.badge')?.textContent, 'BETA',
            'a page that says nothing still carries the beta mark')

        const named = document.createElement('wa-site-nav')
        named.setAttribute('badge', 'ALPHA')
        document.getElementById('qunit-fixture').appendChild(named)
        assert.strictEqual(named.shadowRoot.querySelector('.badge').textContent, 'ALPHA',
            'a page may change the word')

        // The word is overridable; the fact is not. badge="" is the only way to
        // clear it and it must stay deliberate — this asserts the escape hatch
        // exists rather than blessing its use.
        const cleared = document.createElement('wa-site-nav')
        cleared.setAttribute('badge', '')
        document.getElementById('qunit-fixture').appendChild(cleared)
        assert.strictEqual(cleared.shadowRoot.querySelector('.badge'), null,
            'and clearing it takes an explicit empty badge, never an omission')
    })

    QUnit.test('the nav says which pages follow your language, and which do not (v0.1.6)', assert => {
        const el = document.createElement('wa-site-nav')
        document.getElementById('qunit-fixture').appendChild(el)
        const sr = el.shadowRoot
        // Exactly the translated pages carry a flag; everything else sits behind
        // ONE marker rather than repeating a flag five times. With no i18n on the
        // page (this harness has none) the flag is 🇬🇧 — the truth for that page.
        const flagged = [...sr.querySelectorAll('.i18n-link')]
        assert.strictEqual(flagged.length, 1, 'today only the app exists in other languages')
        assert.strictEqual(flagged[0].querySelector('a').getAttribute('href'), '/app/')
        assert.ok(/\p{Regional_Indicator}/u.test(flagged[0].textContent), 'the translated link carries a flag')
        assert.ok(sr.querySelector('.en-only'), 'one marker introduces the English-only links')
        assert.ok(sr.querySelector('.en-only').getAttribute('title')?.includes('English'),
            'and it explains itself on hover rather than being a mystery flag')
        assert.ok(sr.querySelector('slot[name="locale"]'), 'the nav offers the picker a home, top right')
    })

    QUnit.test('small screens get a hamburger panel — the menu is never lost (v0.1.0 hid it)', assert => {
        const el = document.createElement('wa-site-nav')
        document.getElementById('qunit-fixture').appendChild(el)
        const sr = el.shadowRoot
        const burger = sr.querySelector('.burger')
        assert.ok(burger, 'the hamburger button exists')
        assert.strictEqual(burger.getAttribute('aria-expanded'), 'false')
        burger.click()
        assert.true(el.classList.contains('open'), 'clicking opens the panel')
        assert.strictEqual(burger.getAttribute('aria-expanded'), 'true')
        assert.true(sr.querySelectorAll('.panel a').length >= 15,
            'the panel lists every page — primary, news and engineering alike')
        burger.click()
        assert.false(el.classList.contains('open'), 'clicking again closes it')
    })

    /* Wrapping the App link in .i18n-link for its locale flag (v0.1.3) took it out
       of the `nav.main > a` selector, so it fell back to the browser's default link
       colour — blue, and purple once visited, on a navy bar. Nothing in the markup
       looked wrong; only the painted colour was. Asserted from computed style, for
       the same reason the picker tests are. */
    /* The bug this guards (v0.1.6): wrapping the product link in .i18n-link for
       its locale flag took it out of the `nav.main > a` selector, so it fell
       back to the BROWSER DEFAULT link colour — blue, and purple once visited.
       v0.1.10 deliberately gives that link its own accent treatment, so "same
       colour as its siblings" is no longer the invariant. The invariant that
       survives, and the one the bug actually violated, is that the wrapper never
       leaves the link unstyled: it is a colour this design chose. */
    QUnit.test('the flag wrapper never leaves the product link on the browser default (v0.1.10)', assert => {
        const el = document.createElement('wa-site-nav')
        document.getElementById('qunit-fixture').appendChild(el)
        const sr = el.shadowRoot
        const colourOf = (sel) => { const a = sr.querySelector(sel); return a && getComputedStyle(a).color }
        const plain = colourOf('nav.main > a')
        const flagged = colourOf('nav.main > .i18n-link > a')
        assert.ok(plain, 'an unwrapped primary link exists')
        assert.ok(flagged, 'the flag-wrapped Workbench link exists')
        for (const [what, c] of [['plain', plain], ['flagged', flagged]]) {
            assert.notStrictEqual(c, 'rgb(0, 0, 238)', `the ${what} link is not the default blue`)
            assert.notStrictEqual(c, 'rgb(85, 26, 139)', `the ${what} link is not the visited purple`)
        }
        // And it is the accent the design asks for, read from the token rather
        // than written here — a test that hardcodes #0A7D5A would have to be
        // edited every time the scheme moves, which is the thing tokens exist
        // to stop. Read on the nav itself: a design may put the header on a
        // coloured desk, where the same name has another value (v0.1.14).
        const accent = getComputedStyle(el).getPropertyValue('--vd-at').trim()
        if (accent) {
            const probe = document.createElement('span')
            probe.style.color = accent
            document.getElementById('qunit-fixture').appendChild(probe)
            assert.strictEqual(flagged, getComputedStyle(probe).color,
                'the product link carries the accent, because it is the surface the page is for')
        } else {
            assert.ok(true, 'no token sheet on this harness — the default-colour checks above still hold')
        }
    })

    /* The phone regression (v0.1.4). The bar is a space-between row; when it
       wrapped on an iPhone the picker slot and the hamburger — plain siblings —
       were thrown to opposite ends of the second line, and the panel, anchored
       right:0 to a trigger now sitting mid-row, opened 131px off the left edge
       of the screen. The fix is structural: the two controls are ONE element, so
       whatever the row does they stay adjacent and hard right. Assert the
       structure, because that is what the CSS depends on. */
    QUnit.test('the language slot and the hamburger are one cluster, so a wrapped header cannot separate them (v0.1.6)', assert => {
        const el = document.createElement('wa-site-nav')
        document.getElementById('qunit-fixture').appendChild(el)
        const sr = el.shadowRoot
        const cluster = sr.querySelector('header > .wrap > .right')
        assert.ok(cluster, 'the right-hand cluster exists in the bar')
        assert.ok(cluster.querySelector('slot[name="locale"]'), 'the locale slot is inside it')
        assert.ok(cluster.querySelector('.burger'), 'the hamburger is inside it')
        assert.strictEqual(sr.querySelectorAll('header > .wrap > slot[name="locale"]').length, 0,
            'and neither is left loose in the space-between row')
        assert.strictEqual(sr.querySelectorAll('header > .wrap > .burger').length, 0,
            'the hamburger is not a loose sibling either')
        // Not getComputedStyle().marginLeft — that resolves `auto` to a used
        // pixel value, so it can never equal the string 'auto'. Assert the thing
        // the margin exists to produce: the cluster sits flush with the bar's
        // right content edge.
        const wrap = sr.querySelector('header > .wrap')
        // Read the padding rather than hardcode it: v0.1.10 widened the bar to
        // the design's 32px and a literal 20 here went stale the moment it did.
        const pad = parseFloat(getComputedStyle(wrap).paddingRight)
        const gap = wrap.getBoundingClientRect().right - cluster.getBoundingClientRect().right
        assert.true(Math.abs(gap - pad) < 2,
            `the cluster is flush right against the bar's ${pad}px padding (gap ${gap.toFixed(1)}px)`)
    })
})

/* ── the note that boils down to its point (issue 052) ──────────────────────
   The first screen of the design called Boil it down says "nothing in it is
   rewritten". These hold it to that, and to its other two rules. */
QUnit.module('vd-boil — a voice note, boiled down', () => {
    const NOTE = `
        <p data-spare="2">Hey hey, me again, sorry, I know you hate these.</p>
        <p>So, <span data-keep="1">the dinner.</span> Okay, so I talked to Sam, and basically <span data-keep="1">everyone’s
          got a thing on Friday,</span> it’s a whole saga, so <span data-keep="2">it’s</span> <span data-keep="3">Saturday, not
          Friday.</span> <span data-keep="2">Same time, same place,</span> I think, unless he’s moved it again, he hasn’t, no.</p>
        <p data-spare="3"><span data-keep="1">Could you</span> <span data-keep="3">bring the big pan,</span> you know the one,
          <span data-keep="2">the orange one,</span> the heavy one, because last time we nearly lost the rice.</p>
        <p data-spare="1">Okay. That’s it. I’ll stop. Love you, bye.</p>
        <p slot="note">A scripted note.</p>`
    const written = () => { const d = document.createElement('div'); d.innerHTML = NOTE; d.querySelector('[slot]').remove(); return d.textContent.replace(/\s+/g, ' ').trim() }
    const list = (s) => s.toLowerCase().replace(/[.,!?]/g, ' ').split(/\s+/).filter(Boolean)
    const wait = (ms) => new Promise(r => setTimeout(r, ms))
    const letters = (el) => [...el.shadowRoot.querySelectorAll('.fit p:not([hidden]) span:not(.gone)')].map(s => parseFloat(getComputedStyle(s).fontSize))
    const slider = (el) => el.shadowRoot.querySelector('input')

    /* A pot of a given size, for somebody who has or has not asked for less motion. */
    async function pot (width, height, calm) {
        const { matchMedia } = window
        window.matchMedia = (q) => (/reduced-motion/.test(q) ? { matches: calm } : matchMedia.call(window, q))
        try {
            const el = document.createElement('vd-boil')
            el.style.cssText = `width:${width}px;--box:${height}px`
            el.innerHTML = NOTE
            document.getElementById('qunit-fixture').appendChild(el)
            await wait(120)                                       // its typeface, and its first measurement
            return el
        } finally { window.matchMedia = matchMedia }
    }

    QUnit.test('nothing is rewritten: what is left is the note\'s own words, in the note\'s own order', async assert => {
        const el = await pot(640, 420, true), all = list(written())
        const out = []
        let before = Infinity
        for (let t = 0; t <= 100; t += 4) {
            el.to(t / 100)
            const left = list(el.words)
            let i = 0
            for (const w of all) if (w === left[i]) i++
            if (i !== left.length) out.push(`${t}%: "${left[i]}" is not in the note there`)
            if (left.length > before) out.push(`${t}%: ${left.length} words after ${before}`)
            before = left.length
        }
        assert.deepEqual(out, [], 'at every place on the slider, and never more words than a moment ago')
        el.to(0)
        assert.strictEqual(el.words, written(), 'at one end it is the note as it was written')
        el.to(1)
        assert.strictEqual(el.words, 'Saturday, not Friday Bring the big pan', 'at the other, what matters: a capital, and no comma left hanging')
    })

    QUnit.test('every word can be read, and the count is of the words that are there', async assert => {
        for (const [w, h] of [[640, 420], [330, 210], [300, 150]]) {
            const el = await pot(w, h, true)
            el.to(0)
            const said = el.shadowRoot.querySelector('.left').textContent, size = Math.min(...letters(el))
            const out = [...el.querySelectorAll(':scope > p:not([slot])')].filter((p, i) => el.shadowRoot.querySelectorAll('.fit p')[i].hidden).map(p => +p.dataset.spare).sort()
            assert.true(size >= 15, `${w}×${h}: the smallest letters are ${size.toFixed(1)}px`)
            assert.deepEqual(out, [1, 2, 3].slice(0, out.length), `${w}×${h}: whole subjects are left out, in the page's order (${out.length} of them)`)
            assert.true(said.startsWith(`Every word, all ${el.words.split(' ').length}.`), said)
            const box = el.shadowRoot.querySelector('.box'), fit = el.shadowRoot.querySelector('.fit')
            for (const t of [0, .35, .67, 1]) {
                el.to(t)
                assert.true(el._tall() <= box.clientHeight + 1 && fit.scrollWidth <= box.clientWidth + 1, `${w}×${h}: at ${t} it is inside its box`)
            }
            el.remove()
        }
    })

    QUnit.test('it moves by itself once, and not for somebody who took hold of it first', async assert => {
        const [open, held] = await Promise.all([pot(640, 420, false), pot(640, 420, false)])
        assert.strictEqual(open.strength, 0, 'it opens with every word there')
        slider(held).value = 30
        slider(held).dispatchEvent(new Event('input'))
        assert.strictEqual(held.strength, .3)
        await wait(1500)
        assert.true(open.strength > 0, `it has begun by itself (${open.strength.toFixed(2)})`)
        assert.strictEqual(held.strength, .3, 'and the one that was moved by hand is where it was put')
        open.to(0)
        await wait(1500)
        assert.strictEqual(open.strength, 0, 'put back, it stays: it does this once')
    })

    QUnit.test('moved and put back before its typeface has come, it is left alone too', async assert => {
        let come
        const slow = new Promise(r => { come = r })
        document.fonts.load = () => slow                          // a slow connection, for as long as this test wants
        try {
            const el = await pot(640, 420, false)
            for (const at of [30, 0]) { slider(el).value = at; slider(el).dispatchEvent(new Event('input')) }
            come()
            await wait(1500)
            assert.strictEqual(el.strength, 0, 'it stays where it was put')
        } finally { delete document.fonts.load }
    })

    QUnit.test('somebody who asked for less motion gets the point at once, and the stops still work', async assert => {
        const el = await pot(640, 420, true), stops = [...el.shadowRoot.querySelectorAll('.stops button')]
        assert.strictEqual(el.strength, 1)
        assert.deepEqual(stops.map(b => b.textContent), ['Every word', 'The debrief', 'The point'])
        for (const [i, at, name] of [[0, 0, 'Every word'], [1, .67, 'The debrief'], [2, 1, 'The point']]) {
            stops[i].click()
            assert.strictEqual(el.strength, at, `${name}: at once`)
            assert.deepEqual(stops.map(b => b.getAttribute('aria-pressed')), [0, 1, 2].map(n => String(n === i)))
            assert.true(slider(el).getAttribute('aria-valuetext').startsWith(name + ', '), slider(el).getAttribute('aria-valuetext'))
        }
    })
})

/* ── the drawings of All talk and The machine (issue 052) ────────────────────
   Each of them stands for something: how far a run has got, how much of a tape has
   gone over, what it can cost. So what is drawn has to be what was said. */
QUnit.module('vd-mouth, vd-tape and vd-digits — drawings that mean something', () => {
    const wait = (ms) => new Promise(r => setTimeout(r, ms))
    const put = (html, where = document.getElementById('qunit-fixture')) => {
        const box = document.createElement('div')
        box.innerHTML = html
        where.appendChild(box)
        return box.firstElementChild
    }

    QUnit.test('a mouth is as open as it is told to be, and shut leaves no room for a word', async assert => {
        const el = put('<vd-mouth style="width:400px;height:240px"><p>Something somebody said</p></vd-mouth>')
        const gap = () => el.at.iB - el.at.iT, teeth = () => el.shadowRoot.querySelectorAll('.teeth').length
        await el.go('open', 0)
        const wide = gap()
        assert.true(wide > .6 && teeth() >= 5, `open, there are teeth and a tongue (${wide.toFixed(2)})`)
        await el.go('shut', 0)
        assert.true(gap() < .05 && teeth() === 0, `shut, there is nothing to see (${gap().toFixed(2)})`)
        let before = -1
        for (const share of [0, .25, .5, .75, 1]) {
            el.setAttribute('gap', share)
            await wait(500)
            assert.true(gap() > before, `${share} is more than the one before (${gap().toFixed(2)})`)
            before = gap()
        }
        await el.go('smile', 0)
        assert.strictEqual(teeth(), (el.teeth.across.length - 1) * (el.teeth.down.length - 1), 'a smile is all teeth, as many as the page asked for')
        assert.strictEqual(el.textContent, 'Something somebody said', 'and the words in it are the page\'s own')
        const { top, low } = edges()
        assert.true(top.length === low.length && top.slice(1, -1).every(([, y], i) => y < low[i + 1][1]), 'the edges a page fits its words between never cross')
    })

    QUnit.test('it talks only where somebody can see it, and stops at the shape it had', async assert => {
        const box = document.createElement('div')
        box.style.cssText = 'position:fixed;left:0;top:0;z-index:9;opacity:.01;pointer-events:none'
        document.body.appendChild(box)
        try {
            const seen = put('<vd-mouth style="width:300px;height:180px"></vd-mouth>', box), away = put('<vd-mouth style="width:300px;height:180px;margin-top:300vh"></vd-mouth>', box)
            await wait(150)
            const home = JSON.stringify(seen.at), drawn = { seen: 0, away: 0 }
            seen.addEventListener('vd:drawn', () => drawn.seen++)
            away.addEventListener('vd:drawn', () => drawn.away++)
            for (const el of [seen, away]) el.setAttribute('talking', '')
            await wait(500)
            const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
            assert.true(calm ? drawn.seen === 0 : drawn.seen > 3, `on screen it was drawn ${drawn.seen} times in half a second`)
            assert.strictEqual(drawn.away, 0, 'out of sight, not once')
            seen.removeAttribute('talking')
            await wait(400)
            assert.strictEqual(JSON.stringify(seen.at), home, 'and then it is as it was')
        } finally { box.remove() }
    })

    QUnit.test('tape goes from one reel to the other, and none is lost on the way', assert => {
        const el = put('<vd-tape style="width:300px">Thursday call</vd-tape>')
        const reels = () => ['left', 'right'].map(side => +el.shadowRoot.querySelector(`[data-reel=${side}]`).getAttribute('r'))
        const [full, core] = reels(), all = full ** 2 + core ** 2
        assert.true(full > core, 'at the start it is all on the left')
        let before = core
        for (const wound of ['0.2', '0.5', '0.8', '1']) {
            el.setAttribute('wound', wound)
            const [left, right] = reels()
            assert.true(right > before && Math.abs(left ** 2 + right ** 2 - all) < all * .01, `${wound}: ${left} and ${right}`)
            before = right
        }
        assert.deepEqual(reels(), [core, full], 'at the end it is all on the right')
        for (const odd of ['7', '-1', 'later']) { el.setAttribute('wound', odd); assert.true(reels().every(r => r >= core && r <= full), `"${odd}" stays on the reels`) }
        assert.strictEqual(el.textContent, 'Thursday call', 'its label is the page\'s own words')
    })

    QUnit.test('the number in lights is the number', assert => {
        const el = put('<vd-digits></vd-digits>')
        const FIGURES = { abcdef: 0, bc: 1, abdeg: 2, abcdg: 3, bcfg: 4, acdfg: 5, acdefg: 6, abc: 7, abcdefg: 8, abcdfg: 9, '': '' }
        const shown = () => [...el.shadowRoot.querySelectorAll('svg > g > g')].map(place => {
            const lit = [...place.querySelectorAll('polygon')].map((p, i) => p.matches('.on') ? 'abcdefg'[i] : '').join('')
            return `${FIGURES[lit] ?? '?'}${place.querySelector('circle').matches('.on') ? '.' : ''}`
        })
        assert.deepEqual(shown(), ['', '', ''], 'nothing is known: every light is off')
        for (const [value, want] of [['8.7', '8.7'], ['24', '24'], ['0', '0'], ['0.6', '0.6'], ['£1.20', '1.20'], ['13.95', '13.95'], ['6.2p at most', '6.2']]) {
            el.setAttribute('value', value)
            assert.strictEqual(shown().join(''), want, `"${value}"`)
            assert.true(shown().length >= 3, 'with the places it does not need, unlit')
        }
    })
})

/* ── what a design brings with it (issue 052) ───────────────────────────── */
QUnit.module('the parts of a design — gone when another is picked', () => {
    /* The page makes them anew every time somebody changes to a design. A part that goes on
       listening to the window is kept by it, so every look through the menu left another
       footer behind. */
    QUnit.test('one that has left the page is not held on to', async assert => {
        const { addEventListener: on, removeEventListener: off } = window
        for (const tag of ['vd-footer', 'vd-boil', 'vd-mouth', 'vd-tape', 'vd-digits']) {
            const held = []
            window.addEventListener = function (type, fn, ...how) { held.push([type, fn]); return on.call(this, type, fn, ...how) }
            window.removeEventListener = function (type, fn, ...how) {
                const at = held.findIndex(([t, f]) => t === type && f === fn)
                if (at >= 0) held.splice(at, 1)
                return off.call(this, type, fn, ...how)
            }
            try {
                const el = document.createElement(tag)
                el.innerHTML = '<p>A <span data-keep="3">few</span> words</p>'
                document.getElementById('qunit-fixture').append(el)
                await new Promise(r => setTimeout(r, 120))
                el.remove()
            } finally { delete window.addEventListener; delete window.removeEventListener }      // the browser's own are there again
            assert.deepEqual(held.map(([type]) => type), [], `${tag} has let go of the window`)
        }
    })
})

/* ── wa-locale-picker: visibility is what the BROWSER PAINTS ─────────────────
   These exist because of a bug that shipped from v0.1.1 to v0.1.3 and survived
   review twice. toggle() sets `panel.hidden`, which closes an element only via
   the user-agent rule [hidden]{display:none}. The component's own
   .panel{display:grid} is an AUTHOR rule and beats it — so the culture list
   rendered on every page load, on every viewport, while `panel.hidden` read back
   true and every check agreed with itself.

   So none of these assert the attribute. They assert computed style and a box,
   because that is the only thing a user can see. */
QUnit.module('wa-locale-picker — closed means painting nothing', hooks => {
    let saved
    hooks.beforeEach(() => {
        saved = window.__waI18n
        window.__waI18n = {
            getLocales: () => ({
                'en-gb': { nativeLabel: 'English (UK)', status: 'live', flag: '🇬🇧' },
                'pt-br': { nativeLabel: 'Português (Brasil)', status: 'draft', flag: '🇧🇷' },
            }),
            getLocale: () => 'pt-br',
            defaultLocale: () => 'en-gb',
            tOr: (key, fallback) => fallback,
        }
    })
    /* delete, not `= saved`. On this page nothing has ever defined __waI18n, so
       `saved` is undefined and assigning it back leaves the PROPERTY defined with
       an undefined value — which is still a new global, and QUnit's noglobals
       check says so. The app page is the only place the real seam exists. */
    hooks.afterEach(() => {
        if (saved === undefined) delete window.__waI18n
        else window.__waI18n = saved
    })

    const mount = () => {
        const el = document.createElement('wa-locale-picker')
        document.getElementById('qunit-fixture').appendChild(el)
        return el
    }
    const paints = (el) => {
        const p = el.shadowRoot.querySelector('.panel')
        const box = p.getBoundingClientRect()
        return getComputedStyle(p).display !== 'none' && box.width > 0 && box.height > 0
    }

    QUnit.test('the panel paints nothing on load, whatever the hidden attribute says (v0.1.4)', assert => {
        const el = mount()
        const panel = el.shadowRoot.querySelector('.panel')
        assert.ok(panel, 'the panel exists in the shadow root')
        assert.true(panel.hidden, 'the hidden attribute is set — which by itself proves nothing')
        assert.strictEqual(getComputedStyle(panel).display, 'none',
            'and the browser genuinely paints nothing (v0.1.1-v0.1.3: display:grid beat [hidden])')
        assert.false(paints(el), 'no box on screen')
    })

    QUnit.test('the caret opens it and every exit closes it — measured, not asserted from state (v0.1.4)', assert => {
        const el = mount()
        const trigger = el.shadowRoot.querySelector('.trigger')

        trigger.click()
        assert.true(paints(el), 'clicking the caret paints the panel')
        assert.strictEqual(trigger.getAttribute('aria-expanded'), 'true')

        trigger.click()
        assert.false(paints(el), 'clicking the caret again stops painting it')

        trigger.click()
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        assert.false(paints(el), 'Escape closes it')

        trigger.click()
        document.body.click()
        assert.false(paints(el), 'a click away closes it')
    })

    QUnit.test('the way home shows only when you are away from home (v0.1.4)', assert => {
        const away = mount()
        assert.ok(away.shadowRoot.querySelector('.home'),
            'in pt-BR the EN-GB escape button is present')
        window.__waI18n.getLocale = () => 'en-gb'
        const home = mount()
        assert.strictEqual(home.shadowRoot.querySelector('.home'), null,
            'in en-GB there is nothing to escape from, so no second button')
    })
})


/* ── the text-to-speech tool (issue 064): the same code a human clicks and an
      agent drives, exercised with no key, no network and no spend ────────── */
QUnit.module('tools/text-to-speech — speak(), the page, and the agent seam', hooks => {
    const POST = { slug: 'a-post', title: 'The menu no longer vanishes — on a phone',
                   date: '2026-08-10', date_label: '10 August', summary: 'It used to disappear entirely.' }
    const KEY = 'sg-openrouter-mgmt-key'
    let savedKey, calls

    hooks.beforeEach(() => {
        savedKey = localStorage.getItem(KEY)
        localStorage.removeItem(KEY)
        calls = []
        // The two seams: the whole flow runs without a key, a request, or a
        // penny of spend. The request itself has a test of its own below.
        window.__ttsSynthesize = async (text, opts) => {
            calls.push({ text, opts })
            return { blob: new Blob([new Uint8Array(64).fill(7)], { type: 'audio/wav' }),
                     durationMs: 4200, generationId: 'gen-test-1' }
        }
        window.__ttsLookupCost = async () => 0.0012
    })
    hooks.afterEach(() => {
        delete window.__ttsSynthesize
        delete window.__ttsLookupCost
        if (savedKey == null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, savedKey)
    })

    /* The fixture stands in for the tool page. wirePage takes any object with
       getElementById, so the test drives the REAL page logic — not a copy. */
    const fixture = () => {
        const c = document.createElement('div')
        c.innerHTML = `<textarea id="text"></textarea><select id="prefill" hidden></select>
            <select id="voice"></select><input id="name" value="speech"><input id="key">
            <button id="go"></button><p id="status"></p>
            <div id="out" hidden><audio id="audio"></audio><a id="dl"></a><p id="meta"></p></div>`
        document.getElementById('qunit-fixture').appendChild(c)
        return { getElementById: (id) => c.querySelector('#' + CSS.escape(id)) }
    }
    const feedUrl = (posts) =>
        URL.createObjectURL(new Blob([JSON.stringify({ posts })], { type: 'application/json' }))

    QUnit.test('the news script is a read, not the post pasted in', assert => {
        const s = newsScript(POST)
        assert.true(s.startsWith('Here is the latest from VoiceDebrief.'), 'it opens with a lead-in')
        assert.true(s.includes('The menu no longer vanishes, on a phone.'), 'the em dash becomes a spoken pause')
        assert.true(s.includes('It used to disappear entirely.'), 'the story follows')
        assert.strictEqual(newsScript(null), '', 'no post, no script')
    })

    QUnit.test('speak() returns base64 audio and the cost it actually cost', async assert => {
        const done = new Promise(r => window.addEventListener('tts:done', r, { once: true }))
        const r = await speak({ text: 'Read this out.', voice: 'Kore', apiKey: 'sk-or-v1-test' })

        assert.strictEqual(calls[0].opts.voice, 'Kore', 'the chosen voice is passed through')
        assert.strictEqual(calls[0].opts.apiKey, 'sk-or-v1-test', 'as is the key given to the call')
        assert.strictEqual(r.bytes, 64, 'the byte count is the audio, not the base64')
        assert.strictEqual(atob(r.base64).length, 64, 'and the base64 decodes back to it')
        assert.strictEqual(r.costUsd, 0.0012, 'the cost is read back, never guessed')
        assert.strictEqual(r.generationId, 'gen-test-1')

        const ev = await done
        assert.strictEqual(ev.detail.generationId, 'gen-test-1', 'tts:done carries the result')
        assert.strictEqual(ev.detail.base64, undefined, 'but not a megabyte of audio in an event')
    })

    QUnit.test('it refuses honestly instead of making a doomed call', async assert => {
        const refuses = async (params, code) => {
            try { await speak(params); assert.true(false, `${code} should have thrown`) }
            catch (e) { assert.strictEqual(e.code, code, `${code}: ${e.message}`) }
        }
        await refuses({ text: '   ', apiKey: 'sk-or-v1-test' }, 'no-text')
        await refuses({ text: 'hello' }, 'no-key')                       // nothing stored, none passed
        await refuses({ text: 'hello', apiKey: 'k', voice: 'brian' }, 'bad-voice')
        assert.deepEqual(calls, [], 'not one request was attempted')
        assert.true(VOICES.includes('Charon'), 'and the voices it does accept are named')
    })

    /* openai/gpt-audio is switched off on 20 January 2027 (issue 052). An agent's
       script written before the change names its model and its voices. */
    QUnit.test('a script written for the old model still speaks', async assert => {
        for (const old of ['onyx', 'echo', 'alloy', 'fable', 'nova', 'shimmer']) {
            const r = await speak({ text: 'hello', apiKey: 'k', voice: old, model: 'openai/gpt-audio' })
            assert.true(VOICES.includes(r.voice), `${old} is read by ${r.voice}, and the result says so`)
            assert.strictEqual(r.model, 'google/gemini-3.8-flash-tts', 'on the model that replaced it')
        }
    })

    QUnit.test('the request: one call to the speech endpoint, and a file that knows its length', async assert => {
        delete window.__ttsSynthesize
        const real = window.fetch, asked = []
        // Half a second at 24 kHz, 16-bit, one channel, with the length left
        // blank the way a streamed file leaves it.
        const wav = new Uint8Array(44 + 24000), v = new DataView(wav.buffer)
        const put = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
        put(0, 'RIFF'); v.setUint32(4, 0xffffffff, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true)
        v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 24000, true); v.setUint32(28, 48000, true)
        v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, 'data'); v.setUint32(40, 0xffffffff, true)
        let answer = () => new Response(wav, { headers: { 'X-Generation-Id': 'gen-tts-1' } })
        window.fetch = async (url, init) => { asked.push({ url: String(url), init }); return answer() }
        const refused = async () => { try { await speak({ text: 'hello', apiKey: 'sk-or-v1-test' }) } catch (e) { return e } }
        try {
            const r = await speak({ text: ' Read this out. ', voice: 'Puck', apiKey: 'sk-or-v1-test' })
            assert.strictEqual(asked.length, 1, 'one request')
            assert.strictEqual(asked[0].url, 'https://openrouter.ai/api/v1/audio/speech')
            assert.strictEqual(asked[0].init.headers.Authorization, 'Bearer sk-or-v1-test')
            assert.deepEqual(JSON.parse(asked[0].init.body), { model: 'google/gemini-3.8-flash-tts',
                input: 'Read this out.', voice: 'Puck', response_format: 'wav' }, 'the words, exactly as typed')
            assert.strictEqual(r.durationMs, 500, 'how long it plays, from the file')
            assert.strictEqual(r.generationId, 'gen-tts-1')
            const back = new DataView(Uint8Array.from(atob(r.base64), c => c.charCodeAt(0)).buffer)
            assert.strictEqual(back.getUint32(40, true), 24000, 'the real length is written into the file')
            assert.strictEqual(back.getUint32(4, true), 36 + 24000, 'in both places that state it')

            answer = () => new Response('{"error":{"message":"User not found.","code":401}}', { status: 401 })
            let e = await refused()
            assert.deepEqual([e.code, e.status, e.message], ['tts-http', 401, 'User not found.'], 'a refusal carries its reason')
            answer = () => new Response('{"ok":true}')
            assert.strictEqual((await refused()).code, 'tts-no-audio', 'an answer with no sound in it is not a success')
            answer = () => { throw new TypeError('Failed to fetch') }
            assert.strictEqual((await refused()).code, 'tts-network')
        } finally { window.fetch = real }
    })

    QUnit.test('the page says what to do about it, and keeps what was typed', async assert => {
        const root = fixture()
        const page = wirePage({ root, postsUrl: feedUrl([]) })
        root.getElementById('text').value = 'Read this out.'
        root.getElementById('key').value = 'sk-or-v1-wrong'
        for (const [status, says] of [[401, /refused that key/], [402, /credit has run out/], [429, /busy/]]) {
            window.__ttsSynthesize = async () => { throw Object.assign(new Error('x'), { code: 'tts-http', status }) }
            await page.generate()
            assert.true(says.test(root.getElementById('status').textContent), `${status}: ${root.getElementById('status').textContent}`)
        }
        assert.strictEqual(root.getElementById('text').value, 'Read this out.')
        assert.strictEqual(root.getElementById('key').value, 'sk-or-v1-wrong', 'a refused key can be corrected')
        assert.false(root.getElementById('go').disabled, 'and the button works again')
    })

    QUnit.test('the page: a published update in, a playable download out', async assert => {
        const root = fixture()
        const page = wirePage({ root, postsUrl: feedUrl([POST]) })
        await page.feed

        const prefill = root.getElementById('prefill')
        assert.false(prefill.hidden, 'the feed offers the published posts as starting scripts')
        prefill.value = '0'
        prefill.dispatchEvent(new Event('change'))
        assert.true(root.getElementById('text').value.includes('It used to disappear entirely.'),
            'choosing one fills the textarea with the news read')
        assert.strictEqual(root.getElementById('name').value, 'a-post', 'and names the file after the post')

        root.getElementById('key').value = 'sk-or-v1-test'
        root.getElementById('voice').value = 'Aoede'
        await page.generate()

        assert.strictEqual(calls[0].opts.voice, 'Aoede', 'the voice picked in the page is the one used')
        assert.false(root.getElementById('out').hidden, 'the player is revealed')
        assert.true(root.getElementById('audio').src.startsWith('blob:'),
            'the audio plays from bytes held in the tab, with no upload anywhere')
        assert.strictEqual(root.getElementById('dl').download, 'a-post__Aoede.wav', 'the download is named')
        assert.true(root.getElementById('meta').textContent.includes('$0.0012'), 'the real cost is shown')
    })

    QUnit.test('the page says why rather than failing quietly', async assert => {
        const root = fixture()
        const page = wirePage({ root, postsUrl: feedUrl([]) })
        root.getElementById('text').value = 'Read this out.'
        root.getElementById('key').value = ''
        await page.generate()
        assert.deepEqual(calls, [], 'nothing is sent without a key')
        assert.true(/key/i.test(root.getElementById('status').textContent), 'and the page says so')
        assert.true(root.getElementById('status').classList.contains('err'), 'as an error, not a shrug')
    })

    /* The regression this suite exists for now. An agent's diagnostic (12 Aug)
       found window.__tool undefined after a normal load: the API used to be
       published only AFTER awaiting sg-tool-api.js from the engine origin, so a
       slow origin lost a race and a blocked one lost the API entirely. The fix
       is ordering, and ordering is what this asserts — synchronously, with the
       engine origin unreachable from this test runner, which is precisely the
       failing condition. */
    /* QUnit's noglobals check compares the set of window KEYS, so restoring a
       global by assigning undefined still leaves it "introduced". Snapshot what
       was there and delete what was not. */
    const globalsGuard = () => {
        const names = ['__tool', '__tools', '__toolStatus']
        const before = names.map(n => [n, n in window, window[n]])
        return () => { for (const [n, had, val] of before) { if (had) window[n] = val; else delete window[n] } }
    }

    QUnit.test('window.__tool exists SYNCHRONOUSLY, with no network at all', assert => {
        const restore = globalsGuard()
        try {
            const { upgraded, status } = publishApi()          // deliberately not awaited
            assert.strictEqual(typeof window.__tool, 'object', 'published before this line runs')
            assert.strictEqual(window.__toolStatus.ready, true, 'and it says so')
            assert.strictEqual(window.__toolStatus.mode, 'local', 'in local mode until the upgrade lands')
            assert.deepEqual(window.__tool.meta.getMethods(),
                ['synthesize', 'getVoices', 'setApiKey', 'hasApiKey', 'getLastAudio', 'saveLastAudio', 'newsScriptFor'],
                'all seven actions, not a subset — the local one is the API, not a stub')
            assert.strictEqual(status.engine.origin, 'https://dev.tools.sgraph.ai')
            assert.ok(upgraded instanceof Promise, 'the upgrade is a promise nobody has to await')
        } finally { restore() }
    })

    QUnit.test('the local API really works — every action, no engine origin', async assert => {
        const restore = globalsGuard()
        try {
            const { api } = publishApi()
            assert.deepEqual(await api.getVoices(), { voices: VOICES, default: 'Charon', model: 'google/gemini-3.8-flash-tts' })
            assert.deepEqual(await api.hasApiKey(), { present: false }, 'no key stored in this fixture')
            assert.deepEqual(await api.setApiKey({ apiKey: 'sk-or-v1-test' }), { saved: true })
            assert.deepEqual(await api.hasApiKey(), { present: true }, 'and it round-trips')
            const { script } = await api.newsScriptFor({ post: POST })
            assert.true(script.includes('It used to disappear entirely.'))

            const r = await api.synthesize({ text: 'Read this out.', voice: 'Orus' })
            assert.strictEqual(r.voice, 'Orus', 'synthesis runs through the same speak()')
            assert.strictEqual(atob(r.base64).length, 64, 'and returns base64 an agent can decode')
            assert.strictEqual((await api.getLastAudio()).generationId, 'gen-test-1')

            // A rejected action is logged and rethrown, exactly as SgToolApi does.
            await api.synthesize({ text: '' }).then(
                () => assert.true(false, 'empty text should reject'),
                (e) => assert.strictEqual(e.code, 'no-text', 'errors keep their code'))
            const log = api.meta.getLog()
            assert.strictEqual(log.at(-1).error.code, 'no-text', 'the failure is in the execution log')
            assert.strictEqual(log.find(l => l.method === 'setApiKey').params.apiKey, '***',
                'and the key never reaches the log in the clear')
        } finally { restore() }
    })

    QUnit.test('base64 survives audio bigger than one chunk', assert => {
        // The encoder walks the array in 32k slices; a real read is megabytes,
        // so the seam between slices is the part worth proving.
        const bytes = new Uint8Array(70000).map((_, i) => i % 251)
        const back = Uint8Array.from(atob(bytesToBase64(bytes)), c => c.charCodeAt(0))
        assert.strictEqual(back.length, bytes.length, 'nothing is lost across the chunk boundary')
        assert.deepEqual([...back.slice(32760, 32780)], [...bytes.slice(32760, 32780)], 'and nothing is reordered')
    })
})

QUnit.start()   // autostart is off — see index.html


/* ── extract-audio (issue 065): FFmpeg in the tab, stubbed so CI needs neither
      32 MB nor a network ──────────────────────────────────────────────────── */
QUnit.module('tools/extract-audio — copy, fall back, and hand over', hooks => {
    const m4a = (n = 128) => new Blob([new Uint8Array(n)], { type: 'audio/mp4' })
    const video = (name = 'holiday.mp4') => new File([new Uint8Array(4096)], name, { type: 'video/mp4' })
    let calls

    hooks.beforeEach(() => {
        calls = { exec: [], extract: 0 }
        // The whole engine behind one seam, exactly as the TTS tool does it.
        window.__sgVideo = {
            isWasmSupported: () => true,
            loadFFmpeg: async () => ({
                writeFile: async () => {},
                deleteFile: async () => {},
                readFile: async () => new Uint8Array(64),
                exec: async (args) => { calls.exec.push(args); return 0 },
            }),
            getVideoInfo: async () => ({ duration: 12, hasAudio: true, width: 1920, height: 1080 }),
            extractAudio: async (ff, file) => { calls.extract++; return { blob: m4a(), filename: file.name.replace(/\.\w+$/, '_audio.m4a') } },
        }
    })
    hooks.afterEach(async () => { delete window.__sgVideo; await clear() })

    QUnit.test('the happy path copies losslessly and never re-encodes', async assert => {
        const r = await extract({ file: video() })
        assert.strictEqual(r.filename, 'holiday_audio.m4a', 'named after the video')
        assert.strictEqual(r.mime, 'audio/mp4')
        assert.false(r.reencoded, 'a stream copy, so nothing was re-encoded')
        assert.deepEqual(calls.exec, [], 'no manual ffmpeg command was needed')
        assert.strictEqual(calls.extract, 1)
    })

    /* The finding the capability brief called "rare" and is not: Opus in WebM —
       every screen recording — cannot be copied into an .m4a. The module reports
       that as "may not contain an audio stream", which is untrue and sends people
       looking for a fault in their file. */
    QUnit.test('a file that cannot be copied is re-encoded, not declared silent', async assert => {
        window.__sgVideo.extractAudio = async () => {
            throw new Error('extractAudio: FFmpeg failed — the file may not contain an audio stream.')
        }
        const r = await extract({ file: video('screen-recording.webm') })
        assert.true(r.reencoded, 'the tool noticed and re-encoded instead of giving up')
        assert.deepEqual(calls.exec[0], ['-i', 'screen-recording.webm', '-vn', '-c:a', 'aac', '-b:a', '128k',
            'screen-recording_audio.m4a'], 'with an explicit AAC encode')
        assert.strictEqual(r.mime, 'audio/mp4', 'and still produces an .m4a')
    })

    QUnit.test('a video with genuinely no audio fails honestly', async assert => {
        window.__sgVideo.extractAudio = async () => { throw new Error('extractAudio: FFmpeg failed — the file may not contain an audio stream.') }
        window.__sgVideo.loadFFmpeg = async () => ({
            writeFile: async () => {}, deleteFile: async () => {}, readFile: async () => new Uint8Array(0),
            exec: async () => 1,                       // the re-encode fails too
        })
        try { await extract({ file: video('silent.mp4') }); assert.true(false, 'should have thrown') }
        catch (e) { assert.strictEqual(e.code, 'no-audio', e.message) }
        await extract({ file: null }).then(() => assert.true(false, 'no file should throw'),
            (e) => assert.strictEqual(e.code, 'no-file'))
    })

    QUnit.test('the API publishes synchronously, like every tool here', assert => {
        const names = ['__tool', '__tools', '__toolStatus']
        const before = names.map(n => [n, n in window, window[n]])
        try {
            publishExtractApi()
            assert.strictEqual(typeof window.__tool, 'object', 'present before this line runs')
            assert.strictEqual(window.__toolStatus.tool, 'extract-audio')
            assert.deepEqual(window.__tool.meta.getMethods(),
                ['extractAudio', 'prepare', 'isSupported', 'probe', 'getLastAudio', 'saveLastAudio', 'sendToApp'])
        } finally { for (const [n, had, v] of before) { if (had) window[n] = v; else delete window[n] } }
    })

    /* The hand-off is the point of the tool: a video's audio should reach the app
       without a trip through the downloads folder. Real IndexedDB, same origin. */
    QUnit.test('the hand-off carries a real File and is taken exactly once', async assert => {
        const file = new File([new Uint8Array(32)], 'holiday_audio.m4a', { type: 'audio/mp4' })
        await stash(file, { from: 'the extract-audio tool', note: 'from holiday.mp4' })

        const waiting = await peek()
        assert.strictEqual(waiting.name, 'holiday_audio.m4a', 'the app can ask before taking')
        assert.strictEqual(waiting.from, 'the extract-audio tool', 'and is told who sent it')

        const got = await take()
        assert.true(got.file instanceof File, 'what arrives is a File, indistinguishable from a dropped one')
        assert.strictEqual(got.file.name, 'holiday_audio.m4a')
        assert.strictEqual(got.file.type, 'audio/mp4')
        assert.strictEqual(got.file.size, 32, 'the bytes survive the trip')

        assert.strictEqual(await take(), null, 'a baton, not an inbox — the second take finds nothing')
        assert.strictEqual(await peek(), null)
    })

    /* The receiving half — the same function /app/ calls on arrival. It cannot be
       tested through the app itself in a sandbox (the app's components import
       SgComponent from the engine origin, so it will not boot without network),
       which is exactly why the logic lives in the shared module and not in the
       page. */
    QUnit.test('the receiving page gets the file AND is told where it came from', async assert => {
        const mount = document.createElement('div')
        document.getElementById('qunit-fixture').appendChild(mount)
        await stash(new File([new Uint8Array(16)], 'clip_audio.m4a', { type: 'audio/mp4' }),
                    { from: 'the extract-audio tool', note: 'from clip.mov' })

        let handed = null
        const got = await receive({ mount, onFile: (f) => { handed = f } })
        assert.strictEqual(handed?.name, 'clip_audio.m4a', 'the page is handed a real File')
        assert.strictEqual(got.from, 'the extract-audio tool')
        const note = mount.querySelector('.handoff-note')
        assert.ok(note, 'and a note is placed where the file appears')
        assert.true(note.textContent.includes('clip.mov'), 'naming the video it came from')
        assert.true(note.textContent.includes('extract-audio'), 'and who sent it — never silent')

        assert.strictEqual(await receive({ mount }), null, 'a second arrival finds nothing')
    })

    /* What Safari does in a private window: a File anywhere in the record, and the
       whole of it is refused. */
    QUnit.test('it works where a browser will not store a file', async assert => {
        const put = IDBObjectStore.prototype.put
        const holds = (v) => v instanceof Blob || (v && typeof v === 'object' && !(v instanceof ArrayBuffer) && Object.values(v).some(holds))
        IDBObjectStore.prototype.put = function (v, k) {
            if (holds(v)) throw new DOMException('Error preparing Blob/File data to be stored in object store', 'UnknownError')
            return put.call(this, v, k)
        }
        try {
            const { stashResult, takeResult } = await import('../../shared/handoff.js')
            const file = new File(['abc'], 'Friday.opus', { type: 'audio/ogg' })
            await stash(file)
            const sent = (await take()).file
            await stashResult({ results: { transcript: 'words' }, file })
            const again = (await takeResult()).file
            for (const f of [sent, again]) assert.deepEqual([f.name, f.type, await f.text()], ['Friday.opus', 'audio/ogg', 'abc'], 'the same file at the other end')
        } finally { IDBObjectStore.prototype.put = put }
    })

    /* The device runs out of room after the request and before the commit. The page
       that sent it must hear, because it is about to be left. */
    QUnit.test('what could not be kept is not reported as handed over', async assert => {
        const put = IDBObjectStore.prototype.put
        IDBObjectStore.prototype.put = function (...a) {
            const req = put.apply(this, a)
            req.addEventListener('success', () => this.transaction.abort())
            return req
        }
        try { await assert.rejects(stash(new File(['x'], 'a.m4a', { type: 'audio/mp4' }))) }
        finally { IDBObjectStore.prototype.put = put }
        assert.strictEqual(await peek(), null, 'and nothing is waiting')
    })

    QUnit.test('receiving nothing is the normal case and does nothing at all', async assert => {
        const mount = document.createElement('div')
        document.getElementById('qunit-fixture').appendChild(mount)
        let called = false
        const got = await receive({ mount, onFile: () => { called = true } })
        assert.strictEqual(got, null)
        assert.false(called, 'no file, no callback')
        assert.strictEqual(mount.querySelector('.handoff-note'), null, 'and no stray note on every page load')
    })

    QUnit.test('an extracted result can be handed straight over', async assert => {
        const r = await extract({ file: video() })
        const { sendToApp } = await import('../../tools/extract-audio/extract-tool.js')
        const receipt = await sendToApp(r)
        assert.strictEqual(receipt.name, 'holiday_audio.m4a')
        const got = await take()
        assert.strictEqual(got.file.name, 'holiday_audio.m4a', 'and the app finds exactly that file')
        assert.true(got.note.includes('holiday.mp4'), 'with a note saying where it came from')
    })
})
