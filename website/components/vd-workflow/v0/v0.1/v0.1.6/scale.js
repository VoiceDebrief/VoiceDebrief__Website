/* scale.js — the tool in To scale (issue 052). See MODULES in vd-workflow.js.

   The page is a tape measure as long as one voice note, and the tool is a white
   label stuck on its blade. What comes back from somebody's own recording is drawn to
   the same scale: one bar for the recording, as long as it takes to hear, and under it
   one for each part of the result, as long as it takes to read. The bars are the tabs.

   Every length here is worked out from what is on screen: the recording's from the
   browser, the others by counting their words. The longest of them fills the width: it
   is nearly always the recording, and when the browser cannot say how long that is, it
   has no bar. */

const CSS = `
.scale{container-type:inline-size;border:3px solid var(--vd-i);border-radius:0;box-shadow:none;color:var(--vd-i);background:var(--vd-c)}
:host(.dragover) .scale{outline:6px solid var(--vd-i)}
.scale :focus-visible{outline:3px solid var(--vd-i);outline-offset:3px;border-radius:0}
.scale>.head{padding:16px 20px 0;border:0;background:none}
.scale .head .dot{display:none}
.scale .head .state,.scale .head .state.done{font-size:1.1rem;font-weight:700;color:var(--vd-i)}
.scale:is([data-is=empty],[data-is=down]) .head{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0;margin:0}
.scale .demo{display:block;margin:14px 20px 0;padding:9px 12px 8px;border:0;background:var(--vd-x1);font-size:1rem;line-height:1.4;color:var(--vd-i)}
.scale .demo[hidden]{display:none}
.scale .demo .tag{display:inline-block;padding:2px 7px 0;margin-right:4px;border-radius:0;background:var(--vd-i);color:var(--vd-x1);font-size:.9rem;font-weight:800;letter-spacing:0;text-transform:lowercase}
.scale .demo .tag::first-letter{text-transform:uppercase}
.scale .body{padding:18px 20px 16px}
.scale h3{font-family:var(--vd-font-head);font-size:2.3rem;line-height:.94;font-weight:900;letter-spacing:-.01em}
.scale p:not(.sum){text-wrap:pretty}
.scale .say{margin:8px 0 0;font-size:1.06rem;line-height:1.4}
.scale .row{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 0}
.scale .btn{min-height:50px;padding:10px 20px 8px;border:3px solid var(--vd-i);border-radius:0;background:var(--vd-c);color:var(--vd-i);font-size:1.08rem;font-weight:700}
.scale .btn:hover{border-color:var(--vd-i);background:var(--vd-x1)}
.scale .btn-primary{background:var(--vd-i);color:var(--vd-ai)}
.scale .btn-primary:hover:not(:disabled){border-color:var(--vd-i);background:var(--vd-k2)}
.scale .btn-sm{min-height:44px;padding:7px 14px 5px;border-width:2px;font-size:1rem}
.scale .btn[aria-disabled=true]{background:var(--vd-off);border-color:var(--vd-off);color:var(--vd-offi)}
.scale :is(.link,a){color:inherit;text-decoration-thickness:2px;text-underline-offset:.18em}
.scale :is(.link,a):hover{background:var(--vd-x1)}
.scale .also{margin:12px 0 0;text-align:left;font-size:1rem;color:var(--vd-i)}
.scale :is(.small,.billing,.quote){font-size:1rem;color:var(--vd-i)}
.scale .quote b{font-weight:800}

.scale .honesty{margin:0 20px;padding:12px 0 16px;border-top:2px solid var(--vd-i);background:none}
.scale .honesty .eyebrow{font-size:1rem;font-weight:800;letter-spacing:0;color:var(--vd-i)}
.scale .honesty p{margin:1px 0 0;font-size:.97rem;line-height:1.42;color:var(--vd-i)}
.scale .caveat{padding:14px 20px 15px;border-top:3px solid var(--vd-i);background:var(--vd-x3);font-size:1rem;color:var(--vd-i)}
.scale .caveat strong{color:var(--vd-i)}

/* A length of tape, marked off in tenths. */
.bl{display:block;height:20px;width:calc(var(--w,100)*1%);min-width:8px;background:currentColor}
.bl.all{border:2px solid var(--vd-i);background:repeating-linear-gradient(90deg,var(--vd-i) 0 2px,transparent 2px 10px) 0 100%/100% 45% no-repeat,var(--vd-x1)}
.bl.pic{width:30%;border:2px dashed currentColor;background:none}
.whole{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0 0 4px;font-size:1.06rem}
.whole b{font-weight:800}

.scale .file{margin:0;padding:0;border:0;border-radius:0;background:none}
.scale .file .wave{display:none}
.scale .file .name{font-size:1.3rem;line-height:1.2;font-weight:800;letter-spacing:-.01em;color:var(--vd-i)}
.scale .file .meta{display:block;margin-top:1px;font-size:1rem;color:var(--vd-i)}
.scale .file .still{color:var(--vd-i)}
.scale .file+.bl{margin-top:12px}
.scale .opts{margin-top:12px}
.scale .opt{padding:6px 0;font-size:1.06rem}
.scale .opt input{width:22px;height:22px;accent-color:var(--vd-i)}
.scale .opt i{color:var(--vd-i)}

.scale :is(.problem,.err){border:0;border-left:10px solid var(--vd-x2);border-radius:0;padding:4px 0 4px 16px}
.scale :is(.problem b,.err h3,.key.no h3){font-size:1.3rem;line-height:1.15;font-weight:800;letter-spacing:-.01em;font-family:inherit;color:var(--vd-e)}
.scale .err.calm{border-color:var(--vd-i)}
.scale .err.calm h3{color:var(--vd-i)}
.scale :is(.problem p,.err p,.key p){font-size:1.04rem;color:var(--vd-i)}
.scale .err .detail{font-family:inherit;font-size:1rem;overflow-wrap:anywhere}
.scale .key .bad{font-weight:700;color:var(--vd-e)}
.scale .keyrow input{border:3px solid var(--vd-i);border-radius:0;padding:10px 12px}
.scale .keyrow .btn{padding-inline:13px}
.scale .ways{border-top:2px solid var(--vd-i);font-size:1rem}

/* While it works: the tape runs out, and the red line is where it has got to. */
.scale .bar{height:30px;border:2px solid var(--vd-i);border-radius:0;
  background:repeating-linear-gradient(90deg,var(--vd-i) 0 2px,transparent 2px 2.5%) 0 100%/100% 40% no-repeat,var(--vd-c)}
.scale .bar i{border-right:5px solid var(--vd-x2);background:repeating-linear-gradient(90deg,var(--vd-i) 0 2px,transparent 2px 10px) 0 100%/100% 40% no-repeat,var(--vd-x1)}
.scale .steps{gap:8px}
.scale .steps li{font-size:1.08rem;color:var(--vd-i)}
.scale .steps li[data-status=running]{font-weight:800}
.scale .steps li .mark{width:20px;height:20px;border:2px solid var(--vd-i);border-radius:0;color:var(--vd-i);font-size:.9rem;font-weight:800;line-height:1}
.scale .steps li[data-status=done] .mark{background:var(--vd-i);border-color:var(--vd-i);color:var(--vd-x1)}
.scale .steps li[data-status=running] .mark{border:0;border-left:5px solid var(--vd-x2)}
.scale .steps li :is(.why,.secs){font-size:1rem;color:inherit}

/* What came back. */
.sum{margin:0 0 16px;text-wrap:balance;font-family:var(--vd-font-head);font-size:2.5rem;line-height:.94;font-weight:900;letter-spacing:-.01em}
.scale .arts,.scale [data-r=main]:not(:empty)~.arts{margin-top:0;padding-top:0;border:0}
.scale[data-is=running] [data-r=main]:not(:empty)~.arts{margin-top:20px}
.scale .tabs{display:block;border:0;border-top:2px solid var(--vd-i)}
.scale .tabs button{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 12px;width:100%;min-height:58px;padding:8px 10px 10px;border:0;border-bottom:2px solid var(--vd-i);
  font-size:1.14rem;font-weight:700;text-align:left;color:var(--vd-i)}
.scale .tabs .bl{grid-column:1/-1}
.scale .tabs button:hover{background:var(--vd-tn)}
.scale .tabs button[aria-selected=true]{font-weight:800;background:var(--vd-i);color:var(--vd-x1);border-bottom:2px solid var(--vd-i)}
.scale .tabs time{font-weight:800;font-variant-numeric:tabular-nums}
.whole.ref{margin:0;padding:0 10px}
.ref+.bl.all{margin:3px 10px 14px;width:calc((100% - 20px)*var(--w)/100)}
.scale .pane{max-height:none;padding:18px 0 0;overflow:visible;font-size:1.16rem;line-height:1.5;color:var(--vd-i)}
.scale .pane h4{font-family:var(--vd-font-head);font-size:1.9rem;line-height:1;font-weight:900;letter-spacing:-.005em;margin:22px 0 8px}
.scale .pane h4:first-child{margin-top:0}
.scale .pane :is(strong,h4){color:var(--vd-i)}
.scale .pane li{margin-bottom:8px}
.scale :is(#p-transcript,#p-translation){max-width:74ch}
.scale .drawing{font-size:1.06rem;color:var(--vd-i)}
.scale .acts{margin-top:18px;padding-top:16px;border-top:2px solid var(--vd-i)}
.scale .wide{margin-top:12px}
.scale .record{margin-top:16px;padding-top:12px;border-top:2px solid var(--vd-i)}
.scale .record summary{font-size:1rem;color:var(--vd-i)}
@container (min-width:820px){
  .scale[data-is=results] .head{padding:22px 32px 0}
  .scale[data-is=results] .demo{margin:16px 32px 0}
  .scale[data-is=results] .body{display:grid;grid-template-columns:minmax(310px,390px) minmax(0,1fr);grid-template-rows:auto auto 1fr;gap:0 clamp(32px,5cqi,72px);padding:22px 32px 30px}
  .scale[data-is=results] .arts:not([hidden]){display:contents}
  .scale[data-is=results] [data-r=problem]{grid-column:1/-1}
  .scale[data-is=results] [data-r=main]{display:contents}
  .scale .sum{grid-column:1/-1;font-size:clamp(3rem,6cqi,5.2rem);line-height:.88;margin-bottom:24px}
  .scale .meas{grid-column:1;grid-row:3}
  .scale[data-is=results] .body{grid-template-rows:auto auto auto auto 1fr}
  .scale .tabs{grid-column:1;grid-row:4}
  .scale .pane{grid-column:2;grid-row:3/span 3;padding-top:0;font-size:1.24rem}
  .scale [part=after]{grid-column:1;grid-row:5}
  .scale[data-is=results] .acts{padding-top:0;border:0}          /* right under the bars, which end in a line */
  .scale .caveat{padding-inline:32px}
}
@media (max-width:620px){
  .scale .body{padding:14px 14px 16px}
  .scale>.head{padding:14px 14px 0}
  .scale .demo{margin-inline:14px}
  .scale .btn{padding-inline:10px}
  .scale .runrow .btn{width:auto;min-height:52px}
  .scale .runrow .btn-primary{flex:1}
  .scale .honesty{margin:0 14px}
  .scale .honesty p{font-size:.9rem;line-height:1.4}
  .scale .caveat{padding-inline:14px}
  .scale .sum{font-size:2.1rem}
  .scale .pane{font-size:1.1rem}
  /* Before anything is added: the two buttons, the statement, and then the rest. */
  .scale.empty .words{display:none}
  .scale.empty .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(8.4rem,1fr));gap:8px;margin:12px 14px 10px}
  .scale.empty .row .btn{min-height:50px;padding-inline:4px;font-size:1.02rem}
  .scale.empty .honesty{padding:9px 0 11px}
  .scale.empty .also{order:1;margin:0 14px 14px}
  .scale.empty .problem{margin:12px 14px 0}
  .scale[data-is=down] .body{margin-top:14px}
}
@media (prefers-reduced-motion:no-preference){.bl{transition:width .5s cubic-bezier(.2,.8,.2,1)}}
`

const times = (t, h) => {
    const r = t._shown
    return { debrief: r.summary && h.reading(r.summary), transcript: r.transcript && h.reading(r.transcript), translation: r.translation && h.reading(r.translation) }
}
/* What a full bar stands for, and how much of it something else takes. */
const whole = (t, h) => Math.max(1, t.seconds, ...Object.values(times(t, h)).filter(Boolean))
const share = (t, h, long) => (long / whole(t, h) * 100).toFixed(1)

export default {
    name: 'scale',
    css: CSS,
    upright: true,

    empty: () => `<div class="words"><h3>Add a voice note</h3>
<p class="say">Drop it here, or <button type="button" class="link" data-act="pick">choose a file</button>. Nothing is sent until you press Run.</p></div>
<div class="row" part="drop-actions">
  <button type="button" class="btn btn-primary" part="try-demo" data-act="demo">Watch the sample</button>
  <button type="button" class="btn btn-quiet" part="add" data-act="pick">Add a recording</button>
</div>
<p class="also">The sample needs no key. <span class="phone">Nothing is sent until you press Run.</span>
  Nothing to hand? <button type="button" class="link" part="try-sample" data-act="sample">Load a short test recording</button></p>`,

    ready(t, h) {
        const row = t._fileRow('<button type="button" class="btn btn-quiet btn-sm" data-act="reset">Remove</button>')
        const tape = t.seconds ? `<span class="bl all" aria-hidden="true"></span><p class="whole"><span>${h.clock(t.seconds)} to hear</span></p>` : ''
        return t._trialReady().replace(row, row + tape)
    },

    /* The heading says what the bars show, in the numbers they were drawn from. */
    results(t, h) {
        const at = times(t, h), heard = t.seconds ? h.clock(t.seconds) : ''
        const what = at.debrief ? 'debrief' : 'transcript', read = h.clock(at[what] || 0)
        return `<p class="sum">${heard ? `It takes ${heard} to hear. ` : ''}The ${what} takes ${read} to read.</p>
${heard ? `<div class="meas"><p class="whole ref"><b>${t._demo ? 'The sample' : 'Your recording'}</b> <span>${heard} to hear</span></p><span class="bl all" style="--w:${share(t, h, t.seconds)}" aria-hidden="true"></span></div>` : ''}`
    },

    tab(t, h, id, label) {
        const long = times(t, h)[id]
        return long ? `<span>${label}</span> <time datetime="PT${long}S">${h.clock(long)}</time><i class="bl" style="--w:${share(t, h, long)}"></i>`
            : `<span>${label}</span><i class="bl pic"></i>`
    },
}
