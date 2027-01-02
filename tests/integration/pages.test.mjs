/* Integration — every page of the site, in every design, on a phone (issue 052).

   Two pages were wider than a phone's screen and nobody knew, because nothing
   opened them on one: their tables pushed the whole page sideways, and the words
   above were cut off with it. So every page is opened, in Signal and in the
   designs on trial, on a small screen, and these things are asked of it:

     - it fits, which is measured and not read from a style sheet;
     - it raises no error;
     - somebody on a keyboard can get past the header in one press;
     - its words can be read against what they lie on, there and on a laptop. The
       designs on trial are held to the usual 4.5 to 1. Signal is only asked that
       nothing is invisible, because its green has always been paler than that;
     - in the designs on trial, nothing jumps while it loads. A line that breaks one
       word later when the font arrives moves the rest by a line, and that is let be.
       A header or a picture that nobody kept room for moves it by much more;
     - nothing is in its place by a rule that only Chrome follows. This runs in
       Chrome alone, and a headline that stood in the middle here once stood on the
       left in Safari and Firefox.

   The pages are found, not listed: a page added tomorrow is tested tomorrow. The
   ones a build writes (updates, user guide, videos, versions of the app in other
   languages) are included whenever they are there, so SITE_DIR=<a full build>
   tests the site as it is published.

   Run: node tests/integration/pages.test.mjs
   One page: node tests/integration/pages.test.mjs /library/ */

import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { TRIAL } from '../unit/page-versions.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SITE_DIR = process.env.SITE_DIR || path.join(repo, 'website')
const DESIGNS = ['signal', ...TRIAL]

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
const only = process.argv[2]

const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml',
    md: 'text/markdown', png: 'image/png', woff2: 'font/woff2', txt: 'text/plain' }
/* Scripts and fonts arrive a little after the page, as they do from far away. When
   everything comes at once a page has no time to jump, and no jump is seen. The one
   script the page waits for is not held back: that would hold back the page. */
const LATE = /(?<!vd-theme)\.(js|woff2)$/
const site = createServer((q, r) => {
    let f = path.join(SITE_DIR, decodeURIComponent(new URL(q.url, 'http://x').pathname))
    if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, 'index.html')
    if (!existsSync(f)) return r.writeHead(404).end()
    setTimeout(() => r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }).end(readFileSync(f)), LATE.test(f) ? 120 : 0)
})
await new Promise(r => site.listen(0, '127.0.0.1', r))
const origin = `http://127.0.0.1:${site.address().port}`

/* Runs in the page: every piece of text that can be seen, against what it lies on.
   Returns the ones that are too faint. What lies on a picture, or on a layer
   painted by a ::before, is left out: there is no asking what is behind it. A drawing
   that fills its component (a mouth with words in it, a cassette's label) can be asked:
   each of its shapes knows its colour, and whether a point is in it. */
const reading = (least) => {
    const dot = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })
    const known = {}
    const rgba = (c) => known[c] ??= (() => {              // any way of writing a colour, as four numbers
        dot.clearRect(0, 0, 1, 1); dot.fillStyle = c; dot.fillRect(0, 0, 1, 1)
        const d = [...dot.getImageData(0, 0, 1, 1).data]
        return [...d.slice(0, 3), d[3] / 255]
    })()
    const over = ([r, g, b, a], under) => [r, g, b].map((v, i) => v * a + under[i] * (1 - a))
    const light = (c) => c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)
        .reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], .05)
    const up = (n) => n.assignedSlot || n.parentElement || n.getRootNode().host
    const all = (root) => [...root.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e])
    // Painted by a ::before or ::after of its own: there is no asking how much of it.
    const seen = new Map()
    const layered = (n) => { if (!seen.has(n)) seen.set(n, ['::before', '::after'].some(p => {
        const s = getComputedStyle(n, p); return s.content !== 'none' && s.display !== 'inline' && rgba(s.backgroundColor)[3] > 0 }))
        return seen.get(n) }
    // The colours of a component's drawing under five points of some text. `null` where it draws nothing there.
    const drawn = (n, box) => {
        const svg = [...n.shadowRoot?.querySelectorAll('svg') || []].map(s => [s, s.getBoundingClientRect()])
            .find(([, b]) => b.left <= box.left + 1 && b.right >= box.right - 1 && b.top <= box.top + 1 && b.bottom >= box.bottom - 1)?.[0]
        if (!svg) return []
        const shapes = [...svg.querySelectorAll('path,rect,circle,ellipse,polygon')].filter(s => !s.closest('clipPath'))
            .map(s => [s, rgba(getComputedStyle(s).fill), s.getScreenCTM().inverse()]).filter(([, c]) => c[3] === 1)
        return [[.08, .5], [.5, .5], [.92, .5], [.5, .3], [.5, .72]].map(([x, y]) => {
            const at = new DOMPoint(box.left + x * box.width, box.top + y * box.height)
            return shapes.findLast(([s, , back]) => s.isPointInFill(at.matrixTransform(back)))?.[1].slice(0, 3) ?? null
        })
    }
    const faint = []
    for (const e of all(document.body)) {
        const text = [...e.childNodes].find(n => n.nodeType === 3 && /\w/.test(n.data))
        if (!text || e.closest('svg,script,style,[disabled]')) continue
        // Words handed to a component lie where it puts them, in the colour it gives them.
        const home = text.assignedSlot || e, css = getComputedStyle(home), words = document.createRange()
        words.selectNodeContents(text)
        const box = (home === e ? e : words).getBoundingClientRect()
        if (box.width < 3 || box.height < 3 || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
        const under = []
        let n = home, last = null, shapes = []
        for (; n; n = up(n)) {
            if (!shapes.length) shapes = drawn(n, box)
            if (shapes.length && !shapes.includes(null)) break
            const s = getComputedStyle(n)
            if (s.backgroundImage !== 'none' || layered(n)) break
            const c = rgba(s.backgroundColor)
            if (c[3] === 1) { last = c.slice(0, 3); break }
            if (c[3]) under.push(c)
        }
        if (n && !last && !shapes.length) continue
        last ??= [255, 255, 255]
        const contrast = (on) => { const [a, b] = [light(over(rgba(css.color), on)), light(on)]; return Math.max(a, b) / Math.min(a, b) }
        const plain = under.reduceRight((b, c) => over(c, b), last)
        const ratio = Math.min(...(shapes.length ? shapes : [null]).map(c => contrast(c ?? plain))), px = parseFloat(css.fontSize)
        if (ratio < (least || (px >= 24 || (px >= 18.6 && +css.fontWeight >= 700) ? 3 : 4.5)))
            faint.push(`${ratio.toFixed(1)}:1 <${e.localName} class="${typeof e.className === 'string' ? e.className : ''}"> ${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 50)}`)
    }
    return faint
}

/* Runs in the page: what would stand somewhere else in Safari and Firefox. Only Chrome
   follows justify-self where there is no grid, so whatever moves when that is taken
   away is in its place in Chrome alone. */
const chromeOnly = () => {
    const all = (root) => [...root.querySelectorAll('*')].flatMap(e => e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e])
    return all(document.body).filter(e => {
        const css = getComputedStyle(e), up = e.assignedSlot || e.parentElement || e.getRootNode().host
        if (/auto|normal/.test(css.justifySelf) || css.position === 'absolute' || getComputedStyle(up).display.includes('grid')) return false
        const was = e.getBoundingClientRect(), own = e.style.justifySelf
        e.style.justifySelf = 'auto'
        const is = e.getBoundingClientRect()
        e.style.justifySelf = own
        return Math.abs(was.left - is.left) > 1 || Math.abs(was.right - is.right) > 1
    }).map(e => `<${e.localName} class="${typeof e.className === 'string' ? e.className : ''}"> ${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}`)
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] })
const work = pages.filter(at => !only || at === only).map(at => async () => {
    const wide = [], errors = [], stuck = [], faint = [], jumps = [], alone = []
    for (const design of DESIGNS) {
        const context = await browser.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' })
        try {
            const page = await context.newPage()
            page.on('pageerror', e => errors.push(`${design}: ${String(e).slice(0, 120)}`))
            // The page itself is what is being asked about, not what it borrows.
            await context.route(u => u.origin !== origin, r => r.abort())
            await page.addInitScript(d => {
                localStorage.setItem('vd.theme', d)
                window.__moved = 0
                new PerformanceObserver(l => { for (const e of l.getEntries()) for (const { previousRect: a, currentRect: b } of e.sources)
                    if (!e.hadRecentInput && a.height && b.height) window.__moved = Math.max(window.__moved, Math.abs(a.y - b.y)) })
                    .observe({ type: 'layout-shift', buffered: true })
            }, design)
            await page.goto(origin + at, { waitUntil: 'load' })
            await page.evaluate(() => document.fonts.ready)
            await page.waitForTimeout(200)
            const over = await page.evaluate(() => {
                const by = document.documentElement.scrollWidth - innerWidth
                if (by <= 0) return ''
                const widest = [...document.body.querySelectorAll('*')].map(e => [e.getBoundingClientRect().right, e])
                    .sort((a, b) => b[0] - a[0])[0][1]
                return `${by}px, by <${widest.localName} class="${widest.className}">`
            })
            if (over) wide.push(`${design}: ${over}`)
            const moved = await page.evaluate(() => window.__moved)
            if (design !== 'signal' && moved > 74) jumps.push(`${design}: by ${Math.round(moved)}px of 740`)
            const least = design === 'signal' ? 1.5 : 0
            faint.push(...(await page.evaluate(reading, least)).map(f => `${design}, phone: ${f}`))
            alone.push(...(await page.evaluate(chromeOnly)).map(f => `${design}, phone: ${f}`))
            if (await page.locator('wa-site-nav').count()) {
                const skip = page.locator('wa-site-nav .skip')
                if (await skip.count()) { await skip.focus(); await page.keyboard.press('Enter') }
                if (await page.evaluate(() => ['BODY', 'WA-SITE-NAV'].includes(document.activeElement.nodeName))) stuck.push(design)
            }
            await page.setViewportSize({ width: 1280, height: 800 })
            await page.waitForTimeout(50)
            faint.push(...(await page.evaluate(reading, least)).map(f => `${design}, laptop: ${f}`))
            alone.push(...(await page.evaluate(chromeOnly)).map(f => `${design}, laptop: ${f}`))
        } catch (e) { errors.push(`${design}: ${e.message.split('\n')[0]}`) }
        finally { await context.close().catch(() => {}) }
    }
    check(`${at} fits a phone in every design`, !wide.length, wide.join('; '))
    check(`${at} raises no error in any`, !errors.length, errors.slice(0, 3).join('; '))
    check(`${at} lets a keyboard past the header`, !stuck.length, stuck.join(', '))
    check(`${at} can be read`, !faint.length, faint.slice(0, 4).join('; '))
    check(`${at} does not jump while it loads`, !jumps.length, jumps.join(', '))
    check(`${at} stands the same in Safari and Firefox, as far as Chrome can tell`, !alone.length, alone.slice(0, 4).join('; '))
})
await Promise.all(Array.from({ length: 5 }, async () => { for (let w; (w = work.shift());) await w() }))

/* The tool opens the key guide in a tab of its own, because the recording lives
   in the page that holds it. The guide's way back closes that tab. Reached any
   other way, it goes to the tool. */
{
    const context = await browser.newContext()
    await context.route(u => u.origin !== origin, r => r.abort())
    await context.addInitScript(() => localStorage.setItem('vd.theme', 'markedup'))
    const tool = await context.newPage()
    await tool.goto(origin + '/')
    const [guide] = await Promise.all([context.waitForEvent('page'), tool.evaluate(() =>
        document.body.appendChild(Object.assign(document.createElement('a'), { href: '/openrouter-key/', target: '_blank', rel: 'noopener' })).click())])
    await guide.waitForLoadState()
    await Promise.all([guide.waitForEvent('close', { timeout: 3000 }).catch(() => {}), 
        // The tab can be gone before the click has reported back, which is the point of it.
        guide.locator('[data-back]').click().catch(e => { if (!guide.isClosed()) throw e })])
    check('the key guide\'s way back closes the tab the tool opened, and the tool is still there', guide.isClosed() && new URL(tool.url()).pathname === '/')
    const alone = await context.newPage()
    await alone.goto(origin + '/openrouter-key/')
    await alone.locator('[data-back]').click()
    await alone.waitForURL(origin + '/#add', { timeout: 3000 }).catch(() => {})
    check('and opened any other way, it leads to the tool', alone.url() === origin + '/#add', alone.url())
    await context.close()
}

await browser.close().catch(() => {})
site.close()
console.log(failures ? `\n${failures} check(s) FAILED` : '\nevery page healthy')
process.exit(failures ? 1 : 0)
