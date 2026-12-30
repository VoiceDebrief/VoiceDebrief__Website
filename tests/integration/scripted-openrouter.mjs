/* A scripted OpenRouter that can also misbehave (issue 052).

   The one in ../qa-to-docs answers every request correctly, which is what
   screenshots need. The journeys need the other days too: a refused key, an empty
   account, a drawing that never comes, an answer that takes its time. Every
   request is written down in the list this returns, because the question behind
   most of these tests is what was sent, and what was not.

   `say` may be changed while a page is running:
     key(k)         → the status a key gets, 200 unless it says otherwise
     status.STEP    → the status one step gets
     wait.STEP      → how long that step takes, in ms
     transcript(n)  → what the nth recording says
     summary        → what the debrief says, DEBRIEF unless it says otherwise
     picture        → 'image' (the default), 'none' or '404' */

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS' }
const JSON_HEADERS = { ...CORS, 'content-type': 'application/json' }
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAIAAABPmPnhAAAAFUlEQVR4nGNk4DrIgBsw4ZEbwdIAWJAAy5PDFRUAAAAASUVORK5CYII='
const MESSAGE = { 401: 'User not found.', 402: 'Insufficient credits', 404: 'No endpoints found', 429: 'Rate limited' }

/** What each step is said to have cost, in USD. */
export const COST = { transcribe: 0.004, classify: 0.001, summary: 0.003, picture: 0.07 }
export const DEBRIEF = '## Key points\n- **Contract:** 60 days, not 30\n- A *second* point\n\n## To do\n- Reply before Friday'

const stepOf = (q, all) =>
    q.stream || /image/.test(q.model) ? 'picture'
        : all.includes('Transcribe the following audio') ? 'transcribe'
            : /returning metadata about it/i.test(all) ? 'classify'
                : all.includes('Write a summary document') ? 'summary' : 'chat'

export async function scriptedOpenRouter (page, say = {}) {
    const log = []
    let recordings = 0
    await page.route('https://openrouter.ai/**', async (route) => {
        const request = route.request()
        // The page may have moved on while an answer was being waited for.
        const answer = (o) => route.fulfill(o).catch(() => {})
        const refuse = (status) => answer({ status, headers: JSON_HEADERS,
            body: JSON.stringify({ error: { message: MESSAGE[status] || 'Refused', code: status } }) })
        const pause = (ms) => new Promise(r => setTimeout(r, ms || 0))
        if (request.method() === 'OPTIONS') return answer({ status: 204, headers: CORS })

        const key = (request.headers().authorization || '').replace('Bearer ', '')
        const keyStatus = say.key ? say.key(key) : 200
        const { pathname } = new URL(request.url())
        if (!pathname.includes('/chat/completions')) {
            log.push({ step: pathname.replace('/api/v1', ''), key })
            return keyStatus === 200 ? answer({ status: 200, headers: JSON_HEADERS, body: '{"data":{}}' }) : refuse(keyStatus)
        }

        const q = JSON.parse(request.postData() || '{}'), all = JSON.stringify(q.messages || []), step = stepOf(q, all)
        log.push({ step, key, model: q.model, text: all })
        await pause(say.wait?.[step])
        const status = say.status?.[step] || keyStatus
        if (status !== 200) return refuse(status)

        const usage = { prompt_tokens: 40, completion_tokens: 20, cost: COST[step] ?? 0.001 }
        if (step === 'picture') {
            if (say.picture === '404') return refuse(404)
            const delta = say.picture === 'none' ? { content: 'I cannot draw.' }
                : { content: '', images: [{ type: 'image_url', image_url: { url: PNG } }] }
            const chunk = (o) => `data: ${JSON.stringify({ id: 'gen-picture', ...o })}\n\n`
            return answer({ status: 200, headers: { ...CORS, 'content-type': 'text/event-stream' },
                body: chunk({ choices: [{ delta }] }) + chunk({ choices: [{ delta: {}, finish_reason: 'stop' }], usage }) + 'data: [DONE]\n\n' })
        }
        const content = {
            transcribe: () => (say.transcript ? say.transcript(++recordings) : 'This is me recording a voice memo.'),
            classify: () => JSON.stringify({ language: { code: 'en', name: 'English', confidence: 0.97 }, topics: ['test'],
                register: 'casual', sentiment: 'neutral', urgency: 'low', signals: [], summaryLine: 'A test' }),
            summary: () => say.summary || DEBRIEF,
            chat: () => 'An answer.',
        }[step]()
        return answer({ status: 200, headers: JSON_HEADERS, body: JSON.stringify({ id: `gen-${step}-${log.length}`,
            choices: [{ message: { role: 'assistant', content }, finish_reason: 'stop' }], usage }) })
    })
    return log
}
