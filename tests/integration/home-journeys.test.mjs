/* Integration — the home page's tool, from arrival to a saved file (issue 052).

   home-workflow.test.mjs proves the panel and its promises. This walks the whole
   way a person walks, in the three designs on trial and in Signal, and it spends
   most of its time on the days when something goes wrong: a key that is refused,
   a drawing that never comes, a change of mind half way. Every one of these was a
   real fault of the live page, and each cost somebody money or their recording:

     - a refused key left one button, which sent the same key again;
     - Stop reached the transcription alone, so the infographic was drawn, and
       paid for, after the run had been stopped;
     - a second recording was written up from both recordings;
     - what a run cost was said without its dearest step;
     - "the last result is already there" was said of a page that opened empty.

   The three designs also have buttons for the tool further down the page. What
   those do is walked here too.

   Nothing here reaches OpenRouter: scripted-openrouter.mjs answers, and the list
   it keeps is how a test can say that something was NOT sent.

   Run: node tests/integration/home-journeys.test.mjs
   Or part of it: node tests/integration/home-journeys.test.mjs "copies: stopped" */

import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { scriptedOpenRouter } from './scripted-openrouter.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SITE_DIR = process.env.SITE_DIR || path.join(repo, 'website')
const TOOLS_ORIGIN = process.env.TOOLS_ORIGIN || 'https://dev.tools.sgraph.ai'
const MIRROR_DIR = process.env.MIRROR_DIR || ''
const CHAT = 'cdn.jsdelivr.net'
const [NOTE, OTHER] = [1, 2].map(n => readFileSync(path.join(repo, `tests/fixtures/whatsapp-voice-note-${n}.opus`)))
const KEY = 'sk-or-v1-' + 'a'.repeat(40), REFUSED = 'sk-or-v1-' + 'b'.repeat(40)
const TRIAL = ['markedup', 'copies', 'reply']

let failures = 0
const check = (name, ok, extra = '') => {
    console.log(`${ok ? 'ok ' : 'FAIL'}  ${name}${ok || !extra ? '' : '  — ' + String(extra).replace(/\s+/g, ' ').slice(0, 260)}`)
    if (!ok) failures++
}

const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml',
    md: 'text/markdown', png: 'image/png', ico: 'image/x-icon', woff2: 'font/woff2', opus: 'audio/ogg', txt: 'text/plain' }
const site = createServer((q, r) => {
    let f = path.join(SITE_DIR, decodeURIComponent(new URL(q.url, 'http://x').pathname))
    if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, 'index.html')
    if (!existsSync(f)) return r.writeHead(404).end()
    r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }).end(readFileSync(f))
})
await new Promise(r => site.listen(0, '127.0.0.1', r))
const HOME = `http://127.0.0.1:${site.address().port}/`

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox', ...(MIRROR_DIR ? ['--no-proxy-server'] : [])] })

/* ── a visitor ─────────────────────────────────────────────────────────── */

const W = 'vd-workflow'
async function visit (design, { say, key = '', phone = false, at = '', engine = true } = {}) {
    const context = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 900 },
        reducedMotion: 'reduce', acceptDownloads: true })
    const page = await context.newPage()
    page.setDefaultTimeout(20000)
    page.errs = []; page.chat = []
    page.on('pageerror', e => page.errs.push(String(e).slice(0, 180)))
    page.on('request', r => { if (new URL(r.url()).hostname === CHAT) page.chat.push(r.url()) })
    await context.route(`https://${CHAT}/**`, r => r.abort())
    if (!engine) await context.route(TOOLS_ORIGIN + '/**', r => r.abort())
    else if (MIRROR_DIR) await context.route(TOOLS_ORIGIN + '/**', r => {
        const f = path.join(MIRROR_DIR, new URL(r.request().url()).pathname)
        return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: TYPES[path.extname(f).slice(1)] || 'text/plain',
            headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 404, body: '' })
    })
    // Once: a reload must find what the visit left behind, not what it began with.
    await page.addInitScript(([d, k]) => {
        if (sessionStorage.getItem('vd-test')) return
        sessionStorage.setItem('vd-test', '1')
        localStorage.setItem('vd.theme', d)
        if (k) localStorage.setItem('sg-openrouter-mgmt-key', k)
    }, [design, key])
    page.log = await scriptedOpenRouter(page, say)
    await page.goto(HOME + at, { waitUntil: 'load' })
    if (engine) await page.waitForFunction(() => !!window.__tool, null, { timeout: 45000 })
    return page
}
const button = (p, name) => p.locator(W).getByRole('button', { name })
const tab = (p, name) => p.locator(W).getByRole('tab', { name })
const keyField = (p) => p.locator(`${W} [data-el=key]`)
const until = (p, state) => p.waitForFunction(s => document.querySelector('vd-workflow').state === s, state)
/** Wait for words to be on the panel; what it says instead is the failure. */
const says = async (p, what, ms = 8000) => {
    const words = () => p.locator(W).evaluate(e => e.shadowRoot.querySelector('.panel').innerText.replace(/\s+/g, ' '))
    for (const t = Date.now() + ms; Date.now() < t; await p.waitForTimeout(40)) if (what.test(await words())) return ''
    return `no ${what} in: ${await words()}`
}
const add = (p, name = 'Thursday call.opus', body = NOTE, type = 'audio/ogg') =>
    p.locator(`${W} [data-el=file]`).setInputFiles({ name, mimeType: type, buffer: body })
const load = async (p, { picture = false, file = ['Thursday call.opus', NOTE] } = {}) => {
    await add(p, ...file); await until(p, 'ready')
    await p.locator(`${W} [data-opt=infographic]`).setChecked(picture)
}
const sent = (p, step) => p.log.filter(x => x.step === step)

/* ── the journeys ──────────────────────────────────────────────────────── */

const journeys = []
const journey = (designs, name, fn, options = {}) => { for (const d of designs) journeys.push({ d, name, fn, options }) }

journey(TRIAL, 'a refused key, corrected; then everything is kept', async (p, ok) => {
    ok('what is not a recording is refused where it was added',
        await add(p, 'notes.txt', Buffer.from('just some words'), 'text/plain').then(() => says(p, /isn’t a recording/)))
    await load(p)
    ok('the price is without the infographic', await says(p, /most this run can cost is 8\.7p/))
    await p.locator(`${W} [data-opt=infographic]`).check()
    ok('and goes up when somebody ticks it', await says(p, /most this run can cost is 24p/))
    await p.locator(`${W} [data-opt=infographic]`).uncheck()
    ok('no key is asked for before Run', await keyField(p).count() === 0)

    await button(p, 'Run').click(); await until(p, 'key')
    await button(p, 'Save key and run').click()
    ok('an empty key is answered', await says(p, /Paste your key first/))
    await keyField(p).fill('sk-or-short'); await button(p, 'Save key and run').click()
    ok('half a key is answered', await says(p, /isn’t a whole OpenRouter key/))
    await keyField(p).fill(REFUSED); await button(p, 'Save key and run').click()
    ok('a refused key says so', await says(p, /refused that key/))
    ok('and is still there to be corrected', await keyField(p).inputValue() === REFUSED)
    ok('no audio went with it', sent(p, 'transcribe').length === 0)
    ok('and it was not saved', !(await p.evaluate(() => localStorage.getItem('sg-openrouter-mgmt-key'))))
    await keyField(p).fill(KEY); await p.keyboard.press('Enter'); await until(p, 'results')

    ok('what it cost is said', await says(p, /This run cost 0\.6p/))
    ok('one tab for each thing that exists', (await p.locator(`${W} [role=tab]`).allTextContents()).join() === 'Debrief,Transcript')
    await tab(p, 'Debrief').press('ArrowRight')
    ok('the arrow keys move between them', await tab(p, 'Transcript').getAttribute('aria-selected') === 'true')
    await tab(p, 'Transcript').press('Home')

    const save = async (name) => {
        const [file] = await Promise.all([p.waitForEvent('download'), button(p, name).click()])
        return [file.suggestedFilename(), readFileSync(await file.path())]
    }
    const [name, text] = await save('Save debrief')
    ok('the debrief is saved under the recording’s name', name === 'Thursday call - debrief.txt', name)
    ok('in plain words, without the marks', /Contract: 60 days, not 30/.test(text) && !/\*\*|##/.test(text), text)
    await button(p, /^Draw an infographic, up to/).click()
    ok('an infographic can still be asked for, and its price is added', await says(p, /This run cost 6\.2p/))
    const [all, zip] = await save('Save all files')
    ok('everything is one file', all === 'Thursday call - VoiceDebrief.zip' &&
        ['debrief.txt', 'transcript.txt', 'infographic.png'].every(f => zip.includes(`Thursday call - ${f}`)), all)

    await button(p, 'Open this result in the workbench').click()
    await p.waitForURL('**/app/')
    ok('the workbench opens with this result in it', await p.waitForFunction(() =>
        window.__tool && !document.querySelector('#results-section').hidden &&
        /60 days/.test(document.querySelector('#summary-card').shadowRoot?.textContent || document.querySelector('#summary-card').textContent)
    ).then(() => true, () => false))
}, { say: { key: k => (k === REFUSED ? 401 : 200) } })

journey(['signal'], 'the repairs, in today’s design', async (p, ok) => {
    await load(p)
    await button(p, /^Run one pass/).click(); await until(p, 'error')
    ok('a refused key says so', await says(p, /That key was refused/))
    await button(p, 'Try again').click()
    ok('and trying again asks for the key, not for the same refusal', await keyField(p).waitFor().then(() => true, () => false))
    await keyField(p).fill(KEY); await button(p, 'Save and run').click(); await until(p, 'results')
    ok('what it cost is said', await says(p, /Cost of this pass: £0\.0/))
    await p.locator(W).getByRole('link', { name: /workbench/i }).first().click()
    await p.waitForURL('**/app/')
    ok('the workbench has the result it is said to have', await p.waitForFunction(() =>
        window.__tool && !document.querySelector('#results-section').hidden).then(() => true, () => false))
}, { key: REFUSED, say: { key: k => (k === REFUSED ? 401 : 200) } })

journey(['signal', ...TRIAL], 'stopped while the debrief was being written', async (p, ok) => {
    await load(p, { picture: true })
    await button(p, /^Run/).click()
    await p.waitForFunction(() => document.querySelector('vd-workflow').state === 'running' &&
        [...document.querySelector('vd-workflow').shadowRoot.querySelectorAll('.steps li')].some(li => li.dataset.status === 'running' && /debrief/.test(li.textContent)))
    await button(p, 'Stop').click()
    ok('it says that it stopped', await says(p, /Stopped/))
    await p.waitForTimeout(1600)
    ok('nothing more was sent, so no infographic was paid for', sent(p, 'picture').length === 0, p.log.map(x => x.step))
    await button(p, 'Run it again').click(); await until(p, 'results')
    ok('and it can be run again', sent(p, 'picture').length === 1, p.log.map(x => x.step))
}, { key: KEY, say: { wait: { summary: 1000 } } })

journey(['signal', 'markedup'], 'two recordings in one visit', async (p, ok) => {
    await load(p); await button(p, /^Run/).click(); await until(p, 'results')
    await button(p, 'Start another').click(); await until(p, 'empty')
    // A different one: the same file twice is one recording to the engine.
    await load(p, { file: ['Friday.opus', OTHER] }); await button(p, /^Run/).click(); await until(p, 'results')
    const second = sent(p, 'summary')[1]?.text || ''
    ok('the second debrief is written from the second recording', /about a boat/.test(second))
    ok('and from nothing else', !/about a salary/.test(second), second)
}, { key: KEY, say: { transcript: n => (n === 1 ? 'The first one, about a salary.' : 'The second one, about a boat.') } })

journey(TRIAL, 'a drawing that never comes', async (p, ok, say) => {
    await load(p, { picture: true }); await button(p, 'Run').click(); await until(p, 'results')
    await tab(p, 'Infographic').click()
    ok('it says so, instead of drawing for ever', await says(p, /could not be drawn/))
    say.picture = 'image'
    await button(p, /^Try again, up to/).click()
    ok('and a second go works', await p.locator('#infographic-mount img').waitFor().then(() => true, () => false))
}, { key: KEY, say: { picture: '404' } })

/* The page has buttons for the tool in four other places. Each has to do what it
   says, and none may cost somebody the result they have. */
journey(TRIAL, 'from the rest of the page into the tool', async (p, ok) => {
    const inTool = () => p.evaluate(() => {
        const tool = document.querySelector('vd-workflow'), { top } = tool.getBoundingClientRect()
        return document.activeElement === tool && Math.abs(top) < 80 ? '' : `focus on ${document.activeElement.tagName}, tool at ${Math.round(top)}px`
    })
    await p.locator('.gets-foot').getByRole('link', { name: 'Watch the sample' }).click()
    await until(p, 'results')
    ok('the sample runs from under the example', await says(p, /sample debrief is ready/))
    ok('and the reader and the keyboard are taken to it', await inTool())
    for (const place of ['#how', '#sources', 'footer']) {
        const [asked] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null),
            p.locator(place).getByRole('link', { name: 'Add a recording' }).click()])
        ok(`“Add a recording” in ${place} asks for one`, !!asked)
        if (place !== 'footer') continue
        await asked.setFiles({ name: 'Thursday call.opus', mimeType: 'audio/ogg', buffer: NOTE })
        await until(p, 'ready')
    }
    await p.locator(`${W} [data-opt=infographic]`).setChecked(false)
    await button(p, 'Run').click(); await until(p, 'results')
    await p.locator('.gets-foot').getByRole('link', { name: 'Watch the sample' }).click()
    ok('the sample does not take the place of a real result', await says(p, /Your last result is still here/))
    ok('which is still on screen', await says(p, /60 days, not 30/))
    ok('and nothing was sent twice', sent(p, 'transcribe').length === 1)

    await p.locator('#workbench').getByRole('link', { name: 'Open the workbench' }).click()
    await p.waitForURL('**/app/')
    ok('the workbench opens with that result', await p.waitForFunction(() =>
        window.__tool && !document.querySelector('#results-section').hidden).then(() => true, () => false))
}, { key: KEY })

/* Signal's page says the last result is already there. So does this one's. */
journey(['signal', ...TRIAL], 'to the workbench through the menu', async (p, ok) => {
    await load(p); await button(p, /^Run/).click(); await until(p, 'results')
    await p.locator('wa-site-nav a[href="/app/"]:visible').first().click()       // Signal gives it another name
    await p.waitForURL('**/app/')
    ok('it opens with the result', await p.waitForFunction(() =>
        window.__tool && !document.querySelector('#results-section').hidden).then(() => true, () => false))
}, { key: KEY })

journey(TRIAL, 'the support chat, and a phone’s menu', async (p, ok) => {
    ok('nothing of the chat is fetched until somebody wants it', p.chat.length === 0, p.chat)
    await p.locator('wa-site-nav .burger').click()
    await p.keyboard.press('Escape')
    ok('Escape puts the menu away', !(await p.locator('wa-site-nav').evaluate(e => e.classList.contains('open'))))
    ok('and the focus is on the button that opens it', await p.locator('wa-site-nav').evaluate(e =>
        !!e.shadowRoot.activeElement?.matches('.burger')))
    await p.locator('footer').getByRole('link', { name: 'Support chat' }).click()
    await p.waitForFunction(() => document.querySelector('.vd-chat-note[role=alert]')).catch(() => {})
    ok('then it is', p.chat.length > 0)
    ok('and if it cannot be, that is said', /didn’t load/.test(await p.locator('.vd-chat-note').innerText().catch(() => '')))
}, { phone: true })

/* ── found by the review before the trial went live ────────────────────── */

/* Between Run and the first request there is a moment, and on a slow connection a
   long one. Stop has to work there too. */
journey(['signal', ...TRIAL], 'stopped before anything had been sent', async (p, ok) => {
    await load(p)
    await p.route('**/app/workflows/standard.json', async r => { await new Promise(go => setTimeout(go, 700)); await r.continue().catch(() => {}) })
    await button(p, /^Run/).click()
    await button(p, 'Stop').click()
    ok('it says that it stopped', await says(p, /Stopped/))
    await p.waitForTimeout(1500)
    ok('and the recording was never sent', sent(p, 'transcribe').length === 0, p.log.map(x => x.step))
    ok('and nothing takes the place of that', await says(p, /Stopped/, 100))
}, { key: KEY })

journey(['signal', 'markedup'], 'the sample, carried to the workbench before it ends', async (p, ok) => {
    await p.locator(`${W} [data-act=demo]`).click()
    await tab(p, 'Transcript').waitFor()
    await p.locator('wa-site-nav a[href="/app/"]:visible').first().click()
    await p.waitForURL('**/app/')
    ok('it is still stamped as the sample', await p.locator('.demo-banner').waitFor({ timeout: 15000 }).then(() => true, () => false))
}, { key: KEY })

journey(['signal', ...TRIAL], 'the engine never came', async (p, ok) => {
    const sorry = /did(n’t| not) (load|answer)/
    ok('it says so', await says(p, sorry))
    await button(p, 'Start another').click({ timeout: 2000 }).catch(() => p.locator(W).evaluate(e => e.reset()))   // Signal has no such button here
    await until(p, 'empty')
    await p.locator(`${W} [data-act=demo]`).click()
    ok('and again when somebody presses something, instead of running for ever', await says(p, sorry))
    await p.locator(W).evaluate(e => e.reset())
    await load(p); await button(p, /^Run/).click()
    ok('and when they have a recording of their own', await says(p, sorry))
}, { engine: false })

journey(TRIAL, 'a drawing left behind', async (p, ok, say) => {
    await load(p, { picture: true }); await button(p, 'Run').click()
    await p.locator(`${W} .steps li[data-status=running]`).filter({ hasText: 'infographic' }).waitFor()
    await p.waitForTimeout(150)
    await button(p, 'Stop').click(); await until(p, 'error')
    say.wait = { picture: 100, transcribe: 900 }
    await button(p, 'Run it again').click(); await until(p, 'running')
    await p.waitForTimeout(500)
    const picture = await p.locator(`${W} [data-r=drawing]`).textContent()
    ok('the next run’s has not failed because of it', !/could not|couldn/.test(picture), picture)
    await add(p, 'Friday.opus', OTHER)
    ok('a second recording is told to wait', await says(p, /already being worked on/))
    await until(p, 'results')
    ok('and not once the first is done', !(await says(p, /already being worked on/, 60) === ''))
    ok('and the picture is there', await p.locator('#infographic-mount img').count() === 1)
}, { key: KEY, say: { wait: { picture: 2500 } } })

/* The workbench keeps everything on one page, so what the last run left has to go
   before the next one starts. */
journey(['signal', 'copies'], 'one run after another in the workbench', async (p, ok, say) => {
    const take = async (name, body, picture) => {
        await p.locator('wa-drop-zone input[type=file]').setInputFiles({ name, mimeType: 'audio/ogg', buffer: body })
        await p.locator('#want-infographic').setChecked(picture)
        await p.locator('#go').click()
    }
    const done = () => p.waitForFunction(() => document.querySelector('#work-section').hidden && !document.querySelector('#summary-card').hidden)
    await take('Thursday call.opus', NOTE, true); await done()
    ok('the first has its picture', await p.locator('#infographic-mount img').count() === 1)
    say.wait = { picture: 6000, transcribe: 900 }
    await p.locator('#redraw-infographic').click()                 // and is being drawn again when it is left
    await take('Friday.opus', OTHER, false)
    const left = await p.evaluate(() => ['#transcript-card', '#summary-card', '#facts-card', '#infographic-card', '#model-caveat']
        .filter(s => !document.querySelector(s).hidden))
    ok('nothing of it is on the page of the second', !left.length, left.join())
    await done()
    ok('nor its picture at the end', await p.locator('#infographic-mount img').count() === 0)
    ok('nor a counter for a drawing nobody is waiting for', !/drawing with/.test(await p.locator('#infographic-note').innerText()))
    ok('and another can be asked for', await p.locator('#redraw-infographic').isEnabled())

    await take('Thursday call.opus', NOTE, false)
    await p.waitForFunction(() => document.querySelector('#work-section').hidden === false)
    await p.locator('#try-demo').evaluate(b => b.click())
    await p.waitForTimeout(1300)
    ok('the demo is not covered by the run it replaced', await p.locator('#error-section').isHidden())
    ok('and is stamped', await p.locator('.demo-banner').isVisible())
}, { key: KEY, at: 'app/' })

/* A few at a time. All of them at once starves the slower ones, and a test that
   fails because the machine was busy teaches people to ignore it. */
const wanted = process.argv[2] || ''
const work = journeys.filter(j => `${j.d}: ${j.name}`.includes(wanted)).map(({ d, name, fn, options: { say, ...visitor } }) => async () => {
    let p
    const mine = { ...say }                               // changed by a journey, never by its neighbour
    const ok = (what, value, extra) => check(`${d}: ${name} — ${what}`,
        value === true || value === '', extra ?? (typeof value === 'string' ? value : ''))
    try {
        p = await visit(d, { ...visitor, say: mine })
        await fn(p, ok, mine)
        ok('no page errors', p.errs.length === 0, p.errs.join(' | '))
    } catch (e) { check(`${d}: ${name} — runs to the end`, false, e.message) }
    finally { await p?.context().close().catch(() => {}) }
})
await Promise.all(Array.from({ length: 5 }, async () => { for (let w; (w = work.shift());) await w() }))

await browser.close().catch(() => {})
site.close()
console.log(failures ? `\n${failures} check(s) FAILED` : '\nhome journeys healthy')
process.exit(failures ? 1 : 0)
