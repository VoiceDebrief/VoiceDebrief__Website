/* home.js — the workflow, on the home page (issue 060, M3).

   The original brief asked for "the main workflow available directly from the
   home page". This is that: <vd-workflow> owns the panel and its states, and
   this module owns the engine and drives it — the same split app.js has, and the
   same engine, pipeline, declared workflow and demo path. Nothing here is a
   second implementation of the pass:

     - `bootEngine()` and `createPipeline()` are the app's own modules, imported
       from ./app/. A pass run here is byte-for-byte the pass run there.
     - the quote comes from `getWorkflow({options})`, so the maximum on screen is
       the declaration's sum, not a number typed into a page.
     - the demo runs `runPass({demo:true})` — the real state machine on scripted
       answers, touching no network and no key.

   THE ENGINE IS LOADED LAZILY AND ITS FAILURE IS NOT FATAL. The engine's base
   class comes from a different origin; the home page's first screen must not
   depend on that origin answering. So the panel renders from static markup, and
   the boot happens after. What it must not do is claim to be ready and then do
   nothing when pressed, so everything here listens from the first moment and a
   press that needs the engine waits for it (issue 052: on a slow connection the
   first press on the sample was lost). If it never comes, the panel says so.

   ONE PLACE A RUN CAN END. A failure used to arrive twice, as an event and as a
   rejection, and a run that had been stopped then reported itself as broken.
   `live` is the run on screen; an ending that belongs to any other is ignored.

   Signal and the designs on trial run this same code. Where they differ is
   in what a person is told, so the words are in two tables and the panel decides
   which screen shows them. */

import { bootEngine } from './app/engine.js'
import { createPipeline } from './app/pipeline.js'
import { fmtGbp, WORKFLOW_URL, USD_TO_GBP } from './app/config.js'
import { loadWorkflow, pathUsd } from './app/workflow.js'
import { fetchKeyStatus } from './app/openrouter.js'
import { refusal } from './app/audio-normalise.js'
import { baseName, textFile, pictureFile, download, zip } from './shared/save-files.js'
import { plain } from './components/vd-workflow/v0/v0.1/v0.1.6/vd-workflow.js'

// Which designs those are is in vd-theme.js, which marks the page with it.
const onTrial = () => document.documentElement.hasAttribute('data-vd-trial')

/* Nine error states are specified in the design (04-states.md). The pass emits
   typed codes, and these are the ones it can currently tell apart — each with
   what happened in the reader's terms and a way forward, never a bare status
   code as the headline. The one we CANNOT yet distinguish (a mid-stream network
   drop surfaces as a generic llm-error) is not faked with a guess: it falls to
   the last entry, which is honest about not knowing rather than confidently
   wrong. */
const ERRORS = {
    'not-audio':       ['We can’t read that file.', 'It doesn’t look like audio we can decode — Opus, Ogg, M4A, MP3 and WAV all work.'],
    'too-large':       ['That recording is longer than one pass can handle.', 'The limit is 25 MB. Split it into shorter parts and run them one at a time.'],
    'empty':           ['That file is empty.', 'Re-export the recording and try again.'],
    'no-speech':       ['Nothing was heard in that recording.', 'The model found no speech to write down. Check that it plays, then try again.'],
    'key-invalid':     ['That key was refused.', 'OpenRouter didn’t accept it — it may have been revoked, or copied incompletely.'],
    'budget-exceeded': ['Your OpenRouter balance is empty.', 'Nothing ran, and nothing was charged. Top up and run it again.'],
    'key-exhausted':   ['That key is exhausted or revoked.', 'Paste a different one, or raise its limit on OpenRouter.'],
    'rate-limited':    ['OpenRouter is throttling this key.', 'Wait a moment and run it again — nothing was charged for the refused call.'],
    'budget-cap':      ['This session’s spend cap stopped the pass.', 'Raise or clear the cap and run it again.'],
    'workflow-budget': ['The pass reached its spending ceiling.', 'It stopped rather than spend more than the maximum you were shown.'],
    'network':         ['OpenRouter could not be reached.', 'Check your connection and any ad-blocker, then try again — nothing was stored.'],
    'prompt-missing':  ['A prompt failed to load.', 'The transcript is unaffected; running it again usually fixes this.'],
}
const OTHER = ['The pass stopped part way.', 'The recording is still loaded here and can be run again.']

/* The same states on the designs on trial: what happened, then what to do. */
const LOADED = 'Your recording is still loaded.'
const PLAIN = {
    'no-speech':       ['No speech was found', 'Check that the recording plays and that you can hear someone speaking, then run it again.'],
    'budget-exceeded': ['Your OpenRouter credit has run out', `Add credit on OpenRouter, then run it again. ${LOADED}`],
    'rate-limited':    ['OpenRouter is busy', `It limits how many requests it takes at once. Wait a minute, then run it again. ${LOADED}`],
    'budget-cap':      ['This run reached the spending limit set for this visit', 'Raise or clear the limit, then run it again.'],
    'workflow-budget': ['This run reached its limit', 'It stopped rather than spend more than the maximum you were shown.'],
    'network':         ['OpenRouter could not be reached', `Check your connection and any ad blocker, then run it again. ${LOADED}`],
    'prompt-missing':  ['Part of this page did not load', `Check your connection, then run it again. ${LOADED}`],
}
const PLAIN_OTHER = ['The run stopped part way', `${LOADED} You can run it again.`]

/* A file that cannot be used, told apart when it arrives. */
const EXTRACT = { href: '/tools/extract-audio/', link: 'Take the sound out of a video, in a new tab' }
const REFUSED = {
    'not-audio': (f) => ({ title: 'That file isn’t a recording', body: `“${f.name}” doesn’t look like audio. Opus, Ogg, M4A, MP3 and WAV all work.` }),
    'amr':       (f) => ({ title: 'AMR recordings don’t work here yet', body: `Convert “${f.name}” to M4A, MP3 or WAV, then add it again.` }),
    'empty':     (f) => ({ title: 'That file is empty', body: `There is nothing in “${f.name}”. Export the recording again, then add it here.` }),
    'too-large': (f) => ({ title: 'That file is over 25 MB', body: 'Cut it into shorter parts and run them one at a time.', ...(isVideo(f) ? EXTRACT : {}) }),
}
const isVideo = (f) => /^video\//.test(f.type) || /\.(mp4|mov|mkv|webm|avi|m4v)$/i.test(f.name)

/* Why the drawing failed, when it is something a person can act on. */
const PICTURE_WHY = {
    'budget-exceeded': 'Your OpenRouter credit has run out.',
    'key-exhausted':   'Your key has reached its spending limit.',
    'key-invalid':     'OpenRouter refused your key.',
    'rate-limited':    'OpenRouter is busy, so wait a minute first.',
    'network':         'OpenRouter could not be reached.',
}

/* 8.7p, 24p, £1.20. The trial designs quote pence, because the amounts are pence. */
const pence = (usd) => {
    const p = usd * USD_TO_GBP * 100
    return p >= 100 ? `£${(p / 100).toFixed(2)}` : p >= 10 ? `${Math.round(p)}p` : p >= 0.1 ? `${p.toFixed(1)}p` : 'under 0.1p'
}

/* How long a recording is, for the designs that show it: in seconds, or 0 where the
   browser cannot say. The file is opened here and goes nowhere. */
const lengthOf = (f) => new Promise((done) => {
    const audio = new Audio(), address = URL.createObjectURL(f)
    const over = (seconds) => { clearTimeout(late); URL.revokeObjectURL(address); done(isFinite(seconds) ? seconds : 0) }
    const late = setTimeout(over, 8000, 0)
    audio.preload = 'auto'                         // asked for the particulars alone, Safari's engine says 0
    audio.onloadedmetadata = audio.ondurationchange = () => { if (audio.duration > 0) over(audio.duration) }
    audio.onerror = () => over(0)
    audio.src = address
})
/* The scripted call is 1 min 37 s long. The page says so wherever it shows it. */
const DEMO_SECONDS = 97

const panel = document.querySelector('vd-workflow')
// A design may have to fetch its part of the tool first (vd-workflow.js, MODULES).
if (panel) customElements.whenDefined('vd-workflow').then(main)

function main() {
    /* THE MOUNT MUST BE IN THE DOCUMENT. The infographic renderer appends
       <sg-llm-request> into it and waits for that element to do the work — and a
       custom element in a DETACHED tree never upgrades, so it never connects,
       never calls anything, and the step sits at "running" with no request
       behind it. This was `document.createElement('div')` and that is exactly
       what happened (Dinis, from QA, 86 seconds of nothing).

       It is the light-DOM node slotted into the panel's infographic tab, so the
       drawing is watched where it will be read, and the panel re-rendering its
       shadow tree on every trace update cannot tear it out mid-draw. */
    const mount = document.getElementById('infographic-mount')

    let engine = null, pipeline = null
    let file = null, runAfterKey = false, keyFailed = false
    let live = null             // the run on screen: { demo, stopped, ended, got }

    const boot = (async () => {
        engine = await bootEngine()
        pipeline = createPipeline({
            api: engine.api, emit: engine.emit, getKey: engine.getKey,
            infographicMount: () => mount,
        })
        engine.api
            .register('runPass',    (p) => pipeline.runPass(p), { async: true })
            .register('getResults', () => pipeline.results(),   { async: false })
            .register('getWorkflow', (p) => pipeline.getWorkflow(p), { async: true })
            .register('getWorkflowTrace', () => pipeline.trace(), { async: false })
            /* Redraw is the natural second attempt at the one step that can fail
               without costing you the pass, and it is the same pipeline call the
               workbench uses. The panel offers no model choice, by design: that
               lives in the workbench. */
            .register('redrawInfographic', (p) => pipeline.redrawInfographic(p), { async: true })
        engine.api.activate()
        panel.setKeySaved(engine.hasKey())
    })()
    /* Said when it happens, and again to anybody who presses something afterwards:
       "Start another" clears the message, and what came next used to wait for
       ever for an engine that was never coming. */
    const notLoaded = (e) => {
        console.warn('[voicedebrief] the workflow could not start:', e)
        panel.showError({
            title: onTrial() ? 'The tool didn’t load' : 'The workflow could not start on this page.',
            body: 'Part of it comes from another address, which did not answer. Check your connection, then reload the page.',
            detail: String(e?.message || e).slice(0, 160),
            actions: [{ label: 'Reload the page', event: 'reload', primary: true }],
        })
    }
    boot.catch(notLoaded)
    panel.addEventListener('vd:reload', () => location.reload())

    /* ── what it can cost ──────────────────────────────────────────────── */

    const options = () => ({ ...panel._opts, language: 'English' })

    /* The declaration's own sum, read without the engine: the price can be on
       screen before the part that spends it has loaded. */
    async function quote() {
        try {
            const def = await loadWorkflow(WORKFLOW_URL), o = options()
            const drawn = pathUsd(def, { ...o, infographic: true }) - pathUsd(def, { ...o, infographic: false })
            panel.setQuote(fmtGbp(pathUsd(def, o)), { plain: pence(pathUsd(def, o)), more: pence(drawn) })
        } catch { panel.setQuote('') }
    }
    /* Boil it down has the price in its first sentence and The machine has it in red
       numbers, both before there is a recording. */
    const priced = () => { if (!file && ['boil', 'machine'].includes(document.documentElement.dataset.vdTheme)) quote() }
    window.addEventListener('vd:theme-changed', priced)
    priced()

    /* ── a recording arrives ───────────────────────────────────────────── */

    panel.addEventListener('vd:option', quote)
    panel.addEventListener('vd:file', async (e) => {
        const f = e.detail.file
        if (onTrial()) {
            if (panel.state === 'running') return panel.problem({ title: 'A recording is already being worked on',
                body: 'Stop it, or wait for it to finish, before you add another.' })
            const why = await refusal(f)
            if (why) return panel.problem(REFUSED[why](f))
        }
        take(f)
    })
    panel.addEventListener('vd:sample', async () => {
        try {
            const r = await fetch('/app/samples/whatsapp-voice-note-1.opus')
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            const b = await r.blob()
            take(new File([b], onTrial() ? 'Test recording.opus' : 'sample voice note.opus', { type: 'audio/ogg' }))
        } catch {
            if (onTrial()) return panel.problem({ title: 'The test recording didn’t load', body: 'Check your connection, or add a recording of your own.' })
            panel.showError({ title: 'The sample would not load.',
                body: 'Your own recording will still work — drop it in.',
                actions: [{ label: 'Back', event: 'reset', primary: true }] })
        }
    })

    /* Whatever was running stops being the run on screen, and stops spending. */
    function leave() {
        if (live && !live.ended) pipeline?.cancel()
        live = null
        keyFailed = false
        // The last picture belongs to the last recording.
        mount.replaceChildren()
    }
    function take(f) {
        leave()
        file = f
        panel.setFile({ name: f.name, bytes: f.size })
        quote()
        lengthOf(f).then((seconds) => { if (file === f) panel.setLength(seconds) })
    }
    panel.addEventListener('vd:reset', () => { leave(); file = null })
    panel.addEventListener('vd:back', leave)

    /* ── the steps, named ──────────────────────────────────────────────── */

    function steps(o, demo = false) {
        const say = onTrial()
            ? { ingest: demo ? 'Reading the sample' : 'Reading the recording', transcribe: 'Writing down what was said',
                classify: 'Working out the language and topics', translate: 'Translating it into English',
                summary: 'Writing the debrief', infographic: 'Drawing the infographic' }
            : { ingest: demo ? 'Reading the sample' : 'Reading the audio in your browser', transcribe: 'Transcribing — via OpenRouter',
                classify: 'Reading what kind of recording it is', translate: 'Translating into your language',
                summary: 'Writing the debrief', infographic: 'Drawing the infographic' }
        return ['ingest', 'transcribe', 'classify', o.translate && 'translate', 'summary', o.infographic && 'infographic']
            .filter(Boolean).map(id => ({ id, label: say[id] }))
    }

    /* ── running ───────────────────────────────────────────────────────── */

    async function start(o, demo = false) {
        leave()
        const mine = live = { demo, stopped: false, ended: false, got: {} }
        panel.startRun(steps(o, demo), { infographic: o.infographic, demo, seconds: demo ? DEMO_SECONDS : 0 })
        try { await boot } catch (e) { mine.ended = true; return live === mine ? notLoaded(e) : undefined }
        if (live !== mine || mine.stopped) return
        try {
            await window.__tool.runPass(demo ? { ...o, demo: true } : { ...o, file })
        } catch (e) {
            mine.ended = true
            if (live !== mine) return
            const code = await reason(e)
            if (code === 'cancelled' || live !== mine) return      // the panel already says it stopped
            failed(code, e?.message)
        }
    }

    panel.addEventListener('vd:demo', () => start({ translate: false, infographic: false }, true))

    panel.addEventListener('vd:run', async () => {
        if (!file) return
        try { await boot } catch (e) { return notLoaded(e) }
        // The key is asked for HERE and nowhere earlier.
        if (!engine.hasKey()) { runAfterKey = true; return panel.askForKey() }
        start(options())
    })

    /* A disabled key can come back as a bare "Failed to fetch": the refusal
       carries no CORS headers, so the browser reports a network fault. Asking
       OpenRouter about the key itself tells the two apart (issue 032, and
       app.js does the same). */
    async function reason(e) {
        if (e?.code && e.code !== 'llm-error') return e.code
        if (!/failed to fetch|networkerror|load failed/i.test(e?.message || '')) return e?.code || 'llm-error'
        try { await fetchKeyStatus({ apiKey: engine.getKey() }); return 'network' }
        catch (k) { return k?.code === 'key-invalid' || k?.status === 403 ? 'key-invalid' : 'network' }
    }

    function failed(code, message) {
        const key = code === 'key-invalid' || code === 'key-exhausted'
        const detail = message ? `${code}: ${String(message).slice(0, 120)}` : code
        keyFailed = key
        if (onTrial()) {
            if (key) { runAfterKey = true; return panel.askForKey('', { kind: code === 'key-invalid' ? 'refused' : 'blocked', key: engine.getKey() }) }
            if (REFUSED[code]) {
                const no = REFUSED[code](file)
                leave(); file = null
                panel.reset(); return panel.problem(no)
            }
            const [title, body] = PLAIN[code] || PLAIN_OTHER
            return panel.showError({ title, body, detail: PLAIN[code] ? '' : detail, actions: [
                { label: 'Run it again', event: 'retry', primary: true },
                ...(code === 'budget-exceeded' ? [{ label: 'Add credit, in a new tab', href: 'https://openrouter.ai/settings/credits' },
                                                  { label: 'Use a different key', event: 'key-change' }] : []),
            ] })
        }
        const [title, body] = ERRORS[code] || OTHER
        panel.showError({ title, body, detail, actions: [
            { label: 'Try again', event: 'retry', primary: true },
            ...(key ? [{ label: 'Get a key', event: 'keyguide' }] : []),
        ] })
    }

    /* A way out of a running pass. Whatever it had already produced stays on
       screen, because the honest thing after a stop is what was actually
       finished, not an empty panel. */
    panel.addEventListener('vd:stop', () => {
        if (!live) return
        live.stopped = true
        try { pipeline?.cancel() } catch (e) { console.warn('[voicedebrief] stop:', e) }
        if (onTrial()) {
            if (live.demo) { live = null; return panel.back() }
            return panel.showError({ calm: true, title: 'Stopped',
                body: `${live.got.transcript ? 'What had finished is below. ' : ''}A step that had already been sent to OpenRouter can still be charged. ${LOADED}`,
                actions: [{ label: 'Run it again', event: 'retry', primary: true }] })
        }
        panel.showError({
            title: 'Stopped.',
            body: file
                ? 'Anything finished before you stopped is below. The recording is still loaded, so you can run it again.'
                : 'Anything finished before you stopped is below.',
            actions: file
                ? [{ label: 'Run it again', event: 'retry', primary: true }, { label: 'Start another', event: 'reset' }]
                : [{ label: 'Start another', event: 'reset', primary: true }],
        })
    })

    /* Retry is a fresh run of the same file with the same options, not a resume:
       the pass is one declared workflow and re-entering it half way would mean
       two code paths through the same steps. Re-running is cheap (the quote is
       the same) and it is the behaviour the reader expects from the word.

       After a refused key it asks for the key. It used to send the same one
       again, for as long as somebody was willing to press the button. */
    panel.addEventListener('vd:retry', () => {
        if (!file) return panel.reset()
        const refused = keyFailed
        take(file)
        if (engine?.hasKey() && !refused) return start(options())
        runAfterKey = true
        panel.askForKey(refused ? 'That key was refused. Check it and paste it again.' : '')
    })

    /* ── the key ───────────────────────────────────────────────────────── */

    panel.addEventListener('vd:key-save', async (e) => {
        const { apiKey, kind } = e.detail
        try { await boot } catch (e) { return notLoaded(e) }
        /* Asked before the recording goes anywhere, and before the key is saved:
           a refused one is corrected where it was typed. If OpenRouter cannot be
           asked, the run itself will find out. */
        if (onTrial()) {
            panel.checkingKey(true)
            let no = null
            try {
                const k = await Promise.race([fetchKeyStatus({ apiKey }), new Promise(r => setTimeout(r, 8000))])
                if (typeof k?.limit_remaining === 'number' && k.limit_remaining <= 0) no = 'blocked'
            } catch (x) { if (x?.code === 'key-invalid' || x?.status === 403) no = 'refused' }
            panel.checkingKey(false)
            if (panel.state !== 'key') return                     // they went back while it was being checked
            if (no) return panel.askForKey('', { kind: no, key: apiKey })
        }
        const r = await window.__tool.setApiKey({ apiKey }).catch(() => ({ ok: false }))
        if (!r.ok || !r.present) return panel.askForKey('That key was refused. Check it and paste it again.')
        keyFailed = false
        panel.setKeySaved(true)
        if (kind === 'change' && !runAfterKey) { panel.back(); return panel.say('Key saved') }
        if (runAfterKey) { runAfterKey = false; start(options()) }
    })
    panel.addEventListener('vd:key-change', () => { runAfterKey = false; panel.askForKey('', { kind: 'change', key: engine?.getKey() || '' }) })
    panel.addEventListener('vd:key-clear', async () => {
        try { await boot } catch (e) { return notLoaded(e) }
        await window.__tool.setApiKey({ apiKey: '' })
        panel.setKeySaved(false)
    })
    panel.addEventListener('vd:keyguide', () => { location.href = '/openrouter-key/' })

    /* ── the pass, as it happens ───────────────────────────────────────── */

    const on = (name, fn) => window.addEventListener(name, (e) => fn(e.detail || {}))

    /* THE STEP LIST IS THE TRACE, not a guess. v0.1.0 of the panel advanced its
       own list on completion events, which cannot see a SKIPPED step (translate,
       when the recording is already in the reader's language) — so that row sat
       spinning while later rows ticked, and the panel's account of the run
       disagreed with the run's own. The declared workflow emits its whole trace
       on every transition; that is the only thing worth rendering. */
    on('wa:workflow:started', (d) => {
        // A run nobody pressed a button for: an agent called runPass itself.
        if (!live || live.ended) live = { demo: !!d.trace?.demo, stopped: false, ended: false, got: {} }
        panel.setTrace(d.trace)
    })
    on('wa:workflow:step',    (d) => { if (live) panel.setTrace(d.trace) })
    on('wa:workflow:complete', (d) => { if (live) panel.setTrace(d.trace) })

    // Each artefact goes up the moment it exists, so a long step is something to
    // read through rather than something to stare at.
    const got = (kind, value) => { if (live && value) { live.got[kind] = value; panel.artefact(kind, value) } }
    on('wa:transcript',  (d) => got('transcript', d.text))
    on('wa:translation', (d) => got('translation', d.text))
    on('wa:summary',     (d) => got('summary', d.text))
    on('wa:summary:error', async (d) => { if (live) live.noSummary = await reason(d) })

    on('wa:infographic:started', () => { if (live) panel.picture('drawing') })
    on('wa:infographic', (d) => {
        if (!live) return
        if (d.svg || d.image) got('infographicHtml', d.svg || `<img alt="" src="${d.image}">`)
        else panel.picture('failed')
    })
    on('wa:infographic:error', async (d) => {
        // Left by this page itself, for another run: that one's drawing has not failed.
        if (d.code === 'cancelled') return
        const mine = live
        if (mine) { const why = PICTURE_WHY[await reason(d)]; if (live === mine) panel.picture('failed', why) }
    })
    panel.addEventListener('vd:draw', async () => {
        if (!engine?.hasKey()) return panel.picture('failed', 'It needs your OpenRouter key.')
        try { await window.__tool.redrawInfographic({}) } catch { /* said by the event above */ }
        panel.cost(costText())
    })

    const costText = () => {
        const usd = pipeline?.spentUsd()
        return usd > 0 ? (onTrial() ? pence(usd) : fmtGbp(usd)) : ''
    }

    on('wa:pass:complete', () => {
        if (!live) return
        live.ended = true
        const demo = !!pipeline.trace()?.demo
        panel.showResults({ ...live.got, costText: costText(),
            // A scripted result must never be mistakable for the reader's own
            // recording. The panel stamps it at the top, above the artefacts.
            demo })
        if (onTrial() && !live.got.summary) panel.problem({ title: 'The debrief could not be written',
            body: `The transcript below is complete. ${PICTURE_WHY[live.noSummary] || 'Run it again to have another go.'}`,
            action: { label: 'Run it again', event: 'retry' } })
    })

    /* ── keeping it ────────────────────────────────────────────────────── */

    const CHECK = 'Written by a model, not a stenographer. It can mishear, and it can add words nobody said. ' +
        'Check anything that matters against the audio.'

    function files() {
        const r = pipeline.results() || {}, base = baseName(file?.name), out = []
        const text = (what, words, check) => words && out.push({ what, name: `${base} - ${what}.txt`,
            blob: textFile(plain(words) + (check ? `\n\n${CHECK}` : '')) })
        text('debrief', r.summary)
        // The caveat sits with the transcript, on paper as on screen.
        text('transcript', r.transcript, true)
        text('translation', r.translation, true)
        const pic = pictureFile(r)
        if (pic) out.push({ what: 'infographic', name: `${base} - infographic.${pic.ext}`, blob: pic.blob })
        return { base, out }
    }
    panel.addEventListener('vd:save', async (e) => {
        const { base, out } = files(), one = out.find(f => f.what === e.detail.what)
        const saved = one ? download(one.blob, one.name) : download(await zip(out), `${base} - VoiceDebrief.zip`)
        panel.say(`Saved ${saved.name}`)
    })

    /* The workbench opens with this run in it. The link in Signal's panel said so
       and opened an empty page; now both carry it. */
    async function carry() {
        if (!pipeline?.results()?.transcript || !live) return
        const { stashResult } = await import('./shared/handoff.js')
        await stashResult({ results: pipeline.results(), options: pipeline.options(), trace: pipeline.trace(),
            extraUsd: Math.max(0, (pipeline.spentUsd() || 0) - (pipeline.trace()?.spentUsd || 0)),
            exchanges: await window.__tool.getExchanges({ limit: 100 }), demo: !!pipeline.trace()?.demo, file },
        { from: 'the home page' })
    }
    panel.addEventListener('vd:workbench', async () => {
        try { await carry() } catch (e) {
            console.warn('[voicedebrief] could not carry the result over:', e)
            return panel.problem({ title: 'The result could not be carried over',
                body: 'This browser would not store it. Save the files you need first, then open the workbench from the menu.' })
        }
        location.href = '/app/'
    })
    /* Any link to it on this page: the panel's, the menu's, the footer's. The menu
       and the panel keep theirs in shadow trees, so ask the path, not the target,
       and before anything on the way can stop the click. */
    document.addEventListener('click', (e) => {
        const a = e.composedPath().find(n => n.tagName === 'A' && n.href)
        if (!a || new URL(a.href).pathname !== '/app/' || !pipeline?.results()?.transcript) return
        if (e.metaKey || e.ctrlKey || e.shiftKey) { carry().catch(() => {}); return }
        e.preventDefault()
        carry().catch(() => {}).then(() => { location.href = a.href })
    }, true)

    /* The buttons further down the page that lead to the tool. The link brings
       somebody to it; this opens the file picker or starts the sample when they
       get there. Neither may take away what is already on screen. */
    document.addEventListener('click', (e) => {
        const what = e.composedPath().find(n => n.dataset?.tool)?.dataset.tool   // the footer has its own tree
        if (!what || e.metaKey || e.ctrlKey || e.shiftKey) return
        setTimeout(() => panel.focus())           // after the jump, which takes the focus away
        if (panel.state === 'running') return
        if (what === 'pick') return panel.pick()
        const theirs = live && !live.demo && live.got.transcript
        if (!theirs) return panel.dispatchEvent(new CustomEvent('vd:demo'))
        panel.problem({ title: 'Your last result is still here',
            body: 'Save what you need, then press “Start another” to watch the sample.' })
    })
}


/* The version stamp. It used to be an inline <script> at the foot of the page,
   which the home page's own CSP blocked the moment M3 added one — `script-src
   'self'` with no 'unsafe-inline' (visible in the console as "Executing inline
   script violates…"). Moving it into this module is the fix; loosening the
   policy to print a version number would not have been.

   Signal and the designs on trial have a footer each, so it is written again when
   the design changes. */
let version = ''
const stamp = () => { const el = document.getElementById('site-version'); if (el && version) el.textContent = version }
fetch('/version.txt', { cache: 'no-store' })
    .then(r => (r.ok ? r.text() : 'dev'))
    .then(v => { version = v.trim(); stamp() })
    .catch(() => {})
window.addEventListener('vd:theme-changed', stamp)
