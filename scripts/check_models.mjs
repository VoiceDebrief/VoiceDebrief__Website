/* Does OpenRouter still serve every model this site asks for? (issue 052)

   In December 2026 the infographic step was asking for a model that OpenRouter
   had withdrawn, and nothing had said so. No test calls a real model, because
   that takes a key and money, and nothing looked between releases. This compares
   the models named in the code with OpenRouter's public list, which needs no
   key. .github/workflows/model-check.yml runs it every day.

   It fails when a model is not on the list, or when the list gives it an end
   date less than sixty days away: time enough to choose another and test it.

   THE MODELS ARE READ FROM THE CODE, not from a list kept by hand. A list kept
   by hand is the thing somebody forgets on the day they change a model.

   Ends with 0 when all is well, 1 when a model needs replacing, and 2 when the
   list could not be read.

   Run: node scripts/check_models.mjs */

import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const LIST = process.env.MODELS_URL || 'https://openrouter.ai/api/v1/models?output_modalities=all'
export const DAYS = 60
const PAUSE = process.env.MODELS_URL ? 10 : 10000       // a stand-in list need not be waited for

/* Named in the code on purpose and never sent to OpenRouter. */
export const KNOWN = {
    'openai/gpt-audio': 'an old script may still ask for it, and text to speech uses its replacement',
}

/* What a visitor's browser runs. Not the tests, not the design prototypes, and
   of each component only the version that a page loads. */
export function sourceFiles(root = ROOT) {
    const site = path.join(root, 'website'), all = []
    const walk = (dir) => {
        for (const e of readdirSync(dir, { withFileTypes: true })) {
            const p = path.join(dir, e.name), rel = path.relative(site, p)
            if (e.isDirectory()) { if (!['tests', 'design', 'node_modules'].includes(rel)) walk(p) }
            else if (/\.(js|mjs|json|html)$/.test(e.name)) all.push(rel)
        }
    }
    walk(site)
    const text = new Map(all.map(f => [f, readFileSync(path.join(site, f), 'utf8')]))
    const old = (f) => f.startsWith('components/') && ![...text].some(([g, t]) => g !== f && t.includes(f))
    return new Map([...text].filter(([f]) => !f.endsWith('.html') && !old(f)))
}

/* 'google/gemini-3.5-flash' in quotes, outside a comment, where the first half is
   a company OpenRouter knows. So 'audio/ogg' is not one, and neither is a path. */
export function modelsIn(files, makers) {
    const used = new Map()
    for (const [file, text] of files) {
        const code = file.endsWith('.json') ? text : text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')
        for (const [, id] of code.matchAll(/["'`]([a-z0-9-]+\/[a-z0-9][\w.:-]*)["'`]/gi))
            if (makers.has(id.split('/')[0]) && !KNOWN[id]) used.set(id, [...new Set([...(used.get(id) || []), file])])
    }
    return used
}

export function verdicts(used, listed, now = new Date()) {
    return [...used].map(([id, files]) => {
        const m = listed.get(id), ends = m?.expiration_date || null
        const left = ends ? Math.ceil((new Date(ends) - now) / 864e5) : null
        return { id, files, ends, left, ok: !!m && (left === null || left >= DAYS) }
    }).sort((a, b) => a.ok - b.ok || a.id.localeCompare(b.id))
}

async function publicList() {
    for (let go = 1; ; go++) {
        try {
            const r = await fetch(LIST, { signal: AbortSignal.timeout(30000) })
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            const { data } = await r.json()
            if (!Array.isArray(data) || data.length < 50) throw new Error('that is not the list of models')
            return new Map(data.map(m => [m.id, m]))
        } catch (e) {
            if (go === 3) throw new Error(`OpenRouter's list of models could not be read: ${e.message}`)
            await new Promise(ok => setTimeout(ok, PAUSE))
        }
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    // Not being able to ask is not an answer, so it has a code of its own.
    const listed = await publicList().catch(e => { console.log(`${e.message}. Nothing is known about the models today.`); process.exit(2) })
    const makers = new Set(['google', 'openai', 'anthropic', ...[...listed.keys()].map(id => id.split('/')[0])])
    const all = verdicts(modelsIn(sourceFiles(), makers), listed)
    for (const v of all) console.log(`${v.ok ? 'ok   ' : 'FAIL '} ${v.id}  ${
        !listed.has(v.id) ? 'is not on OpenRouter’s list any more'
            : v.ends ? `ends on ${v.ends}, in ${v.left} days` : 'no end date'}  (${v.files.join(', ')})`)
    const bad = all.filter(v => !v.ok).length
    console.log(all.length === 0 ? '\nNo model was found in the code. This check is broken.'
        : bad ? `\n${bad} of ${all.length} models need replacing.` : `\nAll ${all.length} models are listed, and none ends within ${DAYS} days.`)
    process.exit(bad || !all.length ? 1 : 0)
}
