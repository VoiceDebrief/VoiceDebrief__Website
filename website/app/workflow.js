/* workflow.js — the declared-workflow validator, quote and runner (issue 042,
   from the v0.33.56 human brief via dev pack v0.1.21__workflow-state-machine).

   The FORMAT is generic (any DAG of steps with requires/produces/model/budget/
   next/on_failure); the MACHINERY is deliberately minimal — this file validates
   a declaration, quotes its cost, and walks it. No expression language:
   conditions are `options.<flag>` truthiness and nothing else. If a real engine
   is ever needed it grows out of files like standard.json, not out of here.

   Budget semantics (honest — a browser cannot halt a model mid-call):
     - the QUOTE is the budget sum along the path the chosen options select
     - the ENTRY GATE refuses to start a step whose budget no longer fits within
       the path's declared total ('workflow-budget')
     - an OVERRUN (actual > declared for a finished step) is recorded on the
       trace, never silently absorbed */

export const TERMINAL = 'done'
export const KINDS = ['local', 'engine', 'llm-transcribe', 'llm-classify', 'llm-translate', 'llm-text', 'llm-infographic']
export const FAILURE_MODES = ['abort', 'degrade']

/* ── validation ──────────────────────────────────────────────────────────── */

export function validateWorkflow(def) {
    const errors = []
    const err = (m) => errors.push(m)
    if (!def || typeof def !== 'object') return { ok: false, errors: ['not an object'] }
    if (!def.id) err('missing id')
    if (def.schema !== 1) err('schema must be 1')
    if (!def.title) err('missing title')
    if (!Array.isArray(def.steps) || !def.steps.length) err('steps must be a non-empty array')

    const ids = new Set()
    for (const s of def.steps || []) {
        const where = `step ${s.id || '?'}`
        if (!s.id) err('a step is missing an id')
        else if (ids.has(s.id)) err(`duplicate step id: ${s.id}`)
        else ids.add(s.id)
        if (!KINDS.includes(s.kind)) err(`${where}: unknown kind "${s.kind}"`)
        if (!s.label) err(`${where}: missing label`)
        if (!Array.isArray(s.requires) || !Array.isArray(s.produces)) err(`${where}: requires/produces must be arrays`)
        if (typeof s.budget?.usd !== 'number' || s.budget.usd < 0) err(`${where}: budget.usd must be a number >= 0`)
        if (s.kind.startsWith('llm') && !s.model) err(`${where}: llm steps must pin a model (or an options.* reference)`)
        if (!FAILURE_MODES.includes(s.on_failure)) err(`${where}: on_failure must be one of ${FAILURE_MODES.join('/')}`)
        if (!Array.isArray(s.next) || !s.next.length) err(`${where}: next must be a non-empty array`)
        for (const n of s.next || []) {
            if (n.to !== TERMINAL && !(def.steps || []).some(x => x.id === n.to)) err(`${where}: transition to unknown step "${n.to}"`)
            for (const [field, ref] of [['when', n.when], ['quoteWhen', n.quoteWhen]]) {
                if (ref != null && !/^(options|facts)\.[a-zA-Z][\w]*$/.test(ref)) err(`${where}: "${field}" must be an options.<flag> or facts.<name> reference, got "${ref}"`)
            }
            if (n.quoteWhen != null && n.when == null) err(`${where}: "quoteWhen" without "when" — the quote would allow a branch the run cannot take`)
            if (n.quoteWhen != null && !n.quoteWhen.startsWith('options.')) err(`${where}: "quoteWhen" must be an options.<flag> — a quote cannot depend on something only the run discovers`)
        }
        const last = (s.next || []).slice(-1)[0]
        if (last && last.when != null) err(`${where}: the last transition must be unconditional (the declared fallback)`)
    }
    if (!def.start || !ids.has(def.start)) err(`start "${def.start}" is not a declared step`)

    // Reachability: every declared step must be reachable from start, and every
    // path must be able to reach the terminal — an unreachable step is a lie in
    // the declaration, and a dead end is an undeclared outcome.
    if (!errors.length) {
        const byId = Object.fromEntries(def.steps.map(s => [s.id, s]))
        const seen = new Set()
        const walk = (id) => {
            if (id === TERMINAL || seen.has(id)) return
            seen.add(id)
            for (const n of byId[id].next) walk(n.to)
        }
        walk(def.start)
        for (const s of def.steps) if (!seen.has(s.id)) err(`step ${s.id} is unreachable from start`)
        const reachesDone = new Set()
        let grew = true
        while (grew) {
            grew = false
            for (const s of def.steps) {
                if (reachesDone.has(s.id)) continue
                if (s.next.some(n => n.to === TERMINAL || reachesDone.has(n.to))) { reachesDone.add(s.id); grew = true }
            }
        }
        for (const s of def.steps) if (seen.has(s.id) && !reachesDone.has(s.id)) err(`step ${s.id} cannot reach ${TERMINAL}`)
    }
    return { ok: !errors.length, errors }
}

/* ── quoting ─────────────────────────────────────────────────────────────── */

/* Two namespaces, and the difference is the whole reason this is safe.

   `options.x` is a CHOICE the user made before the run, so it is known when we
   quote. `facts.x` is something a step DISCOVERS mid-run — the detected language,
   for instance — so it cannot be known in advance.

   When quoting, a facts condition therefore resolves TRUE: the quote assumes
   every discoverable branch is taken, which makes it a genuine CEILING. At
   runtime the same condition is evaluated against what was actually found, so a
   run can spend LESS than quoted and never more. That asymmetry is the contract
   the price on screen depends on — a fact must never be able to add a step. */
const truthy = (bag, ref, prefix) =>
    !!ref && ref.startsWith(prefix) && !!bag?.[ref.slice(prefix.length)]

const conditionAtQuote = (options, ref) =>
    ref.startsWith('facts.') ? true : truthy(options, ref, 'options.')

/* A transition may declare BOTH, and the two answer different questions:

     "when":      "facts.needsTranslation"   what the RUN decides
     "quoteWhen": "options.translate"        what the PRICE assumes

   Without the second, a branch guarded only by a fact would be priced into every
   quote — including for someone who switched the feature off, who would be shown
   a ceiling containing a step that cannot happen. With it, the quote follows the
   user's choices and the run additionally declines work that turns out to be
   unnecessary. A quote may only ever be an over-estimate. */
const quoteRef = (transition) => transition.quoteWhen ?? transition.when

const conditionAtRun = (options, facts, ref) =>
    ref.startsWith('facts.') ? truthy(facts, ref, 'facts.') : truthy(options, ref, 'options.')

/* The steps the chosen options select, in execution order — the QUOTED path. */
export function pathFor(def, options = {}) {
    const byId = Object.fromEntries(def.steps.map(s => [s.id, s]))
    const path = []
    let id = def.start
    while (id !== TERMINAL) {
        const step = byId[id]
        path.push(step)
        const taken = step.next.find(n => quoteRef(n) == null || conditionAtQuote(options, quoteRef(n)))
        id = taken.to
    }
    return path
}

/* The quotable ceiling for a run with these options — sum of the path's budgets. */
export function pathUsd(def, options = {}) {
    return pathFor(def, options).reduce((t, s) => t + s.budget.usd, 0)
}

/* The absolute ceiling — every step's budget, all options on. */
export function maxUsd(def) {
    return def.steps.reduce((t, s) => t + s.budget.usd, 0)
}

/* ── loading ─────────────────────────────────────────────────────────────── */

export async function loadWorkflow(url) {
    const r = await fetch(url, { cache: 'no-cache' })
    if (!r.ok) throw Object.assign(new Error(`workflow declaration unavailable: ${url}`), { code: 'workflow-missing' })
    const def = await r.json()
    const v = validateWorkflow(def)
    if (!v.ok) throw Object.assign(new Error(`invalid workflow ${url}: ${v.errors.join('; ')}`), { code: 'workflow-invalid' })
    return def
}

/* ── running ─────────────────────────────────────────────────────────────── */

const resolveModel = (step, options) =>
    step.model && step.model.startsWith('options.') ? (options?.[step.model.slice(8)] || null) : (step.model || null)

/* Walk the declaration. `executors` maps step kind → async fn(step, ctx) that
   does the work and returns { costUsd? }. `emit` gets the wa:workflow:* stream;
   the trace is the provenance record (which steps ran, what each cost, which
   path was taken) and is returned alongside being emitted live. */
export async function runWorkflow(def, { options = {}, executors, emit = () => {}, stopped = () => false }) {
    const byId = Object.fromEntries(def.steps.map(s => [s.id, s]))
    /* What the run has DISCOVERED so far. Executors return { facts } and it is
       merged here; `when: "facts.x"` transitions read it. It starts empty, which
       matters: a step that fails to produce its facts leaves them undefined, and
       a declaration must therefore be written so that undefined is the SAFE
       answer (standard.json guards translation on facts.needsTranslation, which
       the classify executor sets to true whenever it is unsure). */
    const facts = {}
    const quote = pathUsd(def, options)
    const trace = {
        workflow: def.id, workflowVersion: def.version, quoteUsd: quote,
        startedAt: Date.now(), spentUsd: 0, status: 'running',
        steps: def.steps.map(s => ({
            id: s.id, label: s.label, model: resolveModel(s, options), budgetUsd: s.budget.usd,
            status: 'pending', costUsd: null, ms: null, overrun: false, error: null,
        })),
    }
    const tstep = (id) => trace.steps.find(t => t.id === id)
    const tell = (id) => emit('wa:workflow:step', { trace, stepId: id })
    emit('wa:workflow:started', { trace })

    // Steps not on the selected path are declared-but-skipped from the outset.
    const onPath = new Set(pathFor(def, options).map(s => s.id))
    for (const t of trace.steps) if (!onPath.has(t.id)) t.status = 'skipped'

    let id = def.start
    try {
        while (id !== TERMINAL) {
            const step = byId[id]
            const t = tstep(id)

            /* Stop means stop. It used to reach the transcription alone, so a run
               stopped while its debrief was being written went on to draw an
               infographic, the dearest step there is. What has already been sent
               cannot be called back, but nothing more goes. */
            if (stopped()) {
                for (const s of trace.steps) if (s.status === 'pending') { s.status = 'skipped'; s.skippedBecause = 'stopped before it ran' }
                trace.stopped = true
                trace.status = 'failed'
                tell(id); emit('wa:workflow:complete', { trace })
                throw Object.assign(new Error('Stopped'), { code: 'cancelled' })
            }

            // The entry gate: a run that has already overrun cannot keep spending.
            if (trace.spentUsd + step.budget.usd > quote + 1e-9) {
                t.status = 'blocked'
                t.error = 'workflow-budget'
                trace.status = 'failed'
                tell(id); emit('wa:workflow:complete', { trace })
                throw Object.assign(new Error(`step ${id} refused: spend so far ($${trace.spentUsd.toFixed(4)}) leaves no room in the declared ceiling ($${quote.toFixed(2)})`), { code: 'workflow-budget' })
            }

            t.status = 'running'
            t.startedAt = Date.now()
            tell(id)
            try {
                const out = (await executors[step.kind](step, { options, facts })) || {}
                if (out.facts) Object.assign(facts, out.facts)
                t.ms = Date.now() - t.startedAt
                t.costUsd = out.costUsd ?? 0
                trace.spentUsd += t.costUsd
                t.overrun = t.costUsd > step.budget.usd + 1e-9
                t.status = 'done'
            } catch (e) {
                t.ms = Date.now() - t.startedAt
                t.error = e.code || e.message || 'error'
                // An answer that could not be used was still paid for.
                if (e?.costUsd) { t.costUsd = e.costUsd; trace.spentUsd += e.costUsd }
                /* A step that degrades may still have something to say about
                   what happens next. classify attaches { needsTranslation: true }
                   to its failure precisely so that losing the metadata cannot
                   silently withhold a translation the user asked for — undefined
                   would read as false, which is the dangerous direction. */
                if (e && e.facts) Object.assign(facts, e.facts)
                if (step.on_failure === 'abort') {
                    t.status = 'failed'
                    trace.status = 'failed'
                    tell(id); emit('wa:workflow:complete', { trace })
                    throw e
                }
                t.status = 'degraded'   // declared: the run continues without this artefact
            }
            tell(id)
            /* Walk on. A transition guarded by a fact that turned out false is
               not taken — and the step it guarded, which the QUOTE included,
               never runs. Record why on that step so the flow panel can say
               "skipped — already in the reader's language" rather than leaving a
               step silently pending. */
            const nexts = step.next
            /* A FACT MAY NEVER ADD A STEP. The quoted path is the ceiling the
               user agreed to, so a transition whose target was not priced is not
               available at runtime however true its condition is — the run falls
               through to the next one. Enforced here rather than left to each
               executor to remember, because forgetting it would let a model's
               answer spend money nobody quoted for. (The entry gate would then
               refuse the step, so the failure was loud rather than silent — but
               "loud crash" is not the behaviour to design for.) */
            const takenIdx = nexts.findIndex(n =>
                (n.to === TERMINAL || onPath.has(n.to)) &&
                (n.when == null || conditionAtRun(options, facts, n.when)))
            for (let i = 0; i < takenIdx; i++) {
                const missed = tstep(nexts[i].to)
                if (missed && missed.status === 'pending') {
                    missed.status = 'skipped'
                    missed.skippedBecause = nexts[i].reason || `${nexts[i].when} was false`
                    tell(nexts[i].to)
                }
            }
            id = nexts[takenIdx].to
        }
        // Anything the run never reached is skipped, not perpetually pending.
        for (const t of trace.steps) if (t.status === 'pending') t.status = 'skipped'
        trace.status = trace.steps.some(s => s.status === 'degraded') ? 'degraded' : 'complete'
    } finally {
        trace.finishedAt = Date.now()
    }
    emit('wa:workflow:complete', { trace })
    return trace
}
