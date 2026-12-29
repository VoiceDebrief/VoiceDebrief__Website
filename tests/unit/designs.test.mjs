/* The design trial's own promises (issue 052).

   Three candidate designs sit beside today's page in the header menu. They look
   different and they say different things: each is the redesign plan made real.
   So these are the promises that hold whichever one is on screen. Signal, the
   control, is untouched. A price, a limit or a quotation on the page is the
   product's own. What the owner asked to keep is there word for word, and what
   the audit found to be untrue is not. How each one actually paints is measured
   in a browser, in tests/integration/home-workflow.test.mjs. */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { DEMO_TRANSCRIPT, DEMO_SUMMARY } from '../../website/app/demo.js'
import { pathUsd } from '../../website/app/workflow.js'
import { USD_TO_GBP } from '../../website/app/config.js'
import { MAX_BYTES } from '../../website/app/audio-normalise.js'
import { versions, words, TRIAL } from './page-versions.mjs'

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../website')
const read = (p) => readFileSync(path.join(site, p), 'utf8')
const css = read('home-designs.css').replace(/\/\*[\s\S]*?\*\//g, '')
const home = versions(read('index.html'))

/* ── Signal is untouched ───────────────────────────────────────────────── */

/* Every rule as [selector, declarations], whatever @media it sits in. Keyframes
   are stops, not selectors: they paint nothing until a scoped rule names them. */
const rules = [...css.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}/g, '')
    .replace(/@media[^{]*\{/g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, sel, body]) => [sel.replace(/\s+/g, ' ').trim(), body])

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

test('no rule in home-designs.css can reach today\'s design', () => {
    assert.ok(rules.length > 150, `the stylesheet was parsed (${rules.length} rules)`)
    const design = /^\[data-vd-(trial|theme="(markedup|copies|reply)")\]/
    for (const [list] of rules) for (const sel of splitList(list))
        assert.ok(design.test(sel), `"${sel}" is not scoped to a design on trial`)
})

test('only vd-theme.js says which designs are on trial, and only for those three', () => {
    const theme = read('vd-theme.js')
    const list = /var TRIAL = \{([^}]*)\}/.exec(theme)?.[1] ?? ''
    assert.deepEqual([...list.matchAll(/(\w+): true/g)].map(m => m[1]), TRIAL)
    // A page that carried the attribute in its own HTML would be on trial in Signal.
    const marked = readdirSync(site, { recursive: true }).filter(f => f.endsWith('.html') && !f.startsWith('design/'))
        .filter(f => /<html[^>]*\sdata-vd-trial/.test(read(f)))
    assert.deepEqual(marked, [])
})

test('Signal\'s page holds nothing of the other three', () => {
    for (const theirs of ['class="example"', 'class="short"', 'id="example"', 'data-tool=', 'data-in=', '<template'])
        assert.ok(!home.signal.includes(theirs), `${theirs} is in the page Signal shows`)
})

test('a design changes how the page looks and adds no words to it', () => {
    for (const [sel, body] of rules) for (const [, v] of body.matchAll(/(?:^|;)\s*content\s*:\s*([^;]+)/g))
        assert.equal(v.trim(), '""', `${sel} writes text from the stylesheet`)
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

for (const design of TRIAL) {
    const page = home[design]

    test(`${design}: the example says what it is, wherever it stands`, () => {
        assert.match(words(part(page, 'ex-note')), /^This is a scripted example, not a real recording\. The picture is an illustration\.$/)
        assert.match(words(page), /Scripted example/)                       // the short one, on a phone
        assert.match(words(part(page, 'gets-foot')), /^This is a scripted example\. We added the highlights/)
        assert.match(words(part(page, 'gets-drawn')), /Illustration only$/)
        assert.match(words(part(page, 'ask')), /To agree the wording/)
        assert.match(words(page), /Illustration, based on the scripted demo/)
    })

    test(`${design}: the example quotes the scripted demo, cutting only where it shows a cut`, () => {
        quotes(words(/<div class="ex-said">[\s\S]*?<p>([\s\S]*?)<\/p>/.exec(page)[1]), demo, 6)
        quotes(words(/<div class="gets-said">[\s\S]*?<p>([\s\S]*?)<\/p>/.exec(page)[1]), demo, 4)
        for (const [, li] of (part(page, 'gets-written') + part(page, 'gets-todo')).matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g))
            quotes(words(li), debrief, 1)
    })

    test(`${design}: the picture is one picture, shown twice`, () => {
        const drawn = [...page.matchAll(/<svg viewBox="0 0 480 330"[\s\S]*?<\/svg>/g)].map(m => m[0].replace(/\s+/g, ' '))
        assert.equal(drawn.length, 2)
        assert.equal(drawn[0], drawn[1])
    })
}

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
test('what was to stay is there word for word, in every design', () => {
    for (const [d, html] of Object.entries(home)) {
        const said = words(html.replace(/<\/span><span>/g, '</span> <span>'))
        for (const line of KEPT) assert.ok(said.includes(line), `${d} no longer says "${line}"`)
    }
})

/* The audit found no evidence for these, or evidence against them. */
const NOT_SO = [/nothing of it remains anywhere/, /straight into this page/, /\bamr\b/i, /on real runs/, /a few pence at most/,
    /four artefacts/, /only if asked/, /already\s+there/, /no upload/i, /everything runs in/i]
test('what the audit found untrue is not said by the three designs', () => {
    for (const d of TRIAL) for (const claim of NOT_SO)
        assert.doesNotMatch(words(home[d]), claim, d)
})
