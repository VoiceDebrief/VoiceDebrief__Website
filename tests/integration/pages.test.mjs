/* Integration — every page of the site, in every design, on a phone (issue 052).

   Two pages were wider than a phone's screen and nobody knew, because nothing
   opened them on one: their tables pushed the whole page sideways, and the words
   above were cut off with it. So every page is opened, in Signal and in the
   designs on trial, on a small screen, and three things are asked of it:

     - it fits, which is measured and not read from a style sheet;
     - it raises no error;
     - somebody on a keyboard can get past the header in one press.

   The pages are found, not listed: a page added tomorrow is tested tomorrow. The
   ones a build writes (updates, user guide, videos, versions of the app in other
   languages) are included whenever they are there, so SITE_DIR=<a full build>
   tests the site as it is published.

   Run: node tests/integration/pages.test.mjs */

import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SITE_DIR = process.env.SITE_DIR || path.join(repo, 'website')
const DESIGNS = ['signal', 'markedup', 'copies', 'reply']

let failures = 0
const check = (name, ok, extra = '') => {
    console.log(`${ok ? 'ok ' : 'FAIL'}  ${name}${ok || !extra ? '' : '  — ' + extra}`)
    if (!ok) failures++
}

/* Not pages of the site: the tests' own page, the designer's hand-off, which has
   to stay as it arrived, and the parts other pages load. */
const LEAVE = /^(tests|design|components|content|fonts|shared)\//
const pages = readdirSync(SITE_DIR, { recursive: true }).map(f => String(f).split(path.sep).join('/'))
    .filter(f => /(^|\/)(index|404)\.html$/.test(f) && !LEAVE.test(f)).map(f => '/' + f.replace(/index\.html$/, '')).sort()
check('the pages are found', pages.length >= 12, pages.join(' '))

const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml',
    md: 'text/markdown', png: 'image/png', woff2: 'font/woff2', txt: 'text/plain' }
const site = createServer((q, r) => {
    let f = path.join(SITE_DIR, decodeURIComponent(new URL(q.url, 'http://x').pathname))
    if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, 'index.html')
    if (!existsSync(f)) return r.writeHead(404).end()
    r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }).end(readFileSync(f))
})
await new Promise(r => site.listen(0, '127.0.0.1', r))
const origin = `http://127.0.0.1:${site.address().port}`

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] })
const work = pages.map(at => async () => {
    const wide = [], errors = [], stuck = []
    for (const design of DESIGNS) {
        const context = await browser.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' })
        try {
            const page = await context.newPage()
            page.on('pageerror', e => errors.push(`${design}: ${String(e).slice(0, 120)}`))
            // The page itself is what is being asked about, not what it borrows.
            await context.route(u => u.origin !== origin, r => r.abort())
            await page.addInitScript(d => localStorage.setItem('vd.theme', d), design)
            await page.goto(origin + at, { waitUntil: 'load' })
            await page.evaluate(() => document.fonts.ready)
            await page.waitForTimeout(150)
            const over = await page.evaluate(() => {
                const by = document.documentElement.scrollWidth - innerWidth
                if (by <= 0) return ''
                const widest = [...document.body.querySelectorAll('*')].map(e => [e.getBoundingClientRect().right, e])
                    .sort((a, b) => b[0] - a[0])[0][1]
                return `${by}px, by <${widest.localName} class="${widest.className}">`
            })
            if (over) wide.push(`${design}: ${over}`)
            if (await page.locator('wa-site-nav').count()) {
                const skip = page.locator('wa-site-nav .skip')
                if (await skip.count()) { await skip.focus(); await page.keyboard.press('Enter') }
                if (await page.evaluate(() => ['BODY', 'WA-SITE-NAV'].includes(document.activeElement.nodeName))) stuck.push(design)
            }
        } catch (e) { errors.push(`${design}: ${e.message.split('\n')[0]}`) }
        finally { await context.close().catch(() => {}) }
    }
    check(`${at} fits a phone in every design`, !wide.length, wide.join('; '))
    check(`${at} raises no error in any`, !errors.length, errors.slice(0, 3).join('; '))
    check(`${at} lets a keyboard past the header`, !stuck.length, stuck.join(', '))
})
await Promise.all(Array.from({ length: 5 }, async () => { for (let w; (w = work.shift());) await w() }))

await browser.close().catch(() => {})
site.close()
console.log(failures ? `\n${failures} check(s) FAILED` : '\nevery page healthy')
process.exit(failures ? 1 : 0)
