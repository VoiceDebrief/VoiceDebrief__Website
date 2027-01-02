/* Integration — the home page's tool, from arrival to a saved file (issue 052).

   home-workflow.test.mjs proves the panel and its promises. This walks the whole
   way a person walks, in the designs on trial and in Signal, and it spends
   most of its time on the days when something goes wrong: a key that is refused,
   a drawing that never comes, a change of mind half way. Every one of these was a
   real fault of the live page, and each cost somebody money or their recording:

     - a refused key left one button, which sent the same key again;
     - Stop reached the transcription alone, so the infographic was drawn, and
       paid for, after the run had been stopped;
     - a second recording was written up from both recordings;
     - what a run cost was said without its dearest step;
     - "the last result is already there" was said of a page that opened empty.

   The designs on trial also have buttons for the tool further down the page. What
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
import { TRIAL } from '../unit/page-versions.mjs'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const SITE_DIR = process.env.SITE_DIR || path.join(repo, 'website')
const TOOLS_ORIGIN = process.env.TOOLS_ORIGIN || 'https://dev.tools.sgraph.ai'
const MIRROR_DIR = process.env.MIRROR_DIR || ''
const CHAT = 'cdn.jsdelivr.net'
const [NOTE, OTHER] = [1, 2].map(n => readFileSync(path.join(repo, `tests/fixtures/whatsapp-voice-note-${n}.opus`)))
const KEY = 'sk-or-v1-' + 'a'.repeat(40), REFUSED = 'sk-or-v1-' + 'b'.repeat(40)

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
    page.design = design; page.errs = []; page.chat = []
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
/* Boil it down asks for the same things its own way: an option is a word in a
   sentence, and what comes back has names of its own. The red button of The machine
   says what the machine does. */
const infographic = async (p, wanted) => {
    const word = p.locator(`${W} [data-turn=infographic]`)
    if (p.design !== 'boil') return p.locator(`${W} [data-opt=infographic]`).setChecked(wanted)
    if (/^without/.test(await word.innerText()) === wanted) await word.click()
}
const NAMES = { run: /^Run/, again: 'Run it again', saveKey: 'Save key and run', sample: 'Watch the sample',
    debrief: 'Debrief', transcript: 'Transcript', save: 'Save debrief', redraw: /^Try again, up to/ }
const THEIRS = { boil: { debrief: 'The debrief', transcript: 'Every word', save: 'Save the debrief' },
    machine: { run: 'Write it down', again: 'Write it down again', saveKey: 'Save key and write it down', sample: 'Play the sample',
        redraw: /^Draw an infographic, up to/ } }
const named = (p) => ({ ...NAMES, ...THEIRS[p.design] })
/** What a tab is called. To scale writes how long it takes to read beside it. */
const tabs = async (p) => (await p.locator(`${W} [role=tab]`).allTextContents()).map(t => t.replace(/\s+\d+:\d\d$/, '').trim()).join()
const load = async (p, { picture = false, file = ['Thursday call.opus', NOTE] } = {}) => {
    await add(p, ...file); await until(p, 'ready')
    await infographic(p, picture)
}
const sent = (p, step) => p.log.filter(x => x.step === step)

/* ── the journeys ──────────────────────────────────────────────────────── */

const journeys = []
const journey = (designs, name, fn, options = {}) => { for (const d of designs) journeys.push({ d, name, fn, options }) }

journey(TRIAL, 'a refused key, corrected; then everything is kept', async (p, ok) => {
    ok('what is not a recording is refused where it was added',
        await add(p, 'notes.txt', Buffer.from('just some words'), 'text/plain').then(() => says(p, /isn’t a recording/)))
    await load(p)
    ok('the price is without the infographic', await says(p, /(most this run can cost is|for at most) 8\.7p/))
    await infographic(p, true)
    ok('and goes up when somebody asks for one', await says(p, /(most this run can cost is|for at most) 24p/))
    await infographic(p, false)
    ok('no key is asked for before Run', await keyField(p).count() === 0)

    const { debrief, transcript, save: keep, run, saveKey } = named(p), boil = p.design === 'boil'
    await button(p, run).click(); await until(p, 'key')
    await button(p, saveKey).click()
    ok('an empty key is answered', await says(p, /Paste your key first/))
    await keyField(p).fill('sk-or-short'); await button(p, saveKey).click()
    ok('half a key is answered', await says(p, /isn’t a whole OpenRouter key/))
    await keyField(p).fill(REFUSED); await button(p, saveKey).click()
    ok('a refused key says so', await says(p, /refused that key/))
    ok('and is still there to be corrected', await keyField(p).inputValue() === REFUSED)
    ok('no audio went with it', sent(p, 'transcribe').length === 0)
    ok('and it was not saved', !(await p.evaluate(() => localStorage.getItem('sg-openrouter-mgmt-key'))))
    await keyField(p).fill(KEY); await p.keyboard.press('Enter'); await until(p, 'results')

    ok('what it cost is said', await says(p, /This run cost 0\.6p/))
    ok('one tab for each thing that exists', await tabs(p) === (boil ? 'Every word,The debrief' : 'Debrief,Transcript'), await tabs(p))
    ok('and it opens at the debrief', await tab(p, debrief).getAttribute('aria-selected') === 'true')
    await tab(p, debrief).press('ArrowRight')
    ok('the arrow keys move between them', await tab(p, transcript).getAttribute('aria-selected') === 'true')
    await tab(p, transcript).press(boil ? 'End' : 'Home')

    const save = async (name) => {
        const [file] = await Promise.all([p.waitForEvent('download'), button(p, name).click()])
        return [file.suggestedFilename(), readFileSync(await file.path())]
    }
    const [name, text] = await save(keep)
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
    await button(p, named(p).run).click()
    await p.waitForFunction(() => document.querySelector('vd-workflow').state === 'running' &&
        [...document.querySelector('vd-workflow').shadowRoot.querySelectorAll('.steps li')].some(li => li.dataset.status === 'running' && /debrief/.test(li.textContent)))
    await button(p, 'Stop').click()
    ok('it says that it stopped', await says(p, /Stopped/))
    await p.waitForTimeout(1600)
    ok('nothing more was sent, so no infographic was paid for', sent(p, 'picture').length === 0, p.log.map(x => x.step))
    await button(p, named(p).again).click(); await until(p, 'results')
    ok('and it can be run again', sent(p, 'picture').length === 1, p.log.map(x => x.step))
}, { key: KEY, say: { wait: { summary: 1000 } } })

journey(['signal', 'markedup'], 'two recordings in one visit', async (p, ok) => {
    await load(p); await button(p, named(p).run).click(); await until(p, 'results')
    await button(p, 'Start another').click(); await until(p, 'empty')
    // A different one: the same file twice is one recording to the engine.
    await load(p, { file: ['Friday.opus', OTHER] }); await button(p, named(p).run).click(); await until(p, 'results')
    const second = sent(p, 'summary')[1]?.text || ''
    ok('the second debrief is written from the second recording', /about a boat/.test(second))
    ok('and from nothing else', !/about a salary/.test(second), second)
}, { key: KEY, say: { transcript: n => (n === 1 ? 'The first one, about a salary.' : 'The second one, about a boat.') } })

journey(TRIAL, 'a drawing that never comes', async (p, ok, say) => {
    await load(p, { picture: true }); await button(p, named(p).run).click(); await until(p, 'results')
    await tab(p, 'Infographic').click()
    ok('it says so, instead of drawing for ever', await says(p, /could not be drawn/))
    say.picture = 'image'
    await button(p, named(p).redraw).click()
    ok('and a second go works', await p.locator('#infographic-mount img').waitFor().then(() => true, () => false))
}, { key: KEY, say: { picture: '404' } })

/* A run that loses one step keeps the rest. What the page then tells somebody to do
   has to be there to do. */
journey(TRIAL, 'a debrief that could not be written', async (p, ok, say) => {
    const { run, again, debrief, transcript } = named(p)
    await load(p); await button(p, run).click(); await until(p, 'results')
    ok('it says so', await says(p, /The debrief could not be written/))
    ok('the transcript is there', await tab(p, transcript).count() === 1 && await tab(p, debrief).count() === 0, await tabs(p))
    ok('the way to have another go has a button of that name', await says(p, new RegExp(`${again} to have another go`)) || await button(p, again).count() === 1)
    say.status = {}
    await button(p, again).click(); await until(p, 'results')
    ok('and it writes the debrief', await tab(p, debrief).count() === 1, await tabs(p))
    ok('which is no longer said to be missing', await says(p, /could not be written/, 200) !== '')
    ok('from a run of its own', sent(p, 'transcribe').length === 2, p.log.map(x => x.step))
}, { key: KEY, say: { status: { summary: 404 } } })

/* The page has buttons for the tool in four other places. Each has to do what it
   says, and none may cost somebody the result they have. */
journey(TRIAL, 'from the rest of the page into the tool', async (p, ok) => {
    const inTool = () => p.evaluate(() => {
        const tool = document.querySelector('vd-workflow'), { top } = tool.getBoundingClientRect()
        return document.activeElement === tool && Math.abs(top) < 80 ? '' : `focus on ${document.activeElement.tagName}, tool at ${Math.round(top)}px`
    })
    await p.locator('.gets-foot').getByRole('link', { name: named(p).sample }).click()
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
    await infographic(p, false)
    await button(p, named(p).run).click(); await until(p, 'results')
    await p.locator('.gets-foot').getByRole('link', { name: named(p).sample }).click()
    ok('the sample does not take the place of a real result', await says(p, /Your last result is still here/))
    ok('which is still on screen', await says(p, /60 days, not 30/))
    ok('and nothing was sent twice', sent(p, 'transcribe').length === 1)

    await p.locator('#workbench').getByRole('link', { name: 'Open the workbench' }).click()
    await p.waitForURL('**/app/')
    ok('the workbench opens with that result', await p.waitForFunction(() =>
        window.__tool && !document.querySelector('#results-section').hidden).then(() => true, () => false))
}, { key: KEY })

/* A result takes the room of the headline over it in some of them, and then the tool
   moves up. On a phone that headline is a good part of the window. */
journey(TRIAL, 'on a phone, the first line of a result is there to be read', async (p, ok) => {
    const head = () => p.locator(W).evaluate(e => Math.round(e.shadowRoot.querySelector('[data-r=state]').getBoundingClientRect().top))
    const seen = async (what) => { const y = await head(); ok(what, y >= 0 && y < 450, `it is at ${y}px`) }
    await p.locator('.gets-foot').getByRole('link', { name: named(p).sample }).click()
    await until(p, 'results')
    await seen('of the sample, from under the example')
    await p.evaluate(() => scrollTo(0, 0))
    await button(p, 'Close the sample').click(); await until(p, 'empty')
    await load(p)
    await button(p, named(p).run).scrollIntoViewIfNeeded(); await button(p, named(p).run).click(); await until(p, 'results')
    await seen('of their own, from the button that started it')
}, { key: KEY, phone: true })

/* The same for a first run, with the key typed. The button that saves a key is most of a
   phone's window below the top of the tool, and what comes next starts with its first
   line all the same. Except for somebody who has gone on to read the page meanwhile. And
   when the key is asked for, it is its field that has to be there, and the button under
   it. The machine keeps that button on its front, below all of the paper. */
journey(TRIAL, 'on a phone, every step of a first run starts with its first line', async (p, ok) => {
    const { run, saveKey } = named(p), top = (what) => p.locator(what).evaluate(e => Math.round(e.getBoundingClientRect().top))
    const seen = async (what) => { const y = await top(W); ok(what, y >= -1 && y < 300, `the tool starts at ${y}px`) }
    // A small one, one held sideways, and what the browser's own bars leave of a common one.
    for (const [width, height] of [[320, 568], [740, 360], [390, 664]]) {
        await p.setViewportSize({ width, height }); await p.evaluate(() => scrollTo(0, 0))
        await p.locator(W).evaluate(e => e.reset()); await load(p); await button(p, run).click(); await until(p, 'key')
        const [[from, to], [, end]] = await Promise.all([keyField(p), button(p, saveKey)].map(el => el.evaluate(e => { const r = e.getBoundingClientRect(); return [r.top, r.bottom].map(Math.round) })))
        ok(`the key is typed and saved in the window at ${width}×${height}`, from >= 0 && to <= height && (end <= height || p.design === 'machine'),
            `the field is at ${from} to ${to}px, the button ends at ${end}px`)
    }
    await keyField(p).fill(KEY); await button(p, saveKey).click()
    await until(p, 'running'); await seen('what it is doing')
    await until(p, 'results'); await seen('what came back')

    await button(p, 'Start another').click(); await until(p, 'empty')
    await load(p); await button(p, run).click(); await until(p, 'running')
    await p.evaluate(() => document.querySelector('#cost').scrollIntoView({ behavior: 'instant' }))
    const before = await top('#cost'); await until(p, 'results'); await p.waitForTimeout(200)
    const after = await top('#cost')
    ok('and somebody who has read on is left where they are', Math.abs(after - before) < 40, `from ${before}px to ${after}px`)

    /* The machine has its buttons at its foot, so one can be pressed with next to
       nothing of the tool left in the window. */
    await p.locator(W).evaluate(e => e.reset()); await load(p); await button(p, run).click(); await until(p, 'running')
    await says(p, /This is me recording/)
    await button(p, 'Stop').evaluate(e => scrollBy({ top: e.getBoundingClientRect().top - 10, behavior: 'instant' }))
    await button(p, 'Stop').click(); await until(p, 'error'); await seen('what Stop did, pressed at the edge of the window')
}, { phone: true, say: { wait: { summary: 900 } } })

/* Signal's page says the last result is already there. So does this one's. */
journey(['signal', ...TRIAL], 'to the workbench through the menu', async (p, ok) => {
    await load(p); await button(p, named(p).run).click(); await until(p, 'results')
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

/* ── only in Boil it down ──────────────────────────────────────────────── */

const DEBRIEF = `## Key points
- **Contract:** 60 days, not 30
- **Budget:** about £11,000 over

## Actions
- [you] Come back before Friday

## In one sentence
The contract is agreed and the budget needs an answer before Friday.`

/* Its slider goes to "The point", which nobody has written: it is the sentence the
   debrief ends on, and what there is to do. */
journey(['boil'], 'a result in its three strengths', async (p, ok) => {
    const at = () => p.locator(`${W} [role=tab][aria-selected=true]`).innerText()
    const shown = async () => (await p.locator(`${W} [role=tabpanel]:visible`).innerText()).replace(/\s+/g, ' ').trim()
    await load(p); await button(p, named(p).run).click(); await until(p, 'results')
    ok('it has three stops', (await p.locator(`${W} [role=tab]`).allTextContents()).join() === 'Every word,The debrief,The point')
    ok('and opens at the point', await at() === 'The point')
    ok('the page keeps its name for a screen reader, though the note is gone', await p.getByRole('heading', { level: 1 }).count() === 1)
    const point = await shown()
    ok('which is the debrief’s own sentence, and what there is to do', /^The contract is agreed and the budget needs an answer before Friday\. Actions/.test(point) &&
        /Come back before Friday$/.test(point) && !/60 days/.test(point), point)
    await tab(p, 'The point').press('ArrowLeft')
    ok('one press back is the debrief, whole', await at() === 'The debrief' && /60 days, not 30.*11,000 over.*needs an answer/.test(await shown()), await shown())
    await tab(p, 'The debrief').press('Home')
    ok('and the first is every word', await at() === 'Every word' && await shown() === 'This is me recording a voice memo.', await shown())

    const [first, last] = await Promise.all(['Every word', 'The point'].map(n => tab(p, n).boundingBox()))
    await p.mouse.move(first.x + 20, first.y - 20); await p.mouse.down()
    await p.mouse.move(last.x + last.width - 20, last.y - 20, { steps: 8 }); await p.mouse.up()
    ok('the slider can be dragged', await at() === 'The point')

    await p.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await button(p, 'Copy the point').click()
    ok('what is copied is what is shown', await p.waitForFunction(() => navigator.clipboard.readText().then(t => /^The contract is agreed/.test(t) && /before Friday/.test(t) && !/60 days|\*\*|##/.test(t)))
        .then(() => true, () => p.evaluate(() => navigator.clipboard.readText())))
    const [file] = await Promise.all([p.waitForEvent('download'), button(p, 'Save the debrief').click()])
    ok('and what is saved is the debrief it belongs to', file.suggestedFilename() === 'Thursday call - debrief.txt' && /60 days, not 30/.test(readFileSync(await file.path(), 'utf8')))
}, { key: KEY, say: { summary: DEBRIEF } })

/* With no box around it, a text that goes on has to show that it does. */
journey(['boil'], 'a transcript longer than the screen', async (p, ok) => {
    await load(p); await button(p, named(p).run).click(); await until(p, 'results')
    await tab(p, 'Every word').click()
    const end = () => p.locator(`${W} #p-transcript`).evaluate(e => {
        const said = document.createRange(); said.selectNodeContents(e)
        return { under: said.getBoundingClientRect().bottom - (e.getBoundingClientRect().bottom - parseFloat(getComputedStyle(e, '::after').height)), more: e.scrollHeight - e.clientHeight }
    })
    const start = await end()
    ok('it scrolls in its place, and fades out where it goes on', start.more > 200 && start.under > 20, start)
    ok('with the buttons for it still on the screen', await button(p, 'Copy every word').evaluate(e => e.getBoundingClientRect().bottom < innerHeight))
    await p.locator(`${W} #p-transcript`).evaluate(e => { e.scrollTop = e.scrollHeight })
    const last = await end()
    ok('and at its end nothing lies on the last line', last.under <= 1, last)
}, { key: KEY, say: { transcript: () => 'So I talked to Sam, and Sam talked to Jo, and it is Saturday, not Friday. '.repeat(60) } })

/* The note beside the tool goes when a result needs the room, and comes back. The
   browser used to hold on to the section below, and move the reader with it. */
journey(['boil'], 'the page holds still', async (p, ok) => {
    const top = () => p.evaluate(() => Math.round(document.querySelector('vd-workflow').getBoundingClientRect().top))
    await p.locator('.gets-foot').getByRole('link', { name: named(p).sample }).click()
    const start = await top(), moved = async () => (await top()) - start
    await until(p, 'results')
    ok('when a result arrives', await moved() === 0, await moved())
    for (const name of ['Every word', 'The debrief', 'The point']) await tab(p, name).click()
    ok('while it is boiled down', await moved() === 0, await moved())
    await button(p, 'Close the sample').click(); await until(p, 'empty')
    ok('and when it is closed', await moved() === 0, await moved())
})

/* The options are words in a sentence, so they have to work the way buttons do. */
journey(['boil'], 'the sentence that is the options', async (p, ok) => {
    const word = p.locator(`${W} [data-turn=infographic]`), said = () => p.locator(`${W} .say`).innerText()
    ok('it says what a run does and what it can cost, before anything is added',
        await says(p, /Write up a recording\b.{0,20} in English, with a translation if need be, without an infographic, for at most 8\.7p\./))
    await word.focus(); await p.keyboard.press('Enter')
    ok('a word changes from the keyboard, and the price with it', await says(p, /with an infographic, for at most 24p\./))
    ok('the keyboard is still on it', await p.locator(W).evaluate(e => e.shadowRoot.activeElement?.dataset.turn === 'infographic'))
    ok('and the change is read out', await p.waitForFunction(() => /with an infographic, for at most 24p/.test(
        document.querySelector('vd-workflow').shadowRoot.querySelector('[data-r=live]').textContent), null, { timeout: 3000 }).then(() => true, () => false))
    await add(p); await until(p, 'ready')
    ok('the recording takes its place in the sentence, and the choice is kept', await says(p, /^.*Write up Thursday call\.opus.* in English, .*with an infographic, for at most 24p\./), await said())
    await p.locator(`${W} [data-turn=translate]`).click()
    ok('the translation is a word as well', await says(p, /without a translation, with an infographic/))
    await word.click(); await button(p, named(p).run).click(); await until(p, 'results')
    ok('and what was not asked for is not sent', sent(p, 'picture').length === 0 && !(await p.locator(`${W} [role=tab]`).allTextContents()).includes('Infographic'), p.log.map(x => x.step))
}, { key: KEY })

/* ── words that need more room ─────────────────────────────────────────── */

/** Words that stick out of their button or their paper, out of the window, or out of the
    block that is drawn behind them. Not what is only there to be heard, and not a name
    that is shortened with an ellipsis. */
const sticksOut = (p) => p.evaluate(() => {
    const up = (e) => e.assignedSlot || e.parentElement || e.getRootNode().host || null, out = new Set()
    const texts = (root) => [...root.childNodes].flatMap(n => n.nodeType === 3 ? (n.data.trim() ? [n] : []) : n.nodeType !== 1 || /^(script|style|template|svg)$/.test(n.localName) ? []
        : [...(n.shadowRoot ? texts(n.shadowRoot) : []), ...texts(n)])
    for (const n of texts(document.querySelector('.wrap'))) {
        const over = []
        for (let e = n.parentElement || n.getRootNode().host; e; e = up(e)) over.push(e)
        if (!over[0].checkVisibility({ visibilityProperty: true, opacityProperty: true }) || over.some(e => /^(inset|path)/.test(getComputedStyle(e).clipPath) || getComputedStyle(e).writingMode !== 'horizontal-tb')) continue
        const words = document.createRange()
        words.selectNodeContents(n)
        for (const r of words.getClientRects()) {
            if (r.width < 2) continue
            const say = (where) => out.add(`"${n.data.trim().replace(/\s+/g, ' ').slice(0, 30)}" ${where}`)
            if (r.left < -1.5 || r.right > innerWidth + 1.5) say('out of the window')
            for (const e of over) {
                const s = getComputedStyle(e), box = e.getBoundingClientRect(), held = e.localName === 'button' || e.matches('.most p')
                if (/^(inline|contents)$/.test(s.display) || s.textOverflow === 'ellipsis' || !held && !/hidden|clip/.test(s.overflowX) && (s.maskImage || 'none') === 'none') continue
                if (r.left < box.left - 1.5 || r.right > box.right + 1.5 || held && r.bottom > box.bottom + 2) { say(`out of ${e.localName}.${e.className}`); break }
            }
        }
    }
    return [...out]
})
const nothing = (list) => [!list.length, list.slice(0, 5).join(' | ')]

/* A price in To scale ran out of its black block, half the label of a price in The machine
   was off the paper, and the words of two buttons stuck out of them. All of it where the
   letters are large for the window: on the smallest phones, and on any phone whose owner
   has made them larger. */
journey(TRIAL, 'every word has room, on a small phone and in large letters', async (p, ok) => {
    await p.setViewportSize({ width: 320, height: 568 })
    ok('320 pixels wide, all of the page', ...nothing(await sticksOut(p)))
    await load(p)
    ok('with a recording in it', ...nothing(await sticksOut(p)))
    await button(p, named(p).run).click(); await until(p, 'results')
    ok('and with a result', ...nothing(await sticksOut(p)))

    const browserSettings = await p.context().newCDPSession(p)
    await browserSettings.send('Page.enable')
    await browserSettings.send('Page.setFontSizes', { fontSizes: { standard: 24, fixed: 20 } })
    await p.setViewportSize({ width: 390, height: 844 })
    await p.waitForFunction(() => getComputedStyle(document.documentElement).fontSize === '24px')
    await p.waitForTimeout(300)
    ok('letters half as large again, over a result', ...nothing(await sticksOut(p)))
    await p.locator(W).evaluate(e => e.reset()); await until(p, 'empty')
    ok('and before anything is added', ...nothing(await sticksOut(p)))
}, { key: KEY, phone: true })

/* A browser that puts the page into another language puts two <font>s round every piece
   of text, and most of them get longer. */
journey(['scale', 'talk', 'machine'], 'a page the browser has translated', async (p, ok) => {
    const into = () => p.evaluate(() => {
        const all = [], walk = document.createTreeWalker(document.querySelector('.wrap'), NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) if (/\p{L}{2}/u.test(walk.currentNode.data) && !walk.currentNode.parentElement.closest('script,style,svg,template')) all.push(walk.currentNode)
        for (const n of all) {
            const outer = document.createElement('font'), inner = document.createElement('font'), words = n.data.trim().split(/\s+/)
            inner.textContent = n.data.replace(/\s*$/, '') + ' ' + words.slice(0, Math.ceil(words.length / 3)).join(' ') + n.data.match(/\s*$/)[0]
            outer.append(inner)
            n.replaceWith(outer)
        }
        return all.length
    })
    /* The talk along the edge of To scale: no line may start before the last one ends. */
    const clear = () => p.evaluate(() => {
        const lines = [...document.querySelectorAll('.said li')].filter(li => getComputedStyle(li).visibility !== 'hidden').map(li => [li.getBoundingClientRect(), li])
        return { lines: lines.length, key: lines.filter(([, li]) => li.matches('.key')).length, into: lines.slice(1).filter(([r], i) => lines[i][0].bottom > r.top + 1).map(([, li]) => li.textContent.trim().slice(0, 30)) }
    })
    const talk = async (when) => {
        if (p.design !== 'scale') return
        const told = await clear()
        ok(`no line of the talk runs into the next${when}`, told.lines > 15 && told.key === 7 && !told.into.length, told)
    }
    await talk(', on a phone')
    ok('there is a page to translate', await into() > 80)
    await p.waitForTimeout(300)
    ok('nothing is out of its place on a phone', ...nothing(await sticksOut(p)))
    await talk(' in longer words')
    await p.setViewportSize({ width: 1280, height: 900 })
    await p.waitForTimeout(300)
    ok('nor on a computer', ...nothing(await sticksOut(p)))
    await talk(', there as well')
}, { phone: true })

/* ── what moves by itself ──────────────────────────────────────────────── */

/* It is for the eye. A screen reader reads some parts of a page out whenever they change,
   so such a part may not change by itself: To scale's clock did, and would have been read
   out every second for as long as anybody was on the page. And somebody who has asked for
   less movement is not to pay for it either: All talk went on asking, 240 times a second,
   whether the mouth above their window was in sight yet. */
journey(['boil', 'scale', 'talk', 'machine'], 'what moves by itself says nothing and takes nothing', async (p, ok) => {
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await p.reload({ waitUntil: 'load' })
    await p.waitForFunction(() => !!window.__tool)
    const told = await p.evaluate(async () => {
        const all = (root) => [...root.querySelectorAll('*')].flatMap(e => [e, ...(e.shadowRoot ? all(e.shadowRoot) : [])])
        const read = (e) => (e.getAttribute('aria-live') || (/^(status|alert|log)$/.test(e.getAttribute('role') || (e.localName === 'output' ? 'status' : '')) ? 'polite' : 'off')) !== 'off'
        const out = [], watched = all(document).filter(e => read(e) && !e.closest('[aria-hidden=true]'))
        const now = () => watched.map(e => e.textContent)
        let was = now()
        for (let i = 0; i < 15; i++) {
            await new Promise(r => setTimeout(r, 200))
            const is = now()
            is.forEach((text, n) => { if (text !== was[n]) out.push(text.replace(/\s+/g, ' ').trim().slice(0, 40)) })
            was = is
        }
        return { watched: watched.length, out }
    })
    ok('nothing is read out that nobody asked for', told.watched > 0 && !told.out.length, told)

    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.addInitScript(() => { const start = window.setTimeout; window.__timers = 0; window.setTimeout = (...a) => { window.__timers++; return start(...a) } })
    await p.goto(HOME + '?still#cost', { waitUntil: 'load' })
    await p.waitForTimeout(1500)
    const from = await p.evaluate(() => window.__timers)
    await p.waitForTimeout(1000)
    const timers = await p.evaluate(() => window.__timers) - from
    ok('and nothing keeps running for somebody who has asked for less of it', timers < 10, `${timers} timers in a second`)
})

/* ── only in To scale ──────────────────────────────────────────────────── */

const LONG = 'So I talked to Sam, and Sam talked to Jo, and it is Saturday, not Friday. '

/* A length there is a length of time, and that is the whole idea. So the bars over a
   result are measured: each against what it says beside it, and all with one ruler. */
journey(['scale'], 'the bars over a result are as long as they say', async (p, ok) => {
    const bars = () => p.locator(W).evaluate(e => {
        const seconds = (t) => t.split(':').reduce((m, s) => m * 60 + +s, 0), width = (el) => el.getBoundingClientRect().width
        const sr = e.shadowRoot, heard = sr.querySelector('.meas')
        return { said: sr.querySelector('.sum').innerText.replace(/\s+/g, ' ').trim(), hear: [seconds(/\d+:\d\d/.exec(heard.textContent)[0]), width(heard.querySelector('.bl'))],
            read: [...sr.querySelectorAll('[role=tab]')].filter(t => t.querySelector('time')).map(t => [seconds(t.querySelector('time').textContent), width(t.querySelector('.bl'))]) }
    })
    for (const [what, text] of [['a note that is quicker to read', 1], ['a transcript longer than the note itself', 30]]) {
        p.say.transcript = () => LONG.repeat(text)
        await load(p, { file: [`${text}.opus`, text === 1 ? NOTE : OTHER] })
        await button(p, 'Run').click(); await until(p, 'results')
        const { said, hear, read } = await bars(), one = hear[1] / hear[0]
        ok(`${what}: a second is one length in all of them`, read.length === 2 && read.every(([s, w]) => Math.abs(w / s - one) < .06 * one), { hear, read })
        ok(`${what}: the heading gives the same numbers`, said === `It takes 0:${String(hear[0]).padStart(2, '0')} to hear. The debrief takes 0:${String(read[0][0]).padStart(2, '0')} to read.`, said)
        await button(p, 'Start another').click(); await until(p, 'empty')
    }
}, { key: KEY })

/* ── only in All talk ──────────────────────────────────────────────────── */

journey(['talk'], 'the mouth talks while it works, and is gone when it is done', async (p, ok) => {
    const mouth = p.locator(`${W} [data-el=mouth]`), gap = async () => +await mouth.getAttribute('gap')
    await load(p)
    ok('before it starts there is none', await mouth.isHidden())
    await button(p, 'Run').click()
    await p.locator(`${W} .steps li[data-status=running]`).filter({ hasText: 'debrief' }).waitFor()
    const half = await gap()
    ok('it is talking, and half the steps have half shut it', await mouth.isVisible() && await mouth.getAttribute('talking') !== null && half > .1 && half < .9, String(half))
    await until(p, 'results')
    ok('then there is a result in its place', await mouth.isHidden())
    ok('whose heading says how long they talked, and how long it takes to read', /^They talked for \d:\d\d\. You read for \d:\d\d\.$/.test(
        (await p.locator(`${W} .sum`).innerText()).replace(/\s+/g, ' ').trim()), await p.locator(`${W} .sum`).innerText())
}, { key: KEY, say: { wait: { summary: 900 } } })

journey(['talk'], 'people are shut with a button, and say what mattered', async (p, ok) => {
    const mum = p.locator('.mum'), shut = mum.getByRole('button')
    const four = () => mum.getByRole('listitem').filter({ visible: true }).nth(3).waitFor().then(() => true, () => false)
    /* On the screen every word is a piece of its own, and VoiceOver would stop at each. */
    const heard = () => mum.locator('p').evaluateAll(all => all.filter(e => !e.hidden && !e.closest('[aria-hidden=true]') && e.textContent.includes('so I said to her'))
        .map(e => [e.childElementCount, e.textContent.split(/\s+/).length]))
    const [one, ...more] = await heard()
    ok('whoever listens to the page is given her talk once, in one piece', !more.length && one?.[0] === 0 && one[1] > 100, [one, ...more])
    ok('the button says what it does', (await shut.innerText()).trim() === 'Shut it')
    await shut.click()
    ok('and four things are left of what she said', await four() && !(await heard()).length)
    ok('and she can be let finish', (await shut.innerText()).trim() === 'Let Mum finish')
    const coach = p.getByRole('button', { name: 'Shut the football coach' }), his = p.locator('.rest li').filter({ has: coach })
    await coach.focus(); await p.keyboard.press('Enter')
    ok('so is the coach, from the keyboard', await his.getByText('Kick-off is 10:30, not 11.').waitFor().then(() => true, () => false))
    ok('and a screen reader knows he is shut', await coach.getAttribute('aria-pressed') === 'true')
    await shut.click()                                            // and is still opening it when the recording arrives
    await add(p); await until(p, 'ready')
    ok('with a recording in the tool there is one mouth to listen to, not two', await four())
}, { key: KEY })

/* ── only in The machine ───────────────────────────────────────────────── */

/* What sends something is red, and what isn't red sends nothing. The button that runs it
   says what the machine does, and nothing speaks of a "Run" that nobody can find. */
journey(['machine'], 'a red button, and no other, sends something', async (p, ok) => {
    const red = () => p.locator(`${W} .btn.red`).allTextContents().then(t => t.map(x => x.replace(/\s+/g, ' ').trim()).join())
    const loose = async () => /\b(Run|run it)\b.*/.exec(await p.locator(W).evaluate(e => e.shadowRoot.querySelector('.panel').innerText))?.[0] ?? ''
    const shows = (number) => p.waitForFunction(n => document.querySelector('vd-workflow').shadowRoot.querySelector('vd-digits').getAttribute('value') === n,
        number, { timeout: 5000 }).then(() => true, () => false)
    ok('with nothing in it the red button asks for a recording', await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }),
        button(p, 'Write it down').click()]).then(() => true, () => false))
    const seen = [await red()], words = [await loose()]
    await load(p)
    ok('the display shows the most it can cost', await shows('8.7'))
    await p.locator(`${W} [data-opt=infographic]`).focus(); await p.keyboard.press('Space')
    ok('and goes up with a switch, from the keyboard', await shows('24'))
    await p.keyboard.press('Space')
    seen.push(await red()); words.push(await loose())
    await button(p, 'Take it out').click(); await until(p, 'empty')
    await load(p); await button(p, 'Write it down').click(); await until(p, 'key')
    seen.push(await red()); words.push(await loose())
    ok('up to here nothing has been sent', p.log.length === 0, p.log.map(x => x.step))
    await keyField(p).fill(REFUSED); await button(p, 'Save key and write it down').click()
    await says(p, /refused that key/); words.push(await loose())
    await keyField(p).fill(KEY); await p.keyboard.press('Enter'); await until(p, 'error')
    seen.push(await red()); words.push(await loose())
    ok('one button is red, and it says what the machine does', seen.join(' / ') ===
        'Write it down, once you have chosen a recording / Write it down / Save key and write it down / Write it down again', seen.join(' / '))
    ok('and nothing calls it anything else', !words.join(''), words.filter(Boolean).join(' / '))
    p.say.status = {}
    await button(p, 'Write it down again').click(); await until(p, 'results')
    ok('the display shows what it came to', await shows('0.6'))
    ok('what is red on a result is what else can be sent', /^Draw an infographic, up to 16p more$/.test(await red()), await red())
    const before = p.log.length
    for (const name of ['Copy debrief', 'Save debrief', 'Save all files']) await button(p, name).click()
    await p.waitForTimeout(300)
    ok('no other button on it sends anything', p.log.length === before, p.log.slice(before).map(x => x.step))
    await button(p, /^Draw an infographic/).click(); await shows('6.2')
    ok('this one does, and then nothing red is left', p.log.slice(before).map(x => x.step).join() === 'picture' && await red() === '',
        [p.log.slice(before).map(x => x.step), await red()])
}, { say: { key: k => (k === REFUSED ? 401 : 200), status: { summary: 500, transcribe: 500 } } })

/* The paper it prints on comes out of the machine, and the buttons stay under it. */
journey(['machine'], 'a long transcript leaves the buttons where they are', async (p, ok) => {
    await load(p); await button(p, 'Write it down').click(); await until(p, 'results')
    await tab(p, 'Transcript').click()
    const at = await p.locator(W).evaluate(e => {
        const box = (one) => e.shadowRoot.querySelector(one).getBoundingClientRect()
        return { paper: Math.round(box('#p-transcript').height), keys: Math.round(box('.keys').bottom), window: innerHeight }
    })
    ok('they are on the first screen, and the paper goes on behind them', at.paper > at.window && at.keys <= at.window, at)
}, { key: KEY, say: { transcript: () => LONG.repeat(60) } })

/* ── found by the review before the trial went live ────────────────────── */

/* Between Run and the first request there is a moment, and on a slow connection a
   long one. Stop has to work there too. */
journey(['signal', ...TRIAL], 'stopped before anything had been sent', async (p, ok) => {
    await load(p)
    await p.route('**/app/workflows/standard.json', async r => { await new Promise(go => setTimeout(go, 700)); await r.continue().catch(() => {}) })
    await button(p, named(p).run).click()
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
    await button(p, 'Start another').click({ timeout: 2000 }).catch(() => p.locator(W).evaluate(e => e.reset()))   // some have no such button here
    await until(p, 'empty')
    await p.locator(`${W} [data-act=demo]`).click()
    ok('and again when somebody presses something, instead of running for ever', await says(p, sorry))
    await p.locator(W).evaluate(e => e.reset())
    await load(p); await button(p, named(p).run).click()
    ok('and when they have a recording of their own', await says(p, sorry))
}, { engine: false })

journey(TRIAL, 'a drawing left behind', async (p, ok, say) => {
    await load(p, { picture: true }); await button(p, named(p).run).click()
    await p.locator(`${W} .steps li[data-status=running]`).filter({ hasText: 'infographic' }).waitFor()
    await p.waitForTimeout(150)
    await button(p, 'Stop').click(); await until(p, 'error')
    say.wait = { picture: 100, transcribe: 900 }
    await button(p, named(p).again).click(); await until(p, 'running')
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
journey(['signal', 'copies', 'boil'], 'one run after another in the workbench', async (p, ok, say) => {
    const take = async (name, body, picture) => {
        await p.locator('wa-drop-zone input[type=file]').setInputFiles({ name, mimeType: 'audio/ogg', buffer: body })
        await p.locator('#want-infographic').setChecked(picture)
        await p.locator('#go').click()
    }
    const done = () => p.waitForFunction(() => document.querySelector('#work-section').hidden && !document.querySelector('#summary-card').hidden)
    await take('Thursday call.opus', NOTE, true); await done()
    ok('the first has its picture', await p.locator('#infographic-mount img').count() === 1)
    // In Signal the menu of drawing models runs past its card on a phone, as it always has.
    if (p.design !== 'signal') {
        await p.setViewportSize({ width: 390, height: 844 })
        const cut = await p.evaluate(() => {
            const all = (root) => [...root.querySelectorAll('*')].flatMap(e => [e, ...(e.shadowRoot ? all(e.shadowRoot) : [])])
            const results = document.querySelector('#results-section'), edge = results.getBoundingClientRect().right + 1
            const there = all(results).filter(e => e.matches('button,select,a') && e.getClientRects().length)
            return { menu: there.some(e => e.matches('select')), out: there.filter(e => e.getBoundingClientRect().right > edge).map(e => e.id || e.textContent.trim().slice(0, 30)) }
        })
        ok('and on a phone nothing in it that can be pressed is cut off', cut.menu && !cut.out.length, cut)
        await p.setViewportSize({ width: 1280, height: 900 })
    }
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
        value === true || value === '', typeof extra === 'object' ? JSON.stringify(extra) : extra ?? (typeof value === 'string' ? value : ''))
    try {
        p = await visit(d, { ...visitor, say: mine })
        p.say = mine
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
