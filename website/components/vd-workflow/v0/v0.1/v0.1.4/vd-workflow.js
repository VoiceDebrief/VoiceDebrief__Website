/* vd-workflow v0.1.4 — the panel from the design pack (issue 060, M3).

   v0.1.4 gives the three designs on trial the tool the audit asked for (issue
   052), and repairs what was untrue in every design.

   Repaired everywhere, Signal included:

   - "Drawing it now" showed whenever there was no picture, including after the
     drawing had failed. It shows while something is being drawn, and says so
     when nothing came back.
   - with nothing finished there are no tabs and no "Copy debrief". After a
     refused key the panel offered to copy a debrief that did not exist.
   - after Stop, the step that was stopped says so. It was left running, or
     called a failure.
   - the seconds beside a step are that step's. They counted from the start of
     the run.
   - a recording dropped onto a finished demo kept the demo's stamp, which told
     the reader that nothing had been sent anywhere while theirs was being sent.
   - the file picker has a name a screen reader can say.
   - arrow keys move between the tabs, as a screen reader says they will.
   - no lookbehind in a regular expression. Safari could not read one until 16.4,
     and it fails the whole module, so on an older iPhone there was no tool.

   On trial only (markedup, copies, reply). Signal renders exactly as v0.1.3 did:

   - a refused key can be corrected where it was refused. The recording stays
     loaded, the guide opens in a tab of its own, and there is a way back
   - the infographic is off until somebody asks for it, before the run or after
   - every result can be copied or saved, and the finished run can be carried to
     the workbench instead of opening an empty one
   - a file is looked at when it arrives, not after the key
   - only what changed is redrawn. Rebuilding the panel on every step dropped a
     keyboard's place and whatever the reader had selected in the transcript
   - the rest of the page can ask for a recording (pick) and bring the keyboard
     here (focus), so a button further down is not only a jump to the top
   - on a phone, waiting for a recording takes little enough room for the whole
     statement to be on the first screen

   Rules 1 to 3 below hold in both. The two statements are the same constants.

   v0.1.3 lets a page LAY OUT the panel without being able to change what it says
   or does (issue 052, the design trial). Two additions and nothing else:

   - ten `part` names, on the pieces a design may place or size: panel, head,
     stamp, body, routing, caveat, drop, drop-actions, try-sample, try-demo.
     Colour, type and corners already came from --vd-*; arrangement had no way in.
   - small labels read --vd-caps, --vd-track and --vd-lbl, so they follow a design
     that sets labels in sentence case, at a size sentence case can be read at.

   With no page styling the parts, and those three tokens at their defaults, this
   renders exactly as v0.1.2 did. Rules 1 to 3 below are not for a design to
   trade: a page may put the statement or the caveat beside the body, never away
   from it.

   v0.1.2 makes the infographic a REAL tab that exists while it is drawn, not a
   pane that appears at the end (Dinis, from QA: "the infographic is still not
   working … the request to create the infographic is not made").

   The cause was one line in home.js: it handed the pipeline a mount that was
   `document.createElement('div')` and never attached. The infographic renderer
   appends `<sg-llm-request>` into that mount and waits for it — and a custom
   element in a DETACHED tree never upgrades, so the element never connected,
   never called anything, and the step sat at "running" with no network request
   behind it. Eighty-six seconds of nothing, which is what the screenshot shows.

   The fix belongs here rather than only there: the mount is now SLOTTED into the
   infographic pane. It lives in the page's light DOM — so it is connected, and
   stays connected across the panel's re-renders, which innerHTML would otherwise
   destroy mid-draw — and it is rendered where the drawing should be seen. An
   image model takes 60–90 seconds; watching it arrive is the difference between
   a slow step and a broken one.

   v0.1.1 fixes a running state that could not tell the truth and gave no way out
   (Dinis, from QA, with a screenshot showing "Translating…" still spinning while
   "Writing the debrief" had already ticked).

   Three changes, one cause. v0.1.0 kept its OWN list of steps and advanced it by
   guessing — mark one done, promote the next. The run does not work like that:
   a step can be SKIPPED (translate, when the recording is already in the
   reader's language), DEGRADED (it failed but the pass carried on), or BLOCKED
   (the budget gate stopped it), and none of those emit the completion event the
   guess was waiting for. So the row sat spinning for something that had already
   been decided against, and the panel's account of the run disagreed with the
   run's own.

   1. THE STEP LIST IS THE TRACE. `setTrace()` renders whatever the declared
      workflow says, statuses and all, including the ones a guess cannot infer.
      There is now one source for what happened, and it is the executing one.
   2. ARTEFACTS APPEAR AS THEY ARRIVE, not at the end. The transcript is readable
      while the infographic is still drawing — an image model takes 60–90s, which
      is long enough that a panel showing nothing looks broken. The caveat follows
      the transcript rather than the state, because rule 3 is about what exists on
      screen, not about which state we are in.
   3. THERE IS A WAY OUT. Stop cancels the pass; a failed or degraded run offers
      retry. A machine that only moves forwards is one a person cannot leave.

   Every running row carries its own elapsed seconds, so "slow" and "stuck" stop
   looking the same.

   One recording in, four artefacts out, on the home page. It owns the state
   machine in `04-states.md`:

     empty ─drop/pick─► ready ─run─► [key held?] ─no─► key ─saved─► running ─► results
       ▲                  │              │yes                          │
       └─── remove ───────┘              └──────────────────────────────┘
       ◄──────────────── start another ──────────────────────────────────┘

   Three rules from the design that must not be traded away later:

   1. THE KEY IS NEVER ASKED FOR BEFORE RUN. A stranger can load a recording, set
      both options and read the quoted maximum without meeting a password field.
      The `key` state is reachable only from `run`, never from load.
   2. THE ROUTING STATEMENT IS WELDED TO THE PANEL — same border, no gap, present
      in every pre-result state, at body size, and NOT styled as a warning. No
      amber, no icon: framing integrity as a hazard invites the reader to dismiss
      it. Do not move it to a footer, a tooltip or below the fold to improve
      conversion.
   3. THE CAVEAT SITS WITH THE TRANSCRIPT, and only once a transcript exists. A
      transcript looks authoritative in a way a debrief does not, so the caveat
      belongs where that impression is created — and before any result exists it
      would read as boilerplate and be scrolled past.

   Deliberately dependency-free: no SgComponent, no imports, no fetches. It must
   render on a page that never reaches the engine origin, and must not fail with
   it — the home page's first screen cannot depend on a third party answering.
   The page module (home.js) owns the engine and drives this through its API.

   Colour is read from --vd-* on :root and inherits through the shadow boundary;
   every var() keeps a literal fallback so the component still renders standalone
   in a harness that loads no sheet.

   Drive it:
     el.setFile({name, bytes})        → ready
     el.setQuote('£0.24', {plain, more})  the maximum, shown before anything runs
     el.askForKey(message, {kind,key})  → key       (only from a run attempt)
     el.startRun([{id,label}, …], {infographic})  → running (the declared path)
     el.setTrace(trace)               the executing truth: statuses, cost, ms
     el.artefact(kind, value)         show one as soon as it exists
     el.showResults({...})            → results
     el.showError({title, body, detail, actions:[{label,event}]})
     el.reset()                       → empty
     On trial also: problem · setKeySaved · checkingKey · picture · cost · back · say
                    · pick · focus
   Listen:
     vd:file {file} · vd:sample · vd:demo · vd:run {translate,infographic}
     vd:key-save {apiKey} · vd:reset · vd:state {state} · vd:option {…}
     vd:stop · vd:retry
     On trial also: vd:key-clear · vd:key-change · vd:back · vd:draw
     vd:save {what} · vd:workbench
*/

const STATES = ['empty', 'ready', 'key', 'running', 'results', 'error']

const STATE_LABEL = {
    empty:   'Ready for a recording',
    ready:   'File loaded — not sent anywhere yet',
    key:     'Needs your OpenRouter key',
    running: 'Running one pass',
    results: 'Done — nothing stored',
    error:   'That did not work',
}

const ROUTING_HTML =
    'Your audio leaves this browser once, to <strong>OpenRouter</strong>, which hands it to ' +
    'whichever model provider it picks. <strong>We do not know which provider gets your ' +
    'recording, and we have no control over what they do with it.</strong> We store nothing — ' +
    'there is no server of ours in the path. Don’t send anything you wouldn’t hand to a stranger.'

const CAVEAT_HTML =
    '<strong>Written by a model, not a stenographer.</strong> It can mishear, and it can add ' +
    'words nobody said. Check anything that matters against the audio.'

/* Which tab an arrow key asks for, or undefined when it is another key. */
const besideTab = (key, at, of) => ({ ArrowRight: (at + 1) % of, ArrowLeft: (at - 1 + of) % of, Home: 0, End: of - 1 })[key]

const PICKER = `<input type="file" accept="audio/*,.opus,.ogg,.m4a,.mp3,.wav,.aac,.flac"
    aria-label="Choose a recording" data-el="file">`

const CSS = `
:host{display:block;
  font-family:var(--vd-font,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif)}
*{box-sizing:border-box}
.panel{border:1px solid var(--vd-L,#D8E1E9);border-radius:var(--vd-r-panel,18px);
  background:var(--vd-c,#fff);overflow:hidden;box-shadow:0 18px 44px var(--vd-sh,rgba(11,27,43,.09))}
.head{display:flex;align-items:center;gap:10px;padding:14px 20px;
  border-bottom:1px solid var(--vd-l,#E3E9EF);background:var(--vd-b,#F8FAFC)}
.head .dot{width:8px;height:8px;border-radius:50%;background:var(--vd-a,#0E9E72);flex:none}
.head .state{font-size:calc(var(--vd-lbl,1)*.72rem);letter-spacing:calc(var(--vd-track,1)*.1em);text-transform:var(--vd-caps,uppercase);font-weight:600;
  color:var(--vd-m,#6B7F94)}
.head .restart{margin-left:auto}
.body{padding:26px 24px}

button{font:inherit;cursor:pointer}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font-size:.94rem;
  font-weight:600;padding:12px 20px;min-height:44px;border-radius:var(--vd-r-ctl,10px);
  border:1px solid transparent;text-decoration:none}
.btn-primary{background:var(--vd-a,#0E9E72);color:var(--vd-ai,#fff);border-color:var(--vd-a,#0E9E72)}
.btn-primary:hover:not(:disabled){background:var(--vd-at,#0A7D5A);border-color:var(--vd-at,#0A7D5A)}
.btn-primary:disabled{background:var(--vd-off,#EDF1F5);color:var(--vd-offi,#8697A8);
  border-color:var(--vd-off,#EDF1F5);cursor:not-allowed}
.btn-quiet{background:var(--vd-c,#fff);border-color:var(--vd-L,#D8E1E9);color:var(--vd-i,#0B1B2B)}
.btn-quiet:hover{border-color:var(--vd-a,#0E9E72)}
.btn-sm{font-size:.8rem;padding:6px 12px;min-height:32px}
.link{background:none;border:0;padding:0;color:var(--vd-at,#0A7D5A);text-decoration:underline;
  text-underline-offset:3px;font-size:inherit}
.link:hover{color:var(--vd-i,#0B1B2B)}
a{color:var(--vd-at,#0A7D5A);text-decoration:underline;text-underline-offset:3px}
:focus-visible{outline:2px solid var(--vd-a,#0E9E72);outline-offset:2px;border-radius:3px}

/* empty */
.drop{border:2px dashed var(--vd-tl,#9FD8C4);background:var(--vd-tn,#F2FBF7);
  border-radius:var(--vd-r-card,13px);padding:44px 28px;text-align:center}
:host(.dragover) .drop{background:var(--vd-c,#fff);border-color:var(--vd-a,#0E9E72)}
.drop h3{margin:0;font-size:1.4rem;font-weight:700;letter-spacing:-.02em;color:var(--vd-i,#0B1B2B)}
.drop p{margin:10px 0 0;font-size:.94rem;color:var(--vd-t,#45596E)}
.drop .row{margin-top:26px;display:flex;justify-content:center;gap:12px;flex-wrap:wrap}
input[type=file]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}

/* ready */
.file{display:flex;align-items:center;gap:14px;border:1px solid var(--vd-l,#E3E9EF);
  background:var(--vd-b,#F8FAFC);border-radius:var(--vd-r-card,13px);padding:14px 16px}
.file .name{font-size:.94rem;font-weight:600;color:var(--vd-i,#0B1B2B);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.file .meta{font-size:.8rem;color:var(--vd-m,#6B7F94);margin-top:2px}
.file .grow{min-width:0;flex:1}
.local{font-size:.8rem;color:var(--vd-at,#0A7D5A);margin-top:10px}
.opts{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.opt{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--vd-L,#D8E1E9);
  background:var(--vd-c,#fff);border-radius:var(--vd-r-chip,999px);padding:9px 16px;
  font-size:.86rem;color:var(--vd-t,#45596E);cursor:pointer;min-height:40px}
.opt input{accent-color:var(--vd-a,#0E9E72);width:16px;height:16px}
.opt.on{border-color:var(--vd-tl,#9FD8C4);background:var(--vd-tn,#F2FBF7);color:var(--vd-ti,#204738)}
.runrow{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:20px}
.quote{font-size:.83rem;color:var(--vd-m,#6B7F94)}
.quote b{color:var(--vd-i,#0B1B2B)}
.billing{font-size:.78rem;color:var(--vd-m,#6B7F94);margin-top:8px}

/* key */
.key h3{margin:0;font-size:1.06rem;color:var(--vd-i,#0B1B2B)}
.key p{margin:8px 0 0;font-size:.9rem;color:var(--vd-t,#45596E)}
.keyrow{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}
label.kl{display:block;font-size:calc(var(--vd-lbl,1)*.7rem);font-weight:700;letter-spacing:calc(var(--vd-track,1)*.09em);text-transform:var(--vd-caps,uppercase);
  color:var(--vd-m,#6B7F94);margin-top:16px}
input[type=password]{flex:1;min-width:220px;font:inherit;font-size:1rem;padding:11px 14px;
  border:1px solid var(--vd-L,#D8E1E9);border-radius:var(--vd-r-ctl,10px);
  background:var(--vd-c,#fff);color:var(--vd-i,#0B1B2B)}
.hint{font-size:.8rem;color:var(--vd-m,#6B7F94);margin-top:10px}

/* running */
.bar{height:6px;border-radius:999px;background:var(--vd-off,#EDF1F5);overflow:hidden}
.bar i{display:block;height:100%;background:var(--vd-a,#0E9E72);transition:width .3s}
.steps{list-style:none;margin:18px 0 0;padding:0;display:flex;flex-direction:column;gap:10px}
.steps li{display:flex;align-items:center;gap:10px;font-size:.9rem;color:var(--vd-m,#6B7F94)}
.steps li .mark{width:18px;height:18px;border-radius:50%;border:1px solid var(--vd-L,#D8E1E9);
  display:inline-flex;align-items:center;justify-content:center;font-size:.65rem;flex:none}
.steps li[data-status=now]{color:var(--vd-i,#0B1B2B);font-weight:600}
.steps li[data-status=now] .mark{border-color:var(--vd-a,#0E9E72)}
.steps li[data-status=done]{color:var(--vd-t,#45596E)}
.steps li[data-status=done] .mark{background:var(--vd-a,#0E9E72);color:var(--vd-ai,#fff);
  border-color:var(--vd-a,#0E9E72)}
.steps li[data-status=failed] .mark,.steps li[data-status=blocked] .mark{
  border-color:var(--vd-e,#C0392B);color:var(--vd-e,#C0392B)}
.steps li[data-status=skipped]{color:var(--vd-f,#8697A8)}
.steps li[data-status=skipped] .mark{border-style:dashed}
.steps li[data-status=degraded] .mark{border-color:var(--vd-wl,#DFA100);color:var(--vd-wi,#6E5000)}
.steps li .grow{flex:1;min-width:0}
.steps li .why{color:var(--vd-m,#6B7F94);font-weight:400}
.steps li .secs{font-variant-numeric:tabular-nums;font-size:.78rem;color:var(--vd-m,#6B7F94);flex:none}
.pane .drawing{font-size:.85rem;color:var(--vd-m,#6B7F94);margin-top:10px}
.pane ::slotted(*){display:block;max-width:100%}
.arts{margin-top:22px;border-top:1px solid var(--vd-l,#E3E9EF);padding-top:6px}
.record{margin-top:18px;border-top:1px solid var(--vd-l,#E3E9EF);padding-top:12px}
.record summary{font-size:.83rem;color:var(--vd-m,#6B7F94);cursor:pointer}
.record summary:hover{color:var(--vd-i,#0B1B2B)}
.record .steps{margin-top:12px}

/* results */
.tabs{display:flex;gap:4px;flex-wrap:wrap;border-bottom:1px solid var(--vd-l,#E3E9EF)}
.tabs button{background:none;border:0;border-bottom:2px solid transparent;padding:9px 12px;
  font-size:.88rem;color:var(--vd-m,#6B7F94)}
.tabs button[aria-selected=true]{color:var(--vd-i,#0B1B2B);font-weight:600;
  border-bottom-color:var(--vd-a,#0E9E72)}
.pane{padding-top:16px;font-size:.94rem;line-height:1.6;color:var(--vd-t,#45596E);
  overflow-wrap:anywhere;max-height:420px;overflow:auto}
.pane h4{font-size:calc(var(--vd-lbl,1)*.83rem);font-weight:700;letter-spacing:calc(var(--vd-track,1)*.06em);text-transform:var(--vd-caps,uppercase);
  color:var(--vd-i,#0B1B2B);margin:18px 0 8px}
.pane h4:first-child{margin-top:0}
.pane p{margin:0 0 10px}
.pane ul,.pane ol{margin:0 0 12px;padding-left:20px}
.pane li{margin-bottom:6px}
.pane strong{color:var(--vd-i,#0B1B2B)}
.pane[hidden]{display:none}
.pane img,.pane svg{max-width:100%;height:auto;white-space:normal}
.resfoot{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:16px;
  border-top:1px solid var(--vd-l,#E3E9EF);padding-top:14px}
.cost{font-size:.83rem;color:var(--vd-m,#6B7F94);margin-left:auto}
.cost b{color:var(--vd-i,#0B1B2B)}

/* the welded statements */
.honesty{border-top:1px solid var(--vd-tl,#9FD8C4);background:var(--vd-tn,#F2FBF7);padding:18px 24px}
.honesty .eyebrow{font-size:calc(var(--vd-lbl,1)*.69rem);letter-spacing:calc(var(--vd-track,1)*.12em);text-transform:var(--vd-caps,uppercase);font-weight:600;
  color:var(--vd-at,#0A7D5A)}
.honesty p{margin:7px 0 0;font-size:.94rem;line-height:1.55;color:var(--vd-ti,#204738)}
.honesty strong{font-weight:700}
/* The ONLY place the design uses the warning pair. */
.caveat{border-top:1px solid var(--vd-wl,#DFA100);background:var(--vd-wb,#FFF8E8);padding:16px 24px;
  font-size:.88rem;line-height:1.55;color:var(--vd-wi,#6E5000)}
.caveat strong{color:var(--vd-ws,#513A00)}

/* A demo result must never be mistakable for the reader's own recording, so the
   stamp goes at the TOP of the panel, above the artefacts, not in a footnote. */
.demo{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 24px;
  background:var(--vd-tn,#F2FBF7);border-bottom:1px solid var(--vd-tl,#9FD8C4);
  font-size:.83rem;color:var(--vd-ti,#204738)}
.demo .tag{font-size:.62rem;font-weight:700;letter-spacing:.1em;padding:2px 7px;
  border-radius:4px;background:var(--vd-a,#0E9E72);color:var(--vd-ai,#fff)}

/* error — never colour alone: there is always the word, and the next action */
.err{border:1px solid var(--vd-e,#C0392B);border-radius:var(--vd-r-card,13px);padding:18px 20px}
.err h3{margin:0;font-size:1rem;color:var(--vd-e,#C0392B)}
.err p{margin:8px 0 0;font-size:.9rem;color:var(--vd-t,#45596E)}
.err .detail{font-family:var(--vd-font-mono,ui-monospace,Menlo,monospace);font-size:.75rem;
  color:var(--vd-m,#6B7F94);margin-top:10px}
.err .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}

@media (max-width:620px){
  .body{padding:20px 16px}
  .honesty,.caveat{padding:16px}
  .runrow .btn{width:100%;min-height:52px}   /* phone: full width, 52px (design) */
}
`

/* ── the three designs on trial ─────────────────────────────────────────────
   Their colours, type and corners arrive through the same --vd-* names; how each
   one arranges the parts is in website/home-designs.css. This is what is common
   to all three. Which designs they are is in vd-theme.js, which marks the page. */
const onTrial = () => document.documentElement.hasAttribute('data-vd-trial')

const TRIAL_CSS = `
.trial [hidden]{display:none}
.trial input[type=file]{left:0;top:0}
.trial .head .state{font-size:.95rem;outline:0}
.trial .head .state.done{font-size:1.12rem;font-weight:700;color:var(--vd-i)}
.trial .head .state{min-width:0}
.trial .headacts{margin-left:auto;flex:none}
.trial .btn{white-space:nowrap}
.trial .wide{white-space:normal}
.trial .phone{display:none}
.trial .btn-quiet{background:none}
.trial .btn[aria-disabled=true]{background:var(--vd-off);color:var(--vd-t);border-color:var(--vd-off);cursor:progress}
.trial .wide{width:100%;margin-top:14px}
.trial .small{max-width:64ch;margin:10px 0 0;font-size:.86rem;line-height:1.5;color:var(--vd-t)}
.trial h3{margin:0;font-size:1.22rem;line-height:1.25;font-weight:700;letter-spacing:-.01em;color:var(--vd-i)}
.trial .link{padding:3px 0;text-align:left}
.trial .drop .row{align-items:center}
.trial .drop p{text-wrap:balance}
.trial .nokey{font-size:.92rem;color:var(--vd-t)}
.trial .also{margin:14px 0 0;text-align:center;font-size:.9rem;color:var(--vd-t)}
.trial .problem{margin:0 0 16px;padding:14px 16px;border:1px solid var(--vd-e);border-radius:var(--vd-r-card)}
.trial .problem b{display:block;color:var(--vd-e)}
.trial .problem p{margin:4px 0 0;font-size:.92rem;line-height:1.5;color:var(--vd-t)}
.trial .file .wave{width:26px;height:22px;flex:none;color:var(--vd-a)}
.trial .file .name{display:block}
.trial .file .still{flex:none;font-size:.86rem;font-weight:600;color:var(--vd-at)}
.trial .opts{display:block;margin-top:16px}
.trial .opt{display:flex;border:0;background:none;padding:7px 0;min-height:44px;gap:12px;font-size:.96rem;color:var(--vd-i)}
.trial .opt.on{background:none;color:var(--vd-i)}
.trial .opt input{width:20px;height:20px;flex:none;margin:0}
.trial .opt i{font-style:normal;color:var(--vd-t)}
.trial .runrow{margin-top:14px;gap:12px 16px}
.trial .runrow .btn-primary{min-width:132px}
.trial .quote{font-size:.96rem;color:var(--vd-t)}
.trial .billing{font-size:.86rem;line-height:1.5;color:var(--vd-t);margin:12px 0 0}
.trial .key{margin-top:20px}
.trial .key.no h3{color:var(--vd-e)}
.trial .key p{font-size:.95rem;line-height:1.5}
.trial label.kl{font-size:.92rem;color:var(--vd-i);margin-top:18px}
.trial .keyrow{margin-top:7px;gap:8px;flex-wrap:nowrap}
.trial .keyrow input{flex:1;min-width:0;font:inherit;font-size:1rem;padding:11px 14px;border:1px solid var(--vd-t);
  border-radius:var(--vd-r-ctl);background:var(--vd-c);color:var(--vd-i)}
.trial .keyrow .btn{padding:10px 13px}
.trial .key .bad{margin:8px 0 0;color:var(--vd-e);font-size:.92rem}
.trial .key .bad:empty{display:none}
.trial .ways{list-style:none;margin:16px 0 0;padding:14px 0 0;border-top:1px solid var(--vd-l);font-size:.93rem}
.trial .ways li{padding:3px 0}
.trial .steps li{color:var(--vd-t)}
.trial .steps li[data-status=running]{color:var(--vd-i);font-weight:600}
.trial .steps li[data-status=running] .mark{border-color:var(--vd-a);border-width:2px}
.trial .arts{margin-top:0;border-top:0;padding-top:0}
.trial [data-r=main]:not(:empty)~.arts{margin-top:22px;padding-top:6px;border-top:1px solid var(--vd-l)}
.trial .tabs button{padding:10px 12px;min-height:44px;font-size:.94rem;color:var(--vd-t)}
.trial .tabs button[aria-selected=true]{color:var(--vd-i);font-weight:700;border-bottom-width:3px}
.trial .pane{outline-offset:-2px}
.trial .drawing{margin:0 0 12px;font-size:.94rem;color:var(--vd-t)}
.trial .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:var(--acts,14px);padding-top:var(--acts,14px);border-top:var(--acts-line,1px) solid var(--vd-l)}
.trial .btn-sm{font-size:.88rem;padding:8px 14px;min-height:40px}
.trial .record summary{font-size:.88rem;color:var(--vd-t)}
.trial .err h3{color:var(--vd-e)}
.trial .err.calm{border-color:var(--vd-L)}
.trial .err.calm h3{color:var(--vd-i)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (max-width:620px){
  .trial .head{gap:8px}
  .trial .head .state.done{font-size:1.02rem}
  .trial .headacts .btn{padding-inline:11px}
  .trial .drop{border:0;padding:0}
  .trial .drop .words,.trial .desk{display:none}
  .trial .phone{display:revert}
  .trial .btn.phone{display:inline-flex}
  .trial .drop .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(136px,1fr));margin:0;gap:10px}
  .trial .drop .btn{min-height:52px;padding-inline:6px;font-size:1rem}
  .trial .also .phone{display:block}
  .trial .honesty p{line-height:1.45}
  /* Before anything is added, a phone's first screen has to hold the headline,
     the example, both buttons and the whole statement. So the statement comes
     straight after the buttons, and what can wait comes after that. */
  .trial.empty{display:flex;flex-direction:column}
  .trial.empty .head{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0;margin:0}
  .trial.empty .body,.trial.empty [data-r=main]{display:contents}
  .trial.empty .drop{margin:var(--gap,14px) var(--side,16px)}
  .trial.empty .problem{margin:var(--gap,14px) var(--side,16px) 0}
  .trial.empty .also{order:1;margin:12px var(--side,16px) 14px}
  .trial .keyrow{flex-wrap:wrap}
  .trial .keyrow input{flex-basis:100%}
  .trial .keyrow .btn{flex:1}
  .trial .pane{max-height:52vh}
}
`

/* The bars of a recording, for the row that names the file. */
const WAVE = '<svg class="wave" viewBox="0 0 26 22" aria-hidden="true"><path d="M2 9v4M7.5 5v12M13 1v20M18.5 6v10M24 9v4" ' +
    'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'

const KEY_WORDS = {
    first:   ['Add your OpenRouter key to run this',
              'OpenRouter passes your recording to a model and bills you for it. Your card and your key never reach us.'],
    refused: ['OpenRouter refused that key', 'It may be incomplete or revoked. Correct it here and run again.'],
    blocked: ['That key can’t run this', 'It may have reached its spending limit. Raise the limit on OpenRouter, or use a different key.'],
    change:  ['Your OpenRouter key', 'Change it here, or clear it from this browser.'],
}

const PICTURE_WORDS = {
    waiting: 'It is drawn last, once the debrief is written.',
    drawing: 'Drawing it now. This is the slowest step, and the rest is ready to read while it works.',
    failed:  'The infographic could not be drawn. Your debrief and transcript are not affected.',
    stopped: 'The run stopped before the infographic was drawn.',
    late:    'This was already being drawn when you stopped. It will appear here if it arrives.',
}

class VdWorkflow extends HTMLElement {
    connectedCallback() {
        window.addEventListener('vd:theme-changed', this._onDesign ??= () => this._redesign())
        if (this._built) return this._redesign()
        this._built = true
        this._state = 'empty'
        this._trial = onTrial()
        this._opts = { translate: true, infographic: !this._trial }
        this._quote = ''
        this.attachShadow({ mode: 'open' })
        this.render()
        this._wireDrop()
        this._wireTrial()
    }

    /* The design can change under a loaded recording or a run in flight. Colours
       follow by themselves; this is for the two that differ in what they offer. */
    _redesign() {
        if (onTrial() === this._trial) return
        this._trial = !this._trial
        if (!this._asked) this._opts.infographic = !this._trial      // a default, never somebody's choice
        this._drawn = false
        this.render()
        this._fire('vd:option', { ...this._opts })
    }

    _fire(name, detail = {}) {
        this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }))
    }

    /* ── the state machine ─────────────────────────────────────────────── */

    get state() { return this._state }

    _go(state, data = {}) {
        if (!STATES.includes(state)) throw new Error(`vd-workflow: unknown state ${state}`)
        this._state = state
        this._entered = true
        this.render(data)
        this.setAttribute('state', state)
        this.dispatchEvent(new CustomEvent('vd:state', { detail: { state }, bubbles: true, composed: true }))
    }

    /* Whatever the last run left goes with it, the demo's stamp above all. */
    setFile({ name, bytes } = {}) { this._forget(); this._file = { name, bytes }; this._go('ready') }
    /* `plain` and `more` are the same sum and the infographic's share of it, in
       the words the trial designs use: 8.7p, and up to 16p more. */
    setQuote(text, { plain = '', more = '' } = {}) {
        this._quote = text || ''; this._plain = plain || this._quote; this._more = more
        if (this._state === 'ready' || this._trial) this.render()
    }
    /* Reachable only from a run attempt — see rule 1 in the header. `kind` says
       why: first, refused, blocked or change. */
    askForKey(message, { kind = 'first', key = '' } = {}) {
        this._keyError = message || ''
        this._key = { kind, value: key }
        this._go('key')
    }

    /* The declared path, shown BEFORE the run starts so the list does not appear
       one row at a time. Every row is `pending` until the trace says otherwise. */
    startRun(steps, opts = {}) {
        this._forget()
        this._expectInfographic = !!opts.infographic
        this._pic = opts.infographic ? 'waiting' : null
        this._demo = !!opts.demo
        this._steps = steps.map(s => ({ ...s, status: 'pending' }))
        this._given = new Set(steps.map(s => s.id))
        this._partial = {}
        this._stepId = null; this._stepAt = Date.now()
        this._go('running')
        this._tick = this._tick || setInterval(() => {
            if (this._state === 'running') this._retime()
        }, 1000)
    }

    /* THE EXECUTING TRUTH. Statuses this panel cannot infer — skipped, degraded,
       blocked — only ever arrive here. */
    setTrace(trace) {
        if (!trace?.steps) return
        /* On trial, only the steps this run was asked for. Signal lists all seven
           and says which were not needed. */
        const listed = trace.steps.filter(t => !this._trial || !this._given || this._given.has(t.id))
        this._steps = listed.map(t => ({
            id: t.id, label: this._labelFor(t), status: t.status,
            costUsd: t.costUsd, ms: t.ms, error: t.error, because: t.skippedBecause,
        }))
        const now = this._steps.find(s => s.status === 'running')
        if (now?.id !== this._stepId) {
            this._stepId = now?.id; this._stepAt = Date.now()
            if (now && this._trial && this._state === 'running') this.say(now.label)
        }
        if (this._state === 'running' || this._state === 'error') this.render()
    }

    /* One artefact, as soon as it exists — the transcript is worth reading while
       an image model is still working. */
    artefact(kind, value) {
        if (!value) return
        this._partial = { ...(this._partial || {}), [kind]: value }
        if (kind === 'infographicHtml') { this._pic = 'ready'; if (this._results) this._results[kind] = value }
        if (this._trial || this._state === 'running' || this._state === 'results') this.render()
    }

    /* How the drawing is going: drawing, ready, failed. The one step slow enough
       to be watched on its own, and the one that can be asked for afterwards. */
    picture(status, why = '') { this._pic = status; this._picWhy = why; if (this._state !== 'empty') this.render() }
    /* What the run has cost, once that is known. A drawing asked for afterwards
       adds to it. */
    cost(text) { if (this._results) { this._results.costText = text; this.render() } }

    showResults(r) {
        this._problem = null            // it was about the run, and the run is over
        this._results = { ...(this._partial || {}), ...r }
        this._demo = !!this._results.demo
        if (this._results.infographicHtml) this._pic = 'ready'
        else if (this._pic === 'waiting' || this._pic === 'drawing') this._pic = 'failed'
        this._stopTick(); this._go('results')
    }
    showError(e) {
        this._error = e; this._problem = null
        if (this._pic === 'waiting') this._pic = 'stopped'
        if (this._pic === 'drawing') this._pic = 'late'
        this._stopTick(); this._go('error')
    }
    _forget() {
        this._results = null; this._error = null; this._partial = null; this._steps = null
        this._expectInfographic = false; this._pic = null; this._demo = false; this._problem = null
        if (this._trial) this._tab = null
        this._stopTick()
    }
    reset() { this._forget(); this._file = null; this._go('empty') }

    disconnectedCallback() {
        this._stopTick()
        window.removeEventListener('vd:theme-changed', this._onDesign)
    }
    _stopTick() { if (this._tick) { clearInterval(this._tick); this._tick = null } }

    /* Only the seconds move each tick. Re-rendering the panel once a second
       would blow away a text selection in a transcript somebody is reading. */
    _retime() {
        const now = this.shadowRoot.querySelector('.steps li[data-status=running] .secs')
        if (now) now.textContent = this._secs()
    }
    _secs() { return `${Math.round((Date.now() - (this._stepAt || Date.now())) / 1000)}s` }

    _labelFor(t) {
        const known = (this._steps || []).find(s => s.id === t.id)
        return known?.label || t.label || t.id
    }

    /* ── rendering ─────────────────────────────────────────────────────── */

    render() { return this._trial ? this._renderTrial() : this._renderSignal() }

    _renderSignal() {
        const sr = this.shadowRoot
        const body = this[`_${this._state}Html`] ? this[`_${this._state}Html`]() : ''
        /* The routing statement shows while there is still something to send. The
           caveat replaces it the moment a TRANSCRIPT exists — which since v0.1.1
           can be mid-run, because the transcript is shown as soon as it arrives.
           Keying this on the state instead would have left the routing statement
           sitting under a transcript it no longer describes. */
        const hasTranscript = !!(this._results?.transcript || this._partial?.transcript)
        const foot = hasTranscript
            ? `<div class="caveat" part="caveat">${CAVEAT_HTML}</div>`
            : `<div class="honesty" id="routing" part="routing">
                 <div class="eyebrow">Where your recording goes</div>
                 <p>${ROUTING_HTML}</p>
               </div>`
        sr.innerHTML = `<style>${CSS}</style>
<div class="panel" part="panel">
  <div class="head" part="head">
    <span class="dot" aria-hidden="true"></span>
    <span class="state" aria-live="polite">${STATE_LABEL[this._state]}</span>
    ${this._state === 'results' || this._state === 'error'
        ? '<button type="button" class="btn btn-quiet btn-sm restart" data-act="reset">Start another</button>' : ''}
  </div>
  ${this._results?.demo ? `<div class="demo" part="stamp"><span class="tag">DEMO</span>
     This is a scripted example, not a real recording. Nothing was sent anywhere and
     nothing was charged.</div>` : ''}
  <div class="body" part="body">${body}</div>
  ${foot}
</div>`
        this._bind()
    }

    _emptyHtml() {
        return `<div class="drop" part="drop">
  <h3>Drop the recording here</h3>
  <p>Or <button type="button" class="link" data-act="pick">choose a file</button> — it never
     leaves your device until you press run.</p>
  <div class="row" part="drop-actions">
    <button type="button" class="btn btn-quiet" part="try-sample" data-act="sample">Try it with a sample note</button>
    <button type="button" class="btn btn-quiet" part="try-demo" data-act="demo">See it work — no key needed</button>
  </div>
  ${PICKER}
</div>`
    }

    _readyHtml() {
        const kb = this._file?.bytes ? `${Math.round(this._file.bytes / 1024)} KB` : ''
        const opt = (key, label) => `<label class="opt${this._opts[key] ? ' on' : ''}">
      <input type="checkbox" data-opt="${key}"${this._opts[key] ? ' checked' : ''}>${label}</label>`
        return `<div class="file">
  <span aria-hidden="true">🎙</span>
  <span class="grow"><span class="name">${esc(this._file?.name || '')}</span>
    <span class="meta">${esc(kb)}</span></span>
  <button type="button" class="btn btn-quiet btn-sm" data-act="reset">Remove</button>
</div>
<p class="local">Read on this device. Nothing has left it yet.</p>
<div class="opts">${opt('translate', 'Translate into my language')}${opt('infographic', 'Draw an infographic')}</div>
<div class="runrow">
  <button type="button" class="btn btn-primary" data-act="run">Run one pass →</button>
  ${this._quote ? `<span class="quote">Maximum for this recording: <b>${esc(this._quote)}</b></span>` : ''}
</div>
<p class="billing">Billed by OpenRouter to your key. We take nothing.</p>`
    }

    _keyHtml() {
        return `<div class="key">
  <h3>One thing before it runs: your OpenRouter key</h3>
  <p>OpenRouter is the service that passes your audio to a model. You pay it directly, so we
     never hold your card or your credits. The key stays in this browser.</p>
  <label class="kl" for="k">Paste your key</label>
  <div class="keyrow">
    <input id="k" type="password" placeholder="sk-or-v1-…" autocomplete="off" spellcheck="false" data-el="key">
    <button type="button" class="btn btn-primary" data-act="save" disabled data-el="save">Save and run</button>
  </div>
  ${this._keyError ? `<p class="hint" style="color:var(--vd-e,#C0392B)">${esc(this._keyError)}</p>` : ''}
  <p class="hint">Stored in this browser only. Clear it any time; we never see it.
     <a href="/openrouter-key/">Don’t have one? Two minutes, step by step →</a></p>
  <p class="hint">Typical spend: pence a recording. Set a hard cap on the key while you are there.</p>
</div>`
    }

    /* One row per declared step, in the declaration's order, carrying the status
       the RUN gave it. Every status has a WORD beside its mark: a person who
       cannot tell the tick from the dash still learns that translate was skipped,
       and why. Rendered identically during the run and in the record after it. */
    _stepListHtml() {
        const steps = this._steps || []
        const mark = { pending: '', running: '·', done: '✓', skipped: '–', degraded: '!', blocked: '×', failed: '×' }
        const note = this._trial
            ? { skipped: 'not needed', degraded: 'failed, and the rest carried on', blocked: 'stopped at the spending limit', failed: 'failed' }
            : { skipped: 'not needed', degraded: 'failed — the pass carried on without it', blocked: 'stopped by the spending ceiling', failed: 'failed' }
        /* A step that was under way when somebody pressed Stop is neither running
           nor a failure, and one that never started was not "not needed". */
        const why = (s) => s.error === 'cancelled' ? 'stopped'
            : s.status === 'running' && this._state !== 'running' ? 'already sent when you stopped'
            : /^stopped/.test(s.because || '') ? 'not run'
            : this._trial && s.id === 'translate' && s.because ? 'already in English' : note[s.status]
        return `<ul class="steps"${this._trial ? '' : ' aria-live="polite"'}>${steps.map(s => `
  <li data-status="${esc(s.status)}">
    <span class="mark">${mark[s.status] ?? ''}</span>
    <span class="grow">${esc(s.label)}${why(s) ? ` <span class="why">— ${why(s)}</span>` : ''}</span>
    ${s.status === 'running' && this._state === 'running' ? `<span class="secs">${this._secs()}</span>` : ''}
    ${s.ms != null && s.status === 'done' ? `<span class="secs">${Math.round(s.ms / 1000)}s</span>` : ''}
  </li>`).join('')}</ul>`
    }

    _runningHtml() {
        const steps = this._steps || []
        const settled = steps.filter(s => ['done', 'skipped', 'degraded'].includes(s.status)).length
        const pct = steps.length ? Math.round((settled / steps.length) * 100) : 0
        return `<div class="bar"><i style="width:${pct}%"></i></div>
${this._stepListHtml()}
<div class="runrow">
  <button type="button" class="btn btn-quiet btn-sm" data-act="stop">Stop this pass</button>
  <span class="quote">Nothing is stored. Close the tab and it is gone.</span>
</div>
${this._artefactsHtml(this._partial, false)}`
    }

    /* Shared by running and results: whatever exists NOW. During a run this is
       how somebody reads their transcript while an image model spends another
       minute — and how they see that the pass is producing things rather than
       sitting still. */
    _artefactsHtml(r, withFooter = true) {
        r = r || {}
        const panes = [
            ['debrief', 'Debrief', r.summary],
            ['transcript', 'Transcript', r.transcript],
            ['translation', 'Translation', r.translation],
        ].filter(([, , v]) => v)
        /* The infographic pane exists as soon as the run ASKS for one, because
           that is when there is something to watch. Its content is a <slot>: the
           mount is a light-DOM node the page owns, so re-rendering this shadow
           tree — which happens on every trace update — cannot tear a half-drawn
           SVG out from under the renderer. */
        const running = this._state === 'running'
        const wantsInfographic = !!r.infographicHtml || (this._expectInfographic && (running || panes.length > 0))
        if (!panes.length && !wantsInfographic) return ''
        const tabs = panes.map(([id, label]) => [id, label])
        if (wantsInfographic) tabs.push(['infographic', 'Infographic'])
        const active = this._tab && tabs.some(t => t[0] === this._tab) ? this._tab : tabs[0][0]
        return `<div class="arts">
<div class="tabs" role="tablist">${tabs.map(([id, label]) => `
  <button type="button" role="tab" data-tab="${id}" aria-selected="${id === active}">${label}</button>`).join('')}</div>
${panes.map(([id, , v]) => `<div class="pane" data-pane="${id}"${id === active ? '' : ' hidden'}>${md(v)}</div>`).join('')}
${wantsInfographic ? `<div class="pane" data-pane="infographic"${active === 'infographic' ? '' : ' hidden'}>
  <slot name="infographic"></slot>
  ${r.infographicHtml ? '' : `<p class="drawing">${running && this._pic !== 'failed'
        ? 'Drawing it now. An image model takes a minute or so — the debrief and transcript are ready to read while it works.'
        : PICTURE_WORDS[this._pic] || PICTURE_WORDS.failed}</p>`}
</div>` : ''}
${withFooter ? `<div class="resfoot">
  ${r.summary ? '<button type="button" class="btn btn-quiet btn-sm" data-act="copy">Copy debrief</button>' : ''}
  <a class="btn btn-quiet btn-sm" href="/app/">Take it further in the workbench →</a>
  ${r.costText ? `<span class="cost">Cost of this pass: <b>${esc(r.costText)}</b></span>` : ''}
</div>` : ''}
</div>`
    }

    /* The run record OUTLIVES the run (Dinis: "show the user what has been done
       on each phase, or at least make it available"). Folded away by default —
       the artefacts are what somebody came for — but one click from every
       finished pass, with what each step did, how long it took and what it cost.
       Open by default when something did not go cleanly: a degraded or blocked
       step is the one case where the record is the news. */
    _stepRecordHtml() {
        if (!this._steps?.length) return ''
        const rough = this._steps.some(s => ['degraded', 'blocked', 'failed'].includes(s.status))
        const ran = this._steps.filter(s => s.status === 'done').length
        const skipped = this._steps.filter(s => s.status === 'skipped').length
        if (this._trial) return `<details class="record"${rough ? ' open' : ''}>
  <summary>What ran: ${ran} step${ran === 1 ? '' : 's'}${rough ? ', and one did not finish' : ''}</summary>
  ${this._stepListHtml()}
</details>`
        return `<details class="record"${rough ? ' open' : ''}>
  <summary>What ran — ${ran} step${ran === 1 ? '' : 's'}${skipped ? `, ${skipped} not needed` : ''}${
      rough ? ', and one did not go cleanly' : ''}</summary>
  ${this._stepListHtml()}
</details>`
    }

    _resultsHtml() { return this._artefactsHtml(this._results) + this._stepRecordHtml() }

    _errorHtml() {
        const e = this._error || {}
        return `<div class="err" role="alert">
  <h3>${esc(e.title || 'That did not work')}</h3>
  <p>${esc(e.body || '')}</p>
  ${e.detail ? `<p class="detail">${esc(e.detail)}</p>` : ''}
  <div class="row">
    ${(e.actions || []).map(a => `<button type="button" class="btn ${a.primary ? 'btn-primary' : 'btn-quiet'}"
       data-act="${esc(a.event)}">${esc(a.label)}</button>`).join('')}
  </div>
</div>
${/* Whatever the pass finished before it stopped stays on screen. Clearing the
      panel on a failure would throw away work the reader has already paid for —
      and after a STOP it would be actively misleading, because they asked the
      run to end, not the results to vanish. */ ''}
${this._artefactsHtml(this._partial)}
${this._stepRecordHtml()}`
    }

    /* ── events ────────────────────────────────────────────────────────── */

    _bind() {
        const sr = this.shadowRoot
        const fire = (name, detail) => this._fire(name, detail)

        sr.querySelectorAll('[data-act]').forEach(el => el.addEventListener('click', () => {
            const act = el.dataset.act
            if (act === 'pick') return sr.querySelector('[data-el=file]')?.click()
            if (act === 'sample') return fire('vd:sample')
            if (act === 'demo') return fire('vd:demo')
            if (act === 'reset') { this.reset(); return fire('vd:reset') }
            if (act === 'run') return fire('vd:run', { ...this._opts })
            if (act === 'save') return fire('vd:key-save', { apiKey: sr.querySelector('[data-el=key]').value.trim() })
            if (act === 'copy') return this._copy()
            fire('vd:' + act)                        // error-recovery actions
        }))

        sr.querySelector('[data-el=file]')?.addEventListener('change', (e) => {
            const f = e.target.files?.[0]
            if (f) fire('vd:file', { file: f })
        })

        sr.querySelectorAll('[data-opt]').forEach(cb => cb.addEventListener('change', () => {
            this._opts[cb.dataset.opt] = cb.checked
            if (cb.dataset.opt === 'infographic') this._asked = true
            cb.closest('.opt').classList.toggle('on', cb.checked)
            fire('vd:option', { ...this._opts })
        }))

        const key = sr.querySelector('[data-el=key]')
        if (key) {
            const save = sr.querySelector('[data-el=save]')
            // Disabled until the field is plausibly a key — a save that can only
            // fail is a button that wastes a round trip and a person's patience.
            const check = () => { save.disabled = !/^sk-[A-Za-z0-9_-]{12,}$/.test(key.value.trim()) }
            key.addEventListener('input', check)
            key.addEventListener('keydown', e => { if (e.key === 'Enter' && !save.disabled) save.click() })
            check(); key.focus()
        }

        sr.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
            this._tab = b.dataset.tab
            sr.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', String(x === b)))
            sr.querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== this._tab })
        }))
        const tabs = [...sr.querySelectorAll('[data-tab]')]
        tabs.forEach((b, at) => b.addEventListener('keydown', (e) => {
            const to = besideTab(e.key, at, tabs.length)
            if (to === undefined) return
            e.preventDefault()
            tabs[to].click(); tabs[to].focus()
        }))
    }

    _copy() {
        const text = this._results?.summary || this._partial?.summary || ''
        navigator.clipboard?.writeText(text).catch(() => {})
    }

    /* The drop target is the WHOLE panel, not only the dashed area — the dashed
       area is where the eye goes, not where the hand is accurate. */
    _wireDrop() {
        const stop = e => { e.preventDefault(); e.stopPropagation() }
        this.addEventListener('dragover', e => { stop(e); this.classList.add('dragover') })
        this.addEventListener('dragleave', e => { stop(e); this.classList.remove('dragover') })
        this.addEventListener('drop', e => {
            stop(e); this.classList.remove('dragover')
            const f = e.dataTransfer?.files?.[0]
            if (f) this._fire('vd:file', { file: f })
        })
    }

    /* ── the three designs on trial ─────────────────────────────────────────
       The same states and events. What differs is what each screen says and
       offers, and that a redraw touches only what changed. */

    /* Said above whatever is on screen, which stays: a recording already loaded,
       or a result somebody has paid for. */
    problem(p) { this._problem = p || null; this.render() }
    setKeySaved(on) { this._keySaved = !!on; if (this._trial) this.render() }
    checkingKey(on) { this._checking = !!on; if (this._state === 'key') this.render() }
    back() { this._forget(); this._go(this._file ? 'ready' : 'empty') }
    /* For the buttons elsewhere on the page that lead here. */
    pick() { this.shadowRoot.querySelector('[data-el=file]').click() }
    focus() { this.shadowRoot.querySelector('[data-r=state]')?.focus({ preventScroll: true }) }
    /* Read out by a screen reader, and shown nowhere. */
    say(text) {
        const live = this.shadowRoot.querySelector('[data-r=live]')
        if (live) { live.textContent = ''; setTimeout(() => { live.textContent = text }, 60) }
    }

    _renderTrial() {
        const sr = this.shadowRoot
        if (!this._drawn) {
            this._drawn = true
            sr.innerHTML = `<style>${CSS}${TRIAL_CSS}</style>
<div class="panel trial" part="panel">
  <div class="head" part="head">
    <span class="dot" aria-hidden="true"></span>
    <span class="state" role="status" tabindex="-1" data-r="state"></span>
    <span class="headacts" data-r="headacts"></span>
  </div>
  <div class="demo" part="stamp" data-r="stamp"></div>
  <div class="body" part="body">
    <div part="problem" data-r="problem"></div>
    <div part="main" data-r="main"></div>
    <div class="arts" part="arts" data-el="arts">
      <div class="tabs" role="tablist" aria-label="What came back" data-r="tabs"></div>
      ${['debrief', 'transcript', 'translation'].map(id => `<div class="pane" role="tabpanel" tabindex="0" id="p-${id}"
        aria-labelledby="t-${id}" data-pane="${id}" data-r="p-${id}"></div>`).join('')}
      <div class="pane" role="tabpanel" tabindex="0" id="p-infographic" aria-labelledby="t-infographic" data-pane="infographic">
        <div data-r="drawing"></div><slot name="infographic"></slot></div>
    </div>
    <div part="after" data-r="after"></div>
  </div>
  <div data-r="foot"></div>
  ${PICKER}
  <p class="sr" role="status" data-r="live"></p>
</div>`
        }
        const get = (name) => sr.querySelector(`[data-r="${name}"]`)
        const held = sr.activeElement, mark = held && ['act', 'tab', 'opt', 'el'].filter(k => held.dataset[k])
            .map(k => `[data-${k}="${held.dataset[k]}"]`)[0]
        const typed = sr.querySelector('[data-el=key]')?.value
        const put = (name, html) => {
            const el = get(name)
            if (el._was !== html) { el._was = html; el.innerHTML = html }
            return el
        }

        const st = this._state, r = this._shown, tabs = this._tabs(), tab = this._activeTab(tabs)
        sr.querySelector('.panel').classList.toggle('empty', st === 'empty')
        put('state', this._stateWords()).classList.toggle('done', st === 'results')
        put('headacts', st === 'results' || st === 'error'
            ? `<button type="button" class="btn btn-quiet btn-sm" data-act="${this._demo && this._file ? 'back' : 'reset'}">${
                this._demo ? 'Close the sample' : 'Start another'}</button>` : '')
        put('stamp', `<span class="tag">DEMO</span> This is a scripted example, not a real recording.
            Nothing was sent anywhere and nothing was charged.`).hidden = !this._demo || st === 'key' || st === 'ready'
        put('problem', this._problem ? `<div class="problem" role="alert"><b>${esc(this._problem.title)}</b>
            <p>${esc(this._problem.body)}${this._problem.href ? ` <a href="${esc(this._problem.href)}" target="_blank" rel="noopener">${esc(this._problem.link)}</a>` : ''}</p></div>` : '')
        put('main', { empty: () => this._trialEmpty(), ready: () => this._trialReady(), key: () => this._trialKey(),
            running: () => this._trialRunning(), results: () => '', error: () => this._trialError() }[st]())

        const showing = tabs.length > 0 && ['running', 'results', 'error'].includes(st)
        sr.querySelector('[data-el=arts]').hidden = !showing
        put('tabs', tabs.map(([id, label]) => `<button type="button" role="tab" id="t-${id}" data-tab="${id}"
            aria-controls="p-${id}" aria-selected="${id === tab}" tabindex="${id === tab ? 0 : -1}">${label}</button>`).join(''))
        for (const [id, value] of [['debrief', r.summary], ['transcript', r.transcript], ['translation', r.translation]])
            put('p-' + id, value ? md(value) : '')
        put('drawing', this._pic && this._pic !== 'ready' ? `<p class="drawing">${PICTURE_WORDS[this._pic]}${
            this._pic === 'failed' && this._picWhy ? ` ${esc(this._picWhy)}` : ''}</p>${
            st !== 'running' && ['failed', 'stopped'].includes(this._pic) && r.transcript
                ? `<button type="button" class="btn btn-quiet btn-sm" data-act="draw">${this._pic === 'failed' ? 'Try again' : 'Draw it now'}${
                    this._more ? `, up to ${esc(this._more)}` : ''}</button>` : ''}` : '')
        sr.querySelector('slot').hidden = !['drawing', 'ready'].includes(this._pic)
        for (const pane of sr.querySelectorAll('[data-pane]')) pane.hidden = pane.dataset.pane !== tab
        put('after', this._trialAfter(tabs, tab))

        /* The same two statements, in the same words. The caveat takes over the
           moment a transcript exists, exactly as it does in Signal. */
        const has = !!r.transcript && showing, foot = put('foot', has ? CAVEAT_HTML :
            `<div class="eyebrow">Where your recording goes</div> <p>${ROUTING_HTML}</p>`)
        foot.className = has ? 'caveat' : 'honesty'
        foot.setAttribute('part', has ? 'caveat' : 'routing')

        const key = sr.querySelector('[data-el=key]')
        if (key && !key.value) key.value = typed ?? this._key?.value ?? ''

        /* Somebody using a keyboard keeps their place, or lands on the line that
           says what has just changed. Never on a button: a key still held down
           from pressing Run would press that one too. */
        if (this._entered) { this._entered = false; if (st === 'key') return key?.focus() }
        if (held && !sr.activeElement) (mark && [...sr.querySelectorAll(mark)].find(el => el.offsetParent) || get('state')).focus({ preventScroll: true })
    }

    get _shown() { return { ...(this._partial || {}), ...(this._results || {}) } }

    _tabs() {
        const r = this._shown
        const tabs = [['debrief', 'Debrief', r.summary], ['transcript', 'Transcript', r.transcript],
            ['translation', 'Translation', r.translation]].filter(t => t[2])
        if (this._pic && (tabs.length || this._state === 'running')) tabs.push(['infographic', 'Infographic'])
        return tabs
    }
    _activeTab(tabs) { return tabs.some(t => t[0] === this._tab) ? this._tab : tabs[0]?.[0] }

    _stateWords() {
        const r = this._shown
        return {
            empty: 'Ready for a recording',
            ready: 'Nothing has been sent yet',
            key: 'Needs your OpenRouter key',
            running: this._demo ? 'Running the sample' : 'Working on your recording',
            results: this._demo ? 'The sample debrief is ready' : r.summary ? 'Your debrief is ready' : 'Your transcript is ready',
            error: this._error?.calm ? 'You stopped this run' : 'The run stopped',
        }[this._state]
    }

    _trialEmpty() {
        return `<div class="drop" part="drop">
  <div class="words">
    <h3>Drop a voice note or audio file here</h3>
    <p>or <button type="button" class="link" data-act="pick">choose a file</button>. Nothing is sent until you press Run.</p>
  </div>
  <div class="row" part="drop-actions">
    <button type="button" class="btn btn-primary" part="try-demo" data-act="demo">Watch the sample</button>
    <button type="button" class="btn btn-quiet phone" part="add" data-act="pick">Add a recording</button>
    <span class="nokey desk">No key needed</span>
  </div>
</div>
<p class="also"><span class="phone">The sample needs no key. Nothing is sent until you press Run.</span>
  Nothing to hand? <button type="button" class="link" part="try-sample" data-act="sample">Load a short test recording</button></p>`
    }

    _fileRow(end) {
        const n = this._file?.bytes || 0
        const size = !n ? '' : n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`
        return `<div class="file" part="file">${WAVE}
  <span class="grow"><span class="name">${esc(this._file?.name || '')}</span><span class="meta">${size}</span></span>
  ${end}</div>`
    }

    _trialReady() {
        const opt = (key, label, note) => `<label class="opt${this._opts[key] ? ' on' : ''}">
      <input type="checkbox" data-opt="${key}"${this._opts[key] ? ' checked' : ''}><span>${label}${note ? ` <i>${note}</i>` : ''}</span></label>`
        return `${this._fileRow('<button type="button" class="btn btn-quiet btn-sm" data-act="reset">Remove</button>')}
<div class="opts">${opt('translate', 'Translate it into English if it isn’t already')}${
    opt('infographic', 'Draw an infographic too', this._more && `(up to ${esc(this._more)} more)`)}</div>
<div class="runrow">
  <button type="button" class="btn btn-primary" data-act="run">Run</button>
  ${this._plain ? `<span class="quote">The most this run can cost is <b>${esc(this._plain)}</b>.</span>` : ''}
</div>
<p class="billing">You pay OpenRouter directly. We add nothing.${this._keySaved
    ? ' Your key is saved in this browser. <button type="button" class="link" data-act="key-change">Change or clear it</button>' : ''}</p>`
    }

    _trialKey() {
        const { kind = 'first', note = '' } = this._key || {}
        const [title, body] = KEY_WORDS[kind] || KEY_WORDS.first
        const no = kind === 'refused' || kind === 'blocked'
        return `${this._file ? this._fileRow('<span class="still">Still loaded</span>') : ''}
<div class="key${no ? ' no' : ''}">
  <div${no ? ' role="alert"' : ''}><h3>${title}</h3><p>${body}</p></div>
  <label class="kl" for="k">Your OpenRouter key</label>
  <div class="keyrow">
    <input id="k" type="password" placeholder="sk-or-v1-…" autocomplete="off" autocapitalize="none" spellcheck="false"
      aria-describedby="k-note"${note || no ? ' aria-invalid="true"' : ''} data-el="key">
    <button type="button" class="btn btn-quiet" data-act="key-show" aria-pressed="false">Show</button>
    <button type="button" class="btn btn-quiet" data-act="key-clear">Clear</button>
  </div>
  <p class="bad" id="k-note" role="alert">${esc(note)}</p>
  <button type="button" class="btn btn-primary wide" data-act="save" data-el="save"${this._checking ? ' aria-disabled="true"' : ''}>${
      this._checking ? 'Checking the key' : kind === 'change' ? 'Save key' : 'Save key and run'}</button>
  <p class="small">${kind === 'change' && !this._keySaved ? 'No key is saved in this browser now.' : 'The key stays in this browser.'}${this._plain ? ` The most this run can cost is <b>${esc(this._plain)}</b>.` : ''}</p>
  <ul class="ways">
    <li><a href="/openrouter-key/" target="_blank" rel="noopener">Get a key, in a new tab</a></li>
    ${kind === 'change' ? '' : '<li><button type="button" class="link" data-act="demo">Watch the sample instead</button></li>'}
    ${this._file ? '<li><button type="button" class="link" data-act="back">Back to your recording</button></li>' : ''}
  </ul>
</div>`
    }

    _trialRunning() {
        const steps = this._steps || []
        const over = steps.filter(s => ['done', 'skipped', 'degraded'].includes(s.status)).length
        return `<div class="bar"><i style="width:${steps.length ? Math.round((over / steps.length) * 100) : 0}%"></i></div>
${this._stepListHtml()}
<div class="runrow"><button type="button" class="btn btn-quiet btn-sm" data-act="stop">Stop</button>
  <span class="small" style="margin:0">Keep this page open until it finishes.</span></div>`
    }

    _trialError() {
        const e = this._error || {}
        return `<div class="err${e.calm ? ' calm' : ''}" role="alert"><h3>${esc(e.title || 'The run stopped part way')}</h3><p>${esc(e.body || '')}</p>
  ${e.detail ? `<p class="detail">${esc(e.detail)}</p>` : ''}
  <div class="row">${(e.actions || []).map(a => a.href
      ? `<a class="btn btn-quiet" href="${esc(a.href)}" target="_blank" rel="noopener">${esc(a.label)}</a>`
      : `<button type="button" class="btn ${a.primary ? 'btn-primary' : 'btn-quiet'}" data-act="${esc(a.event)}">${esc(a.label)}</button>`).join('')}</div>
</div>`
    }

    /* Under a finished run, and under whatever a stopped one had finished: keep
       it, take it further, and what it cost. */
    _trialAfter(tabs, tab) {
        if (this._state !== 'results' && this._state !== 'error') return ''
        const r = this._shown, done = this._state === 'results'
        // The sample is read here and not kept: a saved file would lose its stamp.
        const kept = this._demo ? [] : tabs.filter(([id]) => id !== 'infographic' || this._pic === 'ready').map(([id]) => id)
        const here = kept.includes(tab)
        const btn = (act, label, more = 'btn-quiet btn-sm') => `<button type="button" class="btn ${more}" data-act="${act}">${label}</button>`
        return `${kept.length ? `<div class="acts">${here && tab !== 'infographic' ? btn('copy', `Copy ${tab}`) : ''}${
            here ? btn('save-one', `Save ${tab}`) : ''}${kept.length > 1 ? btn('save-all', 'Save all files') : ''}${
            done && !this._pic && r.transcript ? btn('draw', `Draw an infographic${this._more ? `, up to ${esc(this._more)} more` : ''}`) : ''}</div>` : ''}
${done && r.transcript ? (this._demo
    ? `${btn(this._file ? 'back' : 'pick', this._file ? 'Back to your recording' : 'Add your own recording', 'btn-primary wide')}
${btn('workbench', 'Open this sample in the workbench', 'btn-quiet wide')}`
    : `${btn('workbench', 'Open this result in the workbench', 'btn-primary wide')}
<p class="small">There you can ask questions about it, redraw the infographic or change the instructions.</p>`) : ''}
${kept.length ? `<p class="small">${r.costText ? `This run cost ${esc(r.costText)}, paid to OpenRouter. ` : ''}This page keeps no copy, so save what you need before you close it.</p>` : ''}
${this._stepRecordHtml()}`
    }

    _wireTrial() {
        const sr = this.shadowRoot
        const field = () => sr.querySelector('[data-el=key]')
        const note = (text) => { this._key.note = text; this.render(); field()?.focus() }
        const act = {
            pick: () => this.pick(),
            reset: () => { this.reset(); this._fire('vd:reset') },
            back: () => { this.back(); this._fire('vd:back') },
            run: () => this._fire('vd:run', { ...this._opts }),
            copy: (b) => this._copyTab(b),
            'save-one': () => this._fire('vd:save', { what: this._activeTab(this._tabs()) }),
            'save-all': () => this._fire('vd:save', { what: 'all' }),
            'key-show': (b) => {
                const shown = field().type === 'text'
                field().type = shown ? 'password' : 'text'
                b.textContent = shown ? 'Show' : 'Hide'
                b.setAttribute('aria-pressed', String(!shown))
            },
            'key-clear': () => {
                field().value = ''; this._key.value = ''
                this._fire('vd:key-clear')
                note(''); this.say('Key cleared from this browser')
            },
            draw: () => { this._tab = 'infographic'; this._fire('vd:draw') },
            save: () => {
                if (this._checking) return
                const v = field().value.trim()
                if (!v) return note('Paste your key first.')
                if (!/^sk-[A-Za-z0-9_-]{12,}$/.test(v)) return note('That isn’t a whole OpenRouter key. They start with sk-or- and are much longer.')
                this._key.note = ''
                this._fire('vd:key-save', { apiKey: v, kind: this._key.kind })
            },
        }
        sr.addEventListener('click', (e) => {
            const b = this._trial && e.target.closest('[data-act],[data-tab]')
            if (!b) return
            if (b.dataset.tab) return this._chooseTab(b.dataset.tab)
            const a = b.dataset.act
            act[a] ? act[a](b) : this._fire('vd:' + a)
        })
        sr.addEventListener('change', (e) => {
            if (!this._trial) return
            const t = e.target
            if (t.dataset.el === 'file') {
                const f = t.files?.[0]
                t.value = ''                    // so that the same file can be chosen again
                if (f) this._fire('vd:file', { file: f })
            } else if (t.dataset.opt) {
                this._opts[t.dataset.opt] = t.checked
                if (t.dataset.opt === 'infographic') this._asked = true
                this.render()
                this._fire('vd:option', { ...this._opts })
            }
        })
        sr.addEventListener('keydown', (e) => {
            if (!this._trial) return
            if (e.key === 'Enter' && e.target === field()) return act.save()
            if (!e.target.dataset.tab) return
            const ids = this._tabs().map(t => t[0]), to = besideTab(e.key, ids.indexOf(e.target.dataset.tab), ids.length)
            if (to === undefined) return
            e.preventDefault()
            this._chooseTab(ids[to])
            sr.querySelector(`[data-tab="${this._tab}"]`)?.focus()
        })
    }

    _chooseTab(id) { this._tab = id; this.render(); this.shadowRoot.getElementById('p-' + id).scrollTop = 0 }

    /* Two copies of the same words: formatted for a document, and without the
       marks for a message. The place it is pasted into takes the one it can use. */
    async _copyTab(button) {
        const tab = this._activeTab(this._tabs()), r = this._shown
        const text = { debrief: r.summary, transcript: r.transcript, translation: r.translation }[tab]
        const words = plain(text)
        let ok = true
        try {
            if (window.ClipboardItem && navigator.clipboard?.write) await navigator.clipboard.write([new ClipboardItem({
                'text/plain': new Blob([words], { type: 'text/plain' }), 'text/html': new Blob([md(text)], { type: 'text/html' }) })])
            else await navigator.clipboard.writeText(words)
        } catch {
            try { await navigator.clipboard.writeText(words) } catch { ok = false }
        }
        button.textContent = ok ? 'Copied' : 'Select the text to copy it'
        this.say(ok ? `Copied the ${tab}` : 'This browser would not copy it. Select the text instead.')
        setTimeout(() => { if (button.isConnected) button.textContent = `Copy ${this._activeTab(this._tabs())}` }, 2200)
    }
}

/* The debrief and the transcript arrive as markdown — the prompts ask for it and
   the workbench renders it. Rendering it as source here would have shipped
   `## Key points` and `**Nakamura contract:**` to the reader on the product's
   front page. Escape FIRST, then apply the small inline set: the text came back
   from a model, so it is never trusted as markup. Same order, and the same
   deliberately tiny grammar, as scripts/build_content.py. */
function md(text) {
    const out = []
    let list = null
    const inline = (t) => esc(t)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1<em>$2</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
    for (const raw of String(text ?? '').replace(/\r/g, '').split('\n')) {
        const line = raw.trim()
        if (!line) { if (list) { out.push(`</${list}>`); list = null } continue }
        const h = /^(#{1,4})\s+(.*)$/.exec(line)
        if (h) { if (list) { out.push(`</${list}>`); list = null }
            out.push(`<h4>${inline(h[2])}</h4>`); continue }
        const li = /^([-*+]|\d+[.)])\s+(.*)$/.exec(line)
        if (li) { const want = /^\d/.test(li[1]) ? 'ol' : 'ul'
            if (list !== want) { if (list) out.push(`</${list}>`); out.push(`<${want}>`); list = want }
            out.push(`<li>${inline(li[2])}</li>`); continue }
        if (list) { out.push(`</${list}>`); list = null }
        out.push(`<p>${inline(line)}</p>`)
    }
    if (list) out.push(`</${list}>`)
    return out.join('')
}

/* The same text without its marks: for a message, or a file anybody can open. */
function plain(text) {
    const inline = (t) => t.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1$2').replace(/`([^`]+)`/g, '$1')
    return String(text ?? '').replace(/\r/g, '').split('\n').map((raw) => {
        const line = raw.trim()
        return inline(line.replace(/^#{1,4}\s+/, '').replace(/^[-*+]\s+/, '- '))
    }).join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

customElements.define('vd-workflow', VdWorkflow)
export { VdWorkflow, STATES, STATE_LABEL, plain }
