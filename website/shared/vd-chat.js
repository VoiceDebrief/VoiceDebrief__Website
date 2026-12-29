// VoiceDebrief support chat (n8n Chat Trigger + Claude Haiku). Backend: n8n workflow NlKHyqrb7KEdx1EQ.
/* What loads, and when (issue 052). Signal loads the package with the page, as
   it always has. The three designs on trial load it when somebody opens the
   chat: it is 440 KB, nearly twice the rest of the page, and most visits never
   open it. Until then the button in the corner is this file's own, drawn like
   the package's. On a phone there is no button, because it lay across the
   statement of where a recording goes; the menu and the footer link to
   #support-chat, which opens it from anywhere.

   Repaired in every design: Escape closes the window and hands focus back, and
   the send button has a name. */

const PACKAGE = 'https://cdn.jsdelivr.net/npm/@n8n/chat@2.4.2/dist/'
const onTrial = () => document.documentElement.hasAttribute('data-vd-trial')

const settings = () => ({
    webhookUrl: 'https://n8n.itwithus.com/webhook/36e75f25-36dd-4a69-89bc-ff9bf853c82b/chat',
    mode: 'window',
    loadPreviousSession: false,
    showWelcomeScreen: false,
    defaultLanguage: 'en',
    initialMessages: [
        'Hi! I am the VoiceDebrief assistant. Ask me how it works, what it costs, or how to get started.',
        (onTrial() ? 'What you type here goes to an outside AI service, which writes the answers. ' : '') +
            'Please do not share personal or sensitive information here.'
    ],
    i18n: {
        en: {
            title: 'VoiceDebrief',
            subtitle: 'Questions? Ask here.',
            footer: '',
            getStarted: 'New conversation',
            inputPlaceholder: 'Type your question...',
            closeButtonTooltip: 'Close'
        }
    }
})

/* The package's own stylesheet goes where the page used to link it: before the
   page's rules, which have to win ties with it. */
const sheet = () => new Promise((ok, no) => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: PACKAGE + 'style.css', onload: ok, onerror: () => { link.remove(); no(new Error('style.css')) } })
    const before = document.querySelector('link[href="/vd-tokens.css"]')
    before ? before.after(link) : document.head.prepend(link)
})

const once = (selector) => new Promise((found) => {
    const now = document.querySelector(selector)
    if (now) return found(now)
    const watch = new MutationObserver(() => {
        const el = document.querySelector(selector)
        if (el) { watch.disconnect(); found(el) }
    })
    watch.observe(document.body, { childList: true, subtree: true })
})

let loading = null, tries = 0
const load = () => loading ??= (async () => {
    // A browser remembers a module it could not fetch, so a second go asks for another address.
    const from = PACKAGE + 'chat.bundle.es.js' + (tries++ ? `?again=${tries}` : '')
    const [{ createChat }] = await Promise.all([import(from), sheet()])
    createChat(settings())
    const toggle = await once('.chat-window-toggle')
    wire(toggle)
    launcher?.remove(); launcher = null
    return toggle
})().catch((e) => { loading = null; throw e })

// Accessibility: the package's launcher is a plain <div> with a click handler.
// Give it a role, a tab stop, a label that follows its state, and Enter/Space.
const isOpen = (toggle) => toggle.parentElement?.querySelector(':scope > .chat-window')?.style.display !== 'none'
const wire = (toggle) => {
    if (toggle.dataset.vdWired) return
    toggle.dataset.vdWired = '1'
    toggle.setAttribute('role', 'button')
    toggle.setAttribute('tabindex', '0')
    toggle.setAttribute('aria-label', 'Open support chat')
    toggle.setAttribute('aria-expanded', 'false')
    toggle.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle.click() }
    })
    const panel = toggle.parentElement?.querySelector(':scope > .chat-window')
    if (!panel) return
    let was = false
    const sync = () => {
        const open = isOpen(toggle)
        toggle.setAttribute('aria-expanded', String(open))
        toggle.setAttribute('aria-label', open ? 'Close support chat' : 'Open support chat')
        if (was && !open) home(toggle)
        was = open
    }
    sync()
    new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['style'] })

    const name = () => panel.querySelector('.chat-input-send-button:not([aria-label])')?.setAttribute('aria-label', 'Send')
    name()
    new MutationObserver(name).observe(panel, { childList: true, subtree: true })
    toggle.parentElement.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen(toggle)) toggle.click()
    })
}

/* Closed, the window leaves the keyboard nowhere. Back to whatever opened it if
   that is still on screen, then to the button in the corner, then, on a phone,
   to the menu it was opened from. */
const home = (toggle) => {
    const menu = document.querySelector('wa-site-nav')?.shadowRoot?.querySelector('.burger')
    const back = [opener, toggle, menu].find((el) => el?.isConnected && el.getClientRects().length)
    opener = null
    back?.focus({ preventScroll: true })
}

/* ── opened on request ───────────────────────────────────────────────────── */

let launcher = null, note = null, opener = null

function say(text, role = 'status') {
    note?.remove(); note = null
    if (!text || !onTrial()) return
    note = Object.assign(document.createElement('p'), { className: 'vd-chat-note', textContent: text })
    note.setAttribute('role', role)
    document.body.append(note)
}

async function open(from) {
    opener = from || null
    launcher?.setAttribute('aria-busy', 'true')
    if (!document.querySelector('.chat-window-toggle')) say('Opening the support chat')
    try {
        const toggle = await load()
        say('')
        if (!isOpen(toggle)) toggle.click()
        /* To the text field with a mouse and keyboard. On a phone that would raise
           the keyboard over the first message, so the button that closes it. */
        const field = matchMedia('(hover: hover)').matches && await once('.chat-window textarea')
        setTimeout(() => (field || toggle).focus({ preventScroll: true }), 60)
    } catch (e) {
        console.warn('[voicedebrief] the support chat did not load:', e)
        say('The support chat didn’t load. Check your connection, then try again.', 'alert')
        const mine = note
        setTimeout(() => { if (note === mine) say('') }, 9000)
    }
    launcher?.removeAttribute('aria-busy')
}

function lazily() {
    if (launcher || document.querySelector('.chat-window-toggle')) return
    launcher = Object.assign(document.createElement('button'), { type: 'button', className: 'vd-chat' })
    launcher.setAttribute('aria-label', 'Open support chat')
    launcher.addEventListener('click', () => { if (launcher?.getAttribute('aria-busy') !== 'true') open() })
    document.body.append(launcher)
}

const asked = () => {
    if (location.hash !== '#support-chat') return
    // Taken off the address, so that the same link works a second time.
    history.replaceState(history.state, '', location.pathname + location.search)
    let from = document.activeElement
    while (from?.shadowRoot?.activeElement) from = from.shadowRoot.activeElement
    open(from === document.body ? null : from)
}

const start = () => {
    if (launcher) launcher.hidden = !onTrial()        // Signal has no style for it, and waits for the package's
    onTrial() ? lazily() : load().catch(() => {})
}
start()
asked()
window.addEventListener('hashchange', asked)
window.addEventListener('vd:theme-changed', start)
