/* Unit tests — the content pipeline (issue 036).

   These run the real build script over the real content/ folder into a temp dir,
   so a broken post fails the test suite (and therefore the release) instead of
   shipping a broken page. Everything the Journalist writes lands here first. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, mkdtempSync, existsSync, writeFileSync, rmSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { versions as inEach, TRIAL } from './page-versions.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const script = path.join(repo, 'scripts', 'build_content.py')
const run = (...args) => execFileSync('python3', [script, ...args], { cwd: repo, encoding: 'utf8' })

const out = mkdtempSync(path.join(tmpdir(), 'wa-content-'))
run('--out', out)
const readOut = (p) => readFileSync(path.join(out, p), 'utf8')
const updates = JSON.parse(readOut('updates/updates.json'))
const versions = JSON.parse(readOut('versions/versions.json'))
const videos = JSON.parse(readOut('videos/videos.json'))
const indexHtml = readOut('updates/index.html')

test('every content file is valid (the gate CI runs)', () => {
    assert.match(run('--check'), /content ok/)
})

test('all posts build, newest first', () => {
    assert.ok(updates.posts.length >= 11, `only ${updates.posts.length} posts`)
    const dates = updates.posts.map(p => p.date)
    assert.deepEqual(dates, [...dates].sort().reverse(), 'posts must be newest first')
})

test('the rendered page carries one article per published post, with permalinks', () => {
    assert.equal((indexHtml.match(/<article id="/g) || []).length, updates.posts.length)
    for (const p of updates.posts) assert.ok(indexHtml.includes(`id="${p.slug}"`), `missing ${p.slug}`)
    assert.ok(!indexHtml.includes('<!--POSTS-->'), 'template marker left unreplaced')
})

/* `**A folded *What ran* record**` was printed with its asterisks showing. */
test('no formatting mark reaches the reader', () => {
    const said = indexHtml.replace(/<code>[\s\S]*?<\/code>|<(style|script)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '')
    assert.deepEqual(said.match(/\*\*.{0,40}|(?<![\w*])\*\w.{0,40}\w\*(?!\*)/g) || [], [])
    assert.match(indexHtml, /<strong>[^<]*<em>[^<]+<\/em>[^<]*<\/strong>/, 'bold that holds italics is both')
    for (const p of updates.posts) assert.doesNotMatch(p.summary || '', /\*\*/, `${p.slug}: the feed prints it too`)
})

/* The older updates are grouped by month (issue 052). The groups are open in the
   file: folding them is the page's own script, in the three designs on trial. */
test('the latest ten stand in front, and every older one is in its month, open', () => {
    const [front, ...months] = indexHtml.slice(indexHtml.indexOf('<article id="')).split('<details class="month" ')
    const count = (s) => (s.match(/<article id="/g) || []).length
    assert.equal(count(front), 10)
    assert.ok(months.length >= 1)
    const names = months.map((m) => {
        assert.ok(m.startsWith('open>'), 'a closed month hides its updates from Signal, and from a browser without JavaScript')
        const [, name, n] = /<summary>(?:Earlier in )?(\w+ \d{4}) <span>(\d+) updates?<\/span><\/summary>/.exec(m)
        assert.equal(count(m), +n, name)
        const dates = [...m.matchAll(/<div class="meta"><span>\d+ (\w+ \d{4})<\/span>/g)].map(d => d[1])
        assert.deepEqual([dates.length, new Set(dates)], [+n, new Set([name])])
        return name
    })
    assert.equal(new Set(names).size, names.length, 'a month is there twice')
    assert.equal(count(front) + months.reduce((sum, m) => sum + count(m), 0), updates.posts.length)
})

test('version links are derived against the PREVIOUS release, never a branch', () => {
    for (const p of updates.posts.filter(p => p.version)) {
        const diff = p.links.find(l => l.href.includes('/compare/') || l.href.includes('/releases/tag/'))
        assert.ok(diff, `${p.slug} has a version but no diff link`)
        assert.ok(!/\.\.\.(dev|qa|main)\b/.test(diff.href), `${p.slug} links a moving branch: ${diff.href}`)
    }
})

test('issue links resolve to a file that actually exists today', () => {
    for (const p of updates.posts) {
        for (const l of p.links.filter(l => l.href.includes('/issues/'))) {
            const rel = l.href.split('/blob/dev/')[1]
            assert.ok(existsSync(path.join(repo, rel)), `${p.slug} links a missing issue file: ${rel}`)
        }
    }
})

test('versions.json keeps the shape the Versions page fetches', () => {
    assert.ok(versions.versions.length >= 21)
    for (const v of versions.versions) {
        assert.match(v.v, /^v\d+\.\d+\.\d+$/)
        assert.match(v.date, /^\d{4}-\d{2}-\d{2}$/)
        assert.ok(v.title && Array.isArray(v.changes) && v.changes.length, `${v.v} has no changes`)
    }
    const vs = versions.versions.map(v => v.v)
    assert.equal(new Set(vs).size, vs.length, 'duplicate version entries')
})

test('a published video always has a real YouTube id; drafts are held back', () => {
    for (const v of videos.videos) {
        assert.match(v.youtube_id, /^[A-Za-z0-9_-]{11}$/, `${v.slug} is published without a usable id`)
        assert.ok(['demo', 'explainer', 'short'].includes(v.kind))
    }
})

test('the videos page never embeds a player before the visitor asks', () => {
    const html = readOut('videos/index.html')
    assert.ok(!/<iframe/i.test(html), 'an iframe is present in the served HTML — that loads YouTube unasked')
    assert.ok(html.includes('youtube-nocookie.com'), 'the click handler should use the no-cookie host')
})

/* The covers are ours. Asking YouTube for one tells YouTube who opened the page. */
test('the three designs show every film once, with a cover of ours and today\'s name', () => {
    const shown = inEach(readOut('videos/index.html'))
    for (const design of TRIAL) {
        const cards = shown[design].split('<article class="vid" ').slice(1)
        assert.deepEqual(cards.map(c => /^id="([^"]+)"/.exec(c)[1]).sort(), videos.videos.map(v => v.slug).sort(), design)
        for (const card of cards) {
            const cover = /<img src="(covers\/[\w-]+\.\w+)"/.exec(card)?.[1]
            assert.ok(cover && existsSync(path.join(repo, 'website/videos', cover)), `${design}: no cover of ours on ${card.slice(0, 40)}`)
            assert.doesNotMatch(/<h2>([^<]+)/.exec(card)[1], /WhatsApp|SGraph/, 'named after what the product was called then')
        }
    }
    assert.equal(videos.videos.filter(v => v.best).length, 1, 'one film is the one to start with')
    assert.ok(shown.markedup.split('<article class="vid" ')[1].startsWith(`id="${videos.videos.find(v => v.best).slug}"`))
    assert.ok(!/ytimg|youtube\.com\/embed/.test(Object.values(shown).join('')))
    // Signal's page has every film as well, at the same addresses.
    for (const v of videos.videos) assert.ok(shown.signal.includes(`id="${v.slug}"`), v.slug)
})

test('the RSS feed is well formed and matches the posts', () => {
    const feed = readOut('updates/feed.xml')
    assert.ok(feed.startsWith('<?xml'))
    assert.equal((feed.match(/<item>/g) || []).length, Math.min(20, updates.posts.length))
})

test('bad content fails the build rather than shipping', () => {
    // The validator is the safety net for an unattended 5am agent: prove it bites.
    const dir = path.join(repo, 'content', 'updates', '2099', '01', '01')
    mkdirSync(dir, { recursive: true })
    writeFileSync(path.join(dir, 'v9.9.9__update__broken.md'), '---\ntitle: No date here\n---\n\nbody\n')
    try {
        assert.throws(() => run('--check'), /date is required|Content problems/)
    } finally {
        rmSync(path.join(repo, 'content', 'updates', '2099'), { recursive: true, force: true })
    }
    assert.match(run('--check'), /content ok/, 'the suite must leave content valid')
})

/* The record kept drifting behind the releases, silently and three times over
   (12 Aug): CHANGELOG had no heading for v0.1.23, v0.1.24 or v0.1.25 — so work
   that had shipped still read as "Unreleased" — and /versions/ listed nothing
   for v0.1.25 while production was serving exactly that. Both are one-line
   habits the discipline already asks for ("rename Unreleased once CI tags",
   "every version tag gets an entry"), and habits are what gates are for.

   Deliberately file-only: CI checks out shallow, so `git tag` is empty there
   and a tag-based check would pass by knowing nothing. The `version` file is
   CI-owned and names the release that actually shipped, which is the same fact
   from a source the test can see. */
test('the release named by the version file is published on /versions/', () => {
    const version = readFileSync(path.join(repo, 'version'), 'utf8').trim()
    assert.ok(versions.versions.some(v => v.v === version),
        `${version} is tagged and deployed but /versions/ does not list it — `
        + `write content/versions/${version}.md`)
})

test('every published version has its CHANGELOG entry', () => {
    const changelog = readFileSync(path.join(repo, 'CHANGELOG.md'), 'utf8')
    // v0.1.0 has no predecessor, so its heading carries no compare link.
    const missing = versions.versions.map(v => v.v)
        .filter(v => !changelog.includes(`## [${v}](`) && !changelog.includes(`## ${v} —`))
    assert.deepEqual(missing, [],
        `released, but still described under "Unreleased": ${missing.join(', ')}`)
})
