/* The design trial's own promises (issue 052).

   Three candidate designs sit beside today's page in the header menu, and the
   comparison is only worth making if one thing is being compared. So: Signal,
   the control, is untouched; every design shows the same words; and the worked
   example the designs add is what it says it is. How each one actually paints is
   measured in a browser, in tests/integration/home-workflow.test.mjs. */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { DEMO_TRANSCRIPT, DEMO_SUMMARY } from '../../website/app/demo.js'

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../website')
const css = readFileSync(path.join(site, 'home-designs.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const home = readFileSync(path.join(site, 'index.html'), 'utf8')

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
    const design = /^(\[data-vd-theme="(markedup|copies|reply)"\]|:is\((\[data-vd-theme="(markedup|copies|reply)"\],?)+\))/
    for (const [list] of rules) for (const sel of splitList(list))
        // .example is hidden in Signal, so styling what is INSIDE it is safe.
        // A bare `.example` is not: one display property there would show it.
        assert.ok(design.test(sel) || sel.startsWith('.example '), `"${sel}" is not scoped to a design`)
})

test('a design changes how the page looks and adds no words to it', () => {
    for (const [sel, body] of rules) for (const [, v] of body.matchAll(/(?:^|;)\s*content\s*:\s*([^;]+)/g))
        assert.equal(v.trim(), '""', `${sel} writes text from the stylesheet`)
})

const example = home.match(/<div class="example"[\s\S]*?(?=<vd-workflow)/)?.[0] ?? ''
const plain = (s) => s.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, '').replace(/’/g, "'").replace(/\s+/g, ' ').trim()

test('the worked example is hidden until a design shows it, and says it is one', () => {
    assert.match(example, /^<div class="example"[^>]*\shidden>/)
    assert.match(example, /^<div class="example"[^>]*\sdata-nosnippet/, 'and no search result quotes it as if it were real')
    assert.match(plain(example), /^This is a scripted example, not a real recording\. The picture is an illustration\./)
})

test('the example quotes the scripted demo, cutting only where it shows a cut', () => {
    const said = plain(example.match(/<div class="ex-said">[\s\S]*?<p>([\s\S]*?)<\/p>/)[1])
    const pieces = said.split('…').map(s => s.replace(/^[.\s]+|[.?\s]+$/g, '')).filter(Boolean)
    assert.ok(pieces.length >= 6, said)
    for (const p of pieces) assert.ok(plain(DEMO_TRANSCRIPT).includes(p), `the demo never says "${p}"`)
    const line = plain(example.match(/<p class="ex-line">([\s\S]*?)<\/p>/)[1])
    assert.equal(line, plain(DEMO_SUMMARY.split('## In one sentence')[1]))
})
