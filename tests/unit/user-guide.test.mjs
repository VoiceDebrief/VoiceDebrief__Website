/* Unit tests — the user guide built from the QA captures (issue 038, M-qtd-2).

   The guide's promise is that its pictures are evidence: every screenshot on the
   page was taken by a journey that was, in the same run, asserting the product
   works. These tests hold the two halves of that promise together — the manifest
   the journeys read IS the manifest the guide renders from, and a shot with no
   baseline is stated honestly rather than shown as a broken image. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { versions } from './page-versions.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const script = path.join(repo, 'scripts', 'build_user_guide.py')
const run = (...args) => execFileSync('python3', [script, ...args], { cwd: repo, encoding: 'utf8' })

const manifest = JSON.parse(readFileSync(path.join(repo, 'tests/qa-to-docs/journeys.json'), 'utf8'))
const out = mkdtempSync(path.join(tmpdir(), 'wa-guide-'))
run('--out', out)
const html = readFileSync(path.join(out, 'user-guide/index.html'), 'utf8')
const guide = JSON.parse(readFileSync(path.join(out, 'user-guide/guide.json'), 'utf8'))
// The designs on trial have a guide of their own (issue 052), and most of its
// steps are pictured once in each: <id>--<design>.png.
const pictures = manifest.shots.flatMap(s => (s.designs || ['']).map(d => d ? `${s.id}--${d}` : s.id))

test('the manifest validates (the gate CI runs)', () => {
    assert.match(run('--check'), /user guide ok/)
})

test('every captured shot becomes a figure in the guide', () => {
    assert.equal(guide.shots.length, manifest.shots.length)
    for (const s of manifest.shots) {
        assert.ok(guide.shots.some(g => g.id === s.id), `shot ${s.id} missing from the guide`)
        assert.ok(html.includes(s.caption.replace(/&/g, '&amp;')), `caption for ${s.id} not rendered`)
    }
})

test('a shot with no baseline says so instead of showing a broken image', () => {
    // The temp build has no screenshots dir at all — the first-CI-run condition.
    assert.equal((html.match(/class="shot__pending"/g) || []).length, pictures.length)
    assert.ok(!html.includes('<img src="screenshots/'), 'referenced a PNG that does not exist')
})

test('a committed baseline is rendered as the picture', () => {
    const dir = path.join(out, 'user-guide/screenshots')
    mkdirSync(dir, { recursive: true })
    const id = manifest.shots[0].id
    writeFileSync(path.join(dir, `${id}.png`), 'not a real png, only its presence matters')
    run('--out', out)
    const withShot = readFileSync(path.join(out, 'user-guide/index.html'), 'utf8')
    assert.ok(withShot.includes(`<img src="screenshots/${id}.png"`), 'baseline not rendered')
})

test('a picture taken larger than life is shown at its real size, and keeps its place', () => {
    const shot = manifest.shots.find(s => s.scale === 2)
    const png = Buffer.alloc(24)                      // as much of a PNG as says how big it is
    Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex').copy(png)
    png.writeUInt32BE(1240, 16); png.writeUInt32BE(900, 20)
    const name = `${shot.id}--${shot.designs[0]}.png`
    writeFileSync(path.join(out, 'user-guide/screenshots', name), png)
    run('--out', out)
    const img = new RegExp(`<img src="screenshots/${name}"[^>]*>`).exec(readFileSync(path.join(out, 'user-guide/index.html'), 'utf8'))?.[0]
    assert.ok(img?.includes(`srcset="screenshots/${name} 2x"`), img)
    assert.match(img, /width="620" height="450" style="--w:620px"/)
})

test('each design shows one guide, whole, with every address the guide has had', () => {
    const shown = versions(html), at = (h) => [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
    const today = at(shown.signal)
    for (const [design, page] of Object.entries(shown)) {
        const ids = at(page), own = manifest.shots.filter(s => (s.guide === 'trial') === (design !== 'signal'))
        assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], `${design}: an address is on two things`)
        assert.deepEqual(today.filter(id => id !== 'site-version' && !ids.includes(id)), [], `${design}: a link to one of these is broken`)
        assert.equal((page.match(/<figure /g) || []).length, own.length, `${design}: a step is missing, or there twice`)
        for (const s of own) {
            // A design whose tool has other buttons says so in words of its own (`in`).
            const { title, caption } = { ...s, ...s.in?.[design] }
            for (const words of [title, caption].filter(Boolean)) assert.ok(page.includes(words.replace(/&/g, '&amp;')), `${design}: ${s.id} does not say "${words}"`)
            for (const [other, theirs] of Object.entries(s.in || {})) if (other !== design)
                for (const words of Object.values(theirs)) assert.ok(!page.includes(words), `${design}: ${s.id} says what only ${other} should: "${words}"`)
        }
    }
})

test('every shot is framed and slotted — the guide cannot silently lose a step', () => {
    const slots = new Set()
    for (const s of manifest.shots) {
        assert.ok(s.caption?.trim(), `${s.id} has no caption`)
        assert.match(s.slot || '', /^[a-z-]+\/[a-z-]+$/, `${s.id} has a malformed slot`)
        assert.ok(s.clip, `${s.id} has no clip — full-page shots bury the subject under the hero`)
        const slot = `${s.guide || ''} ${s.slot}`
        assert.ok(!slots.has(slot), `duplicate slot ${slot}`)
        slots.add(slot)
    }
})

test('every slot names a section the guide actually teaches', () => {
    // The failure mode this guards: adding a journey must force a decision about
    // where it is taught, rather than silently dropping the shot from the guide.
    const known = { '': new Set(guide.sections.map(s => s.key)), trial: new Set(guide.trial_sections.map(s => s.key)) }
    for (const s of manifest.shots)
        assert.ok(known[s.guide || ''].has(s.slot.split('/')[0]),
            `${s.id} sits in section "${s.slot.split('/')[0]}", which the guide does not teach`)
})
