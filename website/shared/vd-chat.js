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
