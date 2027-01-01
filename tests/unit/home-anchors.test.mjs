/* Every same-page anchor the site publishes must exist on the page it names
   (issue 060, M2).

   This is a dead link that returns 200. The live-QA link check fetches every
   outbound URL on the record pages and fails on a 404 — but `/#privacy` fetches
   the home page perfectly well and reports 200 whether or not anything on it
   carries that id. The failure is silent by construction: the browser simply
   does not scroll, and the reader assumes they misread the menu.

   It bit on the first redesign commit. The home page's sections were rewritten
   from #how/#privacy/#pricing to #sources/#workbench/#cost, and three links in
   the shipped nav plus one on the key guide kept pointing at ids that no longer
   existed. Two of those anchors are older than the redesign and published
   elsewhere, so the fix was to keep the ids alive on the sections that now do
   the job — which is only a fix if something checks it stays true.

   The home page is several pages in one file since the design trial (issue 052):
   the candidates have sections of their own under the same addresses. So
   it is read as each design shows it (page-versions.mjs), and an address has to
   work in all of them. A link shared from one design is opened in another. */

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { versions, sharedFooter, TRIAL } from './page-versions.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const read = (p) => readFileSync(path.join(repo, p), 'utf8')

const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))

test('the home page keeps every address it has published, once, in every design', () => {
    for (const [design, html] of Object.entries(versions(read('website/index.html')))) {
        const all = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
        assert.deepEqual(all.filter((id, i) => all.indexOf(id) !== i), [], `${design}: an address is on two things`)
        // /#how and /#privacy are in links and search results older than any of
        // these designs; the rest are in the menu.
        for (const id of ['how', 'privacy', 'sources', 'workbench', 'cost', 'open', 'support-chat'])
            assert.ok(all.includes(id), `${design}: /#${id} leads nowhere`)
        // Which version this is: printed by the page's own footer, or by the shared one.
        assert.equal(all.includes('site-version'), design === 'signal', design)
        assert.equal((html.match(/<vd-footer>/g) || []).length, design === 'signal' ? 0 : 1, design)
    }
})

const footer = sharedFooter(read('website/components/vd-footer/v0/v0.1/v0.1.1/vd-footer.js'))

test('the footer the designs on trial share leads somewhere, and to each place once', () => {
    const at = footer.links.map(l => l[0])
    assert.equal(at.length, 16)
    assert.equal(new Set(at).size, at.length, 'two links go to the same place')
    const home = versions(read('website/index.html'))
    for (const href of at.filter(h => h.startsWith('/#'))) for (const design of TRIAL)
        assert.ok(idsOf(home[design]).has(href.slice(2)), `${design}: ${href} would scroll nowhere`)
    const built = generatedPages()
    for (const href of at.filter(h => /^\/[^#]/.test(h)))
        assert.ok(built.has(href) || existsSync(path.join(repo, 'website', href, 'index.html')), `${href} is not a page`)
})

test('every hash the nav names exists on the page it points at', () => {
    // The live nav — whichever version the pages actually load, not whichever
    // is newest on disk: a frozen older version left behind by a half-done
    // repoint is exactly the case worth catching.
    const home = read('website/index.html')
    const loaded = [...home.matchAll(/components\/(wa-site-nav\/v0\/v[\d.]+\/v[\d.]+)/g)].map(m => m[1])
    assert.equal(loaded.length >= 1, true, 'the home page loads a nav')
    const nav = read(`website/components/${loaded[0]}/wa-site-nav.js`)

    const hashes = [...nav.matchAll(/'\/#([a-z-]+)'/g)].map(m => m[1])
    assert.equal(hashes.length >= 1, true, 'the nav names at least one same-page anchor')
    for (const [design, html] of Object.entries(versions(home))) for (const id of hashes) {
        assert.equal(idsOf(html).has(id), true,
            `the nav links /#${id}, which the home page does not carry in ${design} — ` +
            'it would return 200 and scroll nowhere')
    }
})

/* The other half of the same failure. A menu entry that names a PAGE which is
   not on disk 404s on the live site — loudly, but only after a deploy, and only
   if somebody clicks it. This was worth adding the moment the Library menu
   stopped being home-page fragments and became five real addresses (v0.1.12):
   the fragments could not 404, and their replacements can.

   NOT EVERY PAGE ON THIS SITE IS A FILE IN THE REPOSITORY. /updates/, /videos/
   and /user-guide/ are RENDERED BY CI — from `content/`, and from screenshots
   the qa-to-docs journeys capture in that same run — and the unit tests run
   before the build step, so in a clean checkout they are simply not there yet.
   The first version of this test read the working tree and passed on the machine
   where those files happened to exist; CI, checking out fresh, called three
   perfectly good pages missing. The build's own page list is the second place a
   page can be declared, and it is exactly as authoritative: it is what produces
   the file and what writes the sitemap. A path in neither — a typo — still
   fails, which is the case worth catching. */
const generatedPages = () => {
    const build = read('scripts/build_content.py')
    const list = /pages = \[([\s\S]*?)\]\n/.exec(build)
    assert.ok(list, 'scripts/build_content.py no longer declares its page list where this test looks')
    return new Set([...list[1].matchAll(/\('(\/[a-z0-9/-]*\/?)'/g)].map(m => m[1]))
}

test('every page the nav names is a page that exists', () => {
    const home = read('website/index.html')
    const loaded = [...home.matchAll(/components\/(wa-site-nav\/v0\/v[\d.]+\/v[\d.]+)/g)].map(m => m[1])
    const nav = read(`website/components/${loaded[0]}/wa-site-nav.js`)

    const built = generatedPages()
    const hrefs = [...nav.matchAll(/'(\/[a-z0-9/-]*\/)'/g)].map(m => m[1])
    assert.equal(hrefs.length >= 5, true, 'the nav names several pages')
    const missing = hrefs.filter((href) => {
        if (built.has(href)) return false               // CI renders this one
        try { readFileSync(path.join(repo, 'website', href.slice(1), 'index.html')); return false }
        catch { return true }
    })
    assert.deepEqual(missing, [],
        'the nav links these, and they are neither in the repository nor built by CI — ' +
        'they 404 once deployed')
})

test('every hash a page points at another page also exists there', () => {
    const pages = []
    const walk = (dir) => {
        for (const e of readdirSync(path.join(repo, dir), { withFileTypes: true })) {
            const p = `${dir}/${e.name}`
            if (e.isDirectory()) {
                // Generated locale copies and the A/B candidates are not hand-
                // maintained surfaces; the originals they came from are checked.
                if (/\/(en-gb|en-us|pt-pt|pt-br|design|vendor)$/.test(p)) continue
                walk(p)
            } else if (e.name.endsWith('.html')) pages.push(p)
        }
    }
    walk('website')

    const cache = new Map()
    const shown = (page) => {               // the page's text in each design, or null
        if (!cache.has(page)) {
            try { cache.set(page, versions(read(page))) } catch { cache.set(page, null) }
        }
        return cache.get(page)
    }

    const problems = []
    for (const page of pages) for (const [design, html] of Object.entries(shown(page))) {
        for (const m of html.matchAll(/href="([^"#]*)#([a-zA-Z][\w-]*)"/g)) {
            const [, target, id] = m
            // Resolve the target relative to the page it was written on. An
            // empty target is this page; anything ending in / is that page's
            // index.html.
            let resolved
            if (!target) resolved = page
            else if (target.startsWith('http')) continue
            else {
                const base = path.posix.dirname(page)
                resolved = path.posix.normalize(path.posix.join(target.startsWith('/') ? 'website' : base,
                    target.startsWith('/') ? target.slice(1) : target))
                if (resolved.endsWith('/')) resolved += 'index.html'
                else if (!resolved.endsWith('.html')) resolved += '/index.html'
            }
            const there = shown(resolved)
            if (there === null) continue        // page not on disk here (generated at build)
            if (!idsOf(there[design]).has(id)) problems.push(`${design}: ${page} → ${target}#${id}`)
        }
    }
    assert.deepEqual(problems, [],
        'these links scroll nowhere — the anchor does not exist on the target page')
})
