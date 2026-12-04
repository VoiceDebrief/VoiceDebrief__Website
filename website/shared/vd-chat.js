// VoiceDebrief support chat (n8n Chat Trigger + Claude Haiku). Backend: n8n workflow NlKHyqrb7KEdx1EQ.
import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat@2.4.2/dist/chat.bundle.es.js'

createChat({
    webhookUrl: 'https://n8n.itwithus.com/webhook/36e75f25-36dd-4a69-89bc-ff9bf853c82b/chat',
    mode: 'window',
    loadPreviousSession: false,
    showWelcomeScreen: false,
    defaultLanguage: 'en',
    initialMessages: [
        'Hi! I am the VoiceDebrief assistant. Ask me how it works, what it costs, or how to get started.',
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

// Accessibility: the package's launcher is a plain <div> with a click handler.
// Give it a role, a tab stop, a label that follows its state, and Enter/Space.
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
    const sync = () => {
        const open = panel.style.display !== 'none'
        toggle.setAttribute('aria-expanded', String(open))
        toggle.setAttribute('aria-label', open ? 'Close support chat' : 'Open support chat')
    }
    sync()
    new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['style'] })
}

const found = document.querySelector('.chat-window-toggle')
if (found) wire(found)
else {
    const watch = new MutationObserver(() => {
        const t = document.querySelector('.chat-window-toggle')
        if (t) { watch.disconnect(); wire(t) }
    })
    watch.observe(document.body, { childList: true, subtree: true })
}
