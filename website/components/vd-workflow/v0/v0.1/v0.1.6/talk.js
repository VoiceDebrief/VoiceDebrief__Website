/* talk.js — the tool in All talk (issue 052). See MODULES in vd-workflow.js.

   The page is a mouth that talks until somebody shuts it, and the tool is its one big
   white tooth. While a recording is being written up the mouth in the tool is talking,
   and each step that finishes shuts it a little further. What comes back is that mouth
   open again, with the parts of the result on its teeth: a tab is a tooth, and the one
   that is chosen runs down into the page it opens.

   The headline says "They talk. You read." So the result says for how long, of each,
   in numbers worked out from what is on screen. */

import '../../../../vd-mouth/v0/v0.1/v0.1.0/vd-mouth.js'

/* The upper lip's own outline, with the dip in the middle. */
const BOW = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 10' preserveAspectRatio='none'%3E%3Cpath d='M0 10C12 4 24 0 36 0C43 0 45.500 3 50 3C54.500 3 57 0 64 0C76 0 88 4 100 10Z'/%3E%3C/svg%3E") 0 0/100% 100% no-repeat`

const CSS = `
.talk{container-type:inline-size;position:relative;border:0;border-radius:var(--vd-r-panel) var(--vd-r-panel) 72px 72px;box-shadow:none;overflow:visible;color:var(--vd-i);background:var(--vd-c)}
:host(.dragover) .talk{outline:8px solid var(--vd-x1)}
.talk :focus-visible{outline:4px solid var(--vd-i);outline-offset:3px;border-radius:14px}
.talk .btn:focus-visible{border-radius:27px}
.talk>.head{padding:22px 28px 0;border:0;background:none}
.talk .head .dot{display:none}
.talk .head .state,.talk .head .state.done{font-size:1.1rem;font-weight:700;color:var(--vd-i)}
.talk:is([data-is=empty],[data-is=down]) .head{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0;margin:0}
.talk .demo{display:block;margin:14px 28px 0;padding:10px 16px 11px;border:0;border-radius:20px;background:var(--vd-x3);font-size:1rem;line-height:1.4;color:var(--vd-i)}
.talk .demo[hidden]{display:none}
.talk .demo .tag{display:inline-block;padding:1px 9px 2px;margin-right:4px;border-radius:99px;background:var(--vd-i);color:var(--vd-ai);font-size:.9rem;font-weight:700;letter-spacing:0;text-transform:lowercase}
.talk .demo .tag::first-letter{text-transform:uppercase}
.talk .body{padding:24px 28px 18px}
.talk h3{font-family:var(--vd-font-head);font-size:2.1rem;line-height:1;font-weight:400;letter-spacing:-.01em}
.talk p:not(.sum){text-wrap:pretty}
.talk .say{margin:10px 0 0;font-size:1.06rem;line-height:1.42}
.talk .row{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 0}
.talk .btn{min-height:52px;padding:10px 22px;border:3px solid var(--vd-i);border-radius:27px;background:var(--vd-c);color:var(--vd-i);font-size:1.06rem;font-weight:700}
.talk .btn:hover{border-color:var(--vd-i);background:var(--vd-x2)}
.talk .btn-primary{background:var(--vd-i);color:var(--vd-ai)}
.talk .btn-primary:hover:not(:disabled){border-color:var(--vd-k2);background:var(--vd-k2)}
.talk .btn-sm{min-height:44px;padding:7px 16px;border-width:2px;font-size:1rem}
.talk .btn[aria-disabled=true]{background:var(--vd-off);border-color:var(--vd-off);color:var(--vd-offi)}
.talk :is(.link,a){color:inherit;text-decoration-thickness:2px;text-underline-offset:.2em}
.talk :is(.link,a):hover{text-decoration-color:var(--vd-x1);text-decoration-thickness:3px;color:inherit}
.talk .also{margin:12px 0 0;text-align:left;font-size:1rem;color:var(--vd-i)}
.talk :is(.small,.billing,.quote){font-size:1rem;color:var(--vd-i)}
.talk .quote b{font-weight:800}

.talk .honesty{margin:0 28px;padding:14px 0 30px;border-top:3px solid var(--vd-x2);background:none}
.talk .honesty .eyebrow{font-size:1rem;font-weight:700;letter-spacing:0;color:var(--vd-i)}
.talk .honesty p{margin:2px 0 0;font-size:.97rem;line-height:1.43;color:var(--vd-i)}
.talk .caveat{margin:0 28px;padding:14px 0 30px;border-top:3px solid var(--vd-x2);background:none;font-size:1rem;color:var(--vd-i)}
.talk .caveat strong{color:var(--vd-i)}

/* A recording nobody has listened to yet: a mouth that is shut. */
.talk .file{margin:0;padding:0;border:0;border-radius:0;background:none;gap:16px}
.talk .file .wave{display:none}
.talk .file .name{font-size:1.24rem;line-height:1.25;font-weight:700;letter-spacing:-.01em;color:var(--vd-i)}
.talk .file .meta{display:block;margin-top:1px;font-size:1rem;color:var(--vd-i)}
.talk .file .still{color:var(--vd-i)}
.talk .file vd-mouth{flex:none;width:84px;height:54px;margin:-4px 0}
.talk .opts{margin-top:14px}
.talk .opt{padding:6px 0;font-size:1.06rem}
.talk .opt input{width:22px;height:22px;accent-color:var(--vd-i)}
.talk .opt i{color:var(--vd-i)}

.talk :is(.problem,.err){margin:0;padding:0;border:0;border-radius:0}
.talk .problem{margin-bottom:18px;padding:13px 18px 15px;border-radius:22px;background:var(--vd-tn)}
.talk :is(.problem b,.err h3,.key.no h3){font-family:inherit;font-size:1.3rem;line-height:1.2;font-weight:700;letter-spacing:-.01em;color:var(--vd-e)}
.talk .err.calm h3{color:var(--vd-i)}
.talk :is(.problem p,.err p,.key p){font-size:1.04rem;color:var(--vd-i)}
.talk .err .detail{font-family:inherit;font-size:1rem;overflow-wrap:anywhere}
.talk .key h3{font-size:1.9rem}
.talk .key.no h3{font-size:1.3rem}
.talk .key .bad{font-weight:700;color:var(--vd-e)}
.talk .keyrow input{border:3px solid var(--vd-i);border-radius:27px;padding:10px 18px}
.talk .keyrow .btn{padding-inline:15px}
.talk .ways{border-top:3px solid var(--vd-x2);font-size:1rem}

.talk .bar{display:none}
.talk .run{height:clamp(120px,38cqi,210px);max-width:520px;margin:0 auto}
.talk[data-is=error] .run{width:150px;height:76px;margin:-6px 0 2px -4px}
.talk[data-is=down] .run{display:none}
.talk .steps{gap:9px}
.talk .steps li{font-size:1.08rem;color:var(--vd-i)}
.talk .steps li[data-status=running]{font-weight:700}
.talk .steps li .mark{width:22px;height:22px;border:2px solid var(--vd-i);color:var(--vd-i);font-size:.9rem;font-weight:700;line-height:1}
.talk .steps li[data-status=done] .mark{background:var(--vd-i);border-color:var(--vd-i);color:var(--vd-ai)}
.talk .steps li[data-status=running] .mark{border-width:6px;border-color:var(--vd-x1);color:transparent}
.talk .steps li :is(.why,.secs){font-size:1rem;color:inherit}

/* What has come back hangs in an open mouth, under its top lip. */
.talk .arts,.talk [data-r=main]:not(:empty)~.arts{margin-top:22px;padding:0 8px 8px;border:0;border-top:14px solid var(--vd-x1);border-radius:22px 22px 34px 34px;background:var(--vd-k)}
.talk .tabs{display:flex;flex-wrap:wrap;gap:0 5px;margin:0;padding:0 2px;border:0}
.talk .tabs button{flex:1 1 auto;min-height:52px;margin-bottom:12px;padding:10px 10px 12px;border:0;border-radius:0 0 20px 20px;background:var(--vd-c);font-size:1.06rem;font-weight:500;color:var(--vd-i)}
.talk .tabs button:hover{background:var(--vd-x2)}
.talk .tabs button[aria-selected=true]{margin-bottom:0;border:0;border-radius:0;background:var(--vd-c);font-weight:800}
.talk .tabs button:focus-visible{outline-color:var(--vd-x1);outline-offset:-5px;border-radius:0 0 20px 20px}
.talk .pane{max-height:420px;padding:18px 20px 20px;border-radius:18px 18px 26px 26px;background:var(--vd-c);font-size:1.12rem;line-height:1.55;color:var(--vd-i)}
.talk[data-end=first] .pane{border-top-left-radius:0}
.talk .pane h4{font-family:var(--vd-font-head);font-size:1.6rem;line-height:1.05;font-weight:400;letter-spacing:-.005em;margin:24px 0 9px}
.talk .pane h4:first-child{margin-top:0}
.talk .pane :is(strong,h4){color:var(--vd-i)}
.talk .pane li{margin-bottom:8px}
.talk .pane:focus-visible{outline-offset:-6px;border-radius:18px}
.talk :is(#p-transcript,#p-translation)>*{max-width:72ch}
.talk .drawing{font-size:1.06rem;color:var(--vd-i)}
.talk .acts{margin-top:0;padding-top:0;border:0}
.talk .acts .btn{padding-inline:12px}
.talk [part=after]:not(:empty){padding-top:20px}
.talk .wide{margin-top:12px}
.talk .record{margin-top:16px;padding-top:12px;border-top:3px solid var(--vd-x2)}
.talk .record summary{font-size:1rem;color:var(--vd-i)}

/* A finished run is the whole mouth. The head is on the top lip, and so is the line
   that says how long they talked and how long it takes to read. */
.talk[data-is=results]{border-radius:0;background:var(--vd-k);--side:10px;--in:20px}
.talk[data-is=results]::before,.talk[data-is=results]::after{content:"";position:absolute;left:0;right:0;height:var(--lip,38px);background:var(--vd-x1)}
.talk[data-is=results]::before{bottom:calc(100% - 1px);-webkit-mask:${BOW};mask:${BOW}}
.talk[data-is=results]::after{top:calc(100% - 1px);border-radius:0 0 50% 50%/0 0 100% 100%}
.talk[data-is=results] :is(.head,.demo,[data-r=main]){background:var(--vd-x1);color:var(--vd-ki)}
.talk[data-is=results] .head{flex-wrap:wrap;gap:8px 14px;padding:4px var(--in) 0}
.talk[data-is=results] .head .state{color:inherit}
.talk[data-is=results] .head .btn{border-color:var(--vd-ki);background:none;color:inherit}
.talk[data-is=results] .head .btn:hover{background:var(--vd-ki);color:var(--vd-i)}
.talk[data-is=results] .head :focus-visible{outline-color:var(--vd-ki)}
.talk[data-is=results] .demo{margin:0;padding:8px var(--in) 0;border-radius:0}
.talk[data-is=results] .demo .tag{background:var(--vd-ki);color:var(--vd-i)}
.talk[data-is=results] .body{padding:0}
.talk[data-is=results] [data-r=problem]:not(:empty){padding:12px var(--in) 0;background:var(--vd-x1)}
.talk[data-is=results] .problem{margin:0;background:var(--vd-c)}
.talk .sum{margin:0;padding:12px var(--in) 20px;text-wrap:balance;text-align:center;font-family:var(--vd-font-head);font-size:clamp(1.5rem,7.5cqi,2.3rem);line-height:1.06;letter-spacing:-.01em}
.talk .sum span{display:inline-block}
.talk[data-is=results] [data-r=main]~.arts{margin:0;padding:0;border:0;border-radius:0;background:none}
.talk[data-is=results] .tabs{padding:0 var(--side)}
.talk[data-is=results] .pane{max-height:none;margin:0 var(--side);padding:24px var(--in) 24px;border-radius:26px 26px 0 0;overflow:visible}
.talk[data-is=results][data-end=first] .pane{border-top-left-radius:0}
.talk[data-is=results] [part=after]{margin:0 var(--side);padding:0 var(--in) 22px;background:var(--vd-c)}
.talk[data-is=results] .caveat{margin:0 var(--side);padding:0 var(--in);border:0;background:var(--vd-c);border-radius:0 0 34px 34px;border-bottom:26px solid var(--vd-c);box-shadow:0 12px 0 var(--vd-k)}
.talk[data-is=results] .caveat::before{content:"";display:block;margin-bottom:14px;border-top:3px solid var(--vd-x2)}
@container (max-width:450px){.talk .row .btn{padding-inline:15px}}
/* On the smallest phones, and with very large letters, the name of the recording needs the room. */
@container (max-width:19rem){.talk .file vd-mouth{display:none}}
@container (min-width:820px){
  .talk[data-is=results] .head{padding:0 clamp(40px,7cqi,92px)}
  .talk[data-is=results] .demo{padding:6px clamp(40px,7cqi,92px) 0}
  .talk[data-is=results] [data-r=problem]:not(:empty){padding:14px clamp(40px,7cqi,92px) 0}
  .talk .sum{padding-block:10px 26px;font-size:clamp(2.7rem,4.9cqi,4.4rem)}
  .talk[data-is=results] .tabs{gap:0 8px;padding:0 clamp(30px,5cqi,64px)}
  .talk[data-is=results] .tabs button{flex:0 1 210px;min-height:84px;margin-bottom:18px;border-radius:0 0 38px 38px;font-size:1.24rem}
  .talk[data-is=results] .tabs button[aria-selected=true]{margin-bottom:0;border-radius:0}
  .talk[data-is=results] .body{display:grid;grid-template-columns:clamp(30px,5cqi,64px) minmax(0,1fr) minmax(280px,360px) clamp(30px,5cqi,64px)}
  .talk[data-is=results] :is([data-r=problem],[data-r=main],.tabs){grid-column:1/-1}
  .talk[data-is=results] [data-r=main]~.arts:not([hidden]){display:contents}
  .talk[data-is=results] .pane{grid-column:2;margin:0;padding:34px 40px 40px;border-radius:0;font-size:1.22rem}
  .talk[data-is=results] [part=after]{grid-column:3;margin:0;padding:34px 40px 30px 0;border-radius:0 34px 0 0}
  .talk[data-is=results] .caveat{margin:0 clamp(30px,5cqi,64px);padding:0 40px;border-radius:0 0 72px 72px;border-bottom-width:34px;box-shadow:none}
  .talk .acts{flex-direction:column;align-items:stretch}
}
@media (max-width:620px){
  .talk{border-radius:28px 28px 52px 52px}
  .talk .body{padding:18px 18px 14px}
  .talk>.head{padding:16px 18px 0}
  .talk .demo{margin-inline:18px}
  .talk .btn{padding-inline:12px}
  .talk .runrow .btn{width:auto;min-height:52px}
  .talk .runrow .btn-primary{flex:1}
  .talk .file{gap:12px}
  .talk .file vd-mouth{width:66px;height:44px}
  .talk .file .wide-only{display:none}
  .talk :is(.honesty,.caveat){margin:0 20px}
  .talk .honesty p{font-size:.9rem;line-height:1.42}
  .talk .tabs button{min-height:54px;padding-inline:6px;font-size:1rem}
  .talk .pane{max-height:52vh;padding-inline:16px}
  .talk[data-is=results] .pane{max-height:none}
  .talk[data-is=results] [part=after]{padding-top:4px}
  .talk .acts .btn{flex:1 1 auto;max-width:100%;padding-inline:9px;font-size:.97rem}
  .talk .acts .wide .btn,.talk .acts .btn-primary{font-size:1.02rem}
  /* Before anything is added: the two buttons, the statement, and then the rest. */
  .talk.empty .words{display:none}
  .talk.empty .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.1rem,1fr));gap:8px;margin:14px 14px 12px}
  .talk.empty .row .btn{min-height:52px;padding-inline:4px;font-size:1.02rem}
  .talk.empty .honesty{padding:10px 0 12px}
  .talk.empty .also{order:1;margin:0 20px 22px}
  .talk.empty .problem{margin:14px 14px 0}
  .talk[data-is=down] .body{margin-top:18px}
}
@media (max-width:380px){.talk.empty .row .btn{font-size:.94rem}}
`

const over = (steps) => steps.filter(s => ['done', 'skipped', 'degraded'].includes(s.status)).length

export default {
    name: 'talk',
    css: CSS,
    parts: { mouth: '<vd-mouth class="run" data-el="mouth" hidden></vd-mouth>' },
    order: ['problem', 'mouth', 'main', 'arts', 'after'],

    empty: () => `<div class="words"><h3>Add a voice note</h3>
<p class="say">Drop it here, or <button type="button" class="link" data-act="pick">choose a file</button>. Nothing is sent until you press Run.</p></div>
<div class="row" part="drop-actions">
  <button type="button" class="btn btn-primary" part="try-demo" data-act="demo">Watch the sample</button>
  <button type="button" class="btn btn-quiet" part="add" data-act="pick">Add a recording</button>
</div>
<p class="also">The sample needs no key. <span class="phone">Nothing is sent until you press Run.</span>
  Nothing to hand? <button type="button" class="link" part="try-sample" data-act="sample">Load a short test recording</button></p>`,

    ready(t, h) {
        const long = t.seconds ? `, ${h.clock(t.seconds)}<span class="wide-only"> of talking</span>` : ''
        return t._trialReady().replace('<svg class="wave"', '<vd-mouth shape="shut"></vd-mouth><svg class="wave"')
            .replace('</span></span>', `${long}</span></span>`)
    },

    /* The two halves of the page's headline, with their lengths. A note so short that
       reading it takes longer has nothing to boast about, and then it doesn't. */
    results(t, h) {
        const r = t._shown, long = h.reading(r.summary || r.transcript || ''), read = h.clock(long)
        return `<p class="sum">${t.seconds > long ? `<span>They talked for ${h.clock(t.seconds)}.</span> <span>You read for ${read}.</span>`
            : `<span>That’s ${read} of reading.</span>`}</p>`
    },

    drawn(t, h, { state, tabs, tab, showing }) {
        const panel = t.shadowRoot.querySelector('.panel'), at = tabs.findIndex(([id]) => id === tab)
        panel.dataset.end = showing && at === 0 ? 'first' : ''
        /* It talks for as long as the run does, and every step that is over shuts it
           some more. A run that broke off leaves it shut. */
        const mouth = panel.querySelector('[data-el=mouth]'), steps = t._steps || []
        const gap = state === 'running' ? 1 - .88 * (steps.length ? over(steps) / steps.length : 0) : 0
        mouth.hidden = state !== 'running' && state !== 'error'
        mouth.toggleAttribute('talking', state === 'running')
        if (mouth.getAttribute('gap') !== gap.toFixed(2)) mouth.setAttribute('gap', gap.toFixed(2))
    },
}
