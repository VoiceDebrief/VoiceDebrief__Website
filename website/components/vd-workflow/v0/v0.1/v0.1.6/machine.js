/* machine.js — the tool in The machine (issue 052). See MODULES in vd-workflow.js.

   The tool is an answering machine. What it has to say comes out of its top on paper,
   and everything there is to press is a button on its front, in the same place in every
   state. A recording is a cassette with its name on the label. The red number is the most
   a run can cost, and a button that sends anything is red. No other one does.

     empty     the page has an example coming out of it, and the tape in it is hers
     ready     a slip with the name of the recording, and that nothing has been sent
     key       it asks for the key on paper, and the red button saves it
     running   the reels turn, the tape winds over, and the steps are printed
     results   all of it is on the paper. The machine is smaller and stays at the foot of
               the window, so the paper is still coming out of it. If there is no
               infographic, the red button asks for one

   The page has to make room for the paper: nothing, a slip beside its headline, or a
   sheet where the headline was. The element says which in `paper`. */

import '../../../../vd-tape/v0/v0.1/v0.1.0/vd-tape.js'
import '../../../../vd-digits/v0/v0.1/v0.1.0/vd-digits.js'

/* The edge of a piece of paper that was torn off. */
const TORN = 'conic-gradient(from 135deg at 50% 0,transparent,black 1deg 89deg,transparent 90deg) 0 0/14px 7px repeat-x'

const CSS = `
.machine{--plastic:color-mix(in srgb,var(--vd-i) 91%,var(--vd-c));--deep-red:color-mix(in srgb,var(--vd-x2) 74%,var(--vd-i));
  --side:max(0px,calc((100% - 920px)/2));--in:56px;--tall:var(--bay,160px);--key:clamp(54px,7.3vh,68px);--ledge:18px;
  position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);
  border:0;border-radius:0;box-shadow:none;overflow:visible;background:none;color:var(--vd-i)}
.machine .body,.machine .sheet,.machine .box,.machine [data-r=after]{display:contents}
.machine :is(.head,.demo,[data-r=problem],[data-r=main],.arts,.face,.keys){grid-column:1/-1}
.machine :focus-visible{outline:4px solid var(--vd-i);outline-offset:3px;border-radius:5px}
.machine h3{font-size:1.6rem;line-height:1.02;font-weight:900;letter-spacing:-.035em}
.machine p:not(.led){text-wrap:pretty}
.machine :is(.link,a:not(.btn)){color:inherit;text-decoration-thickness:2px;text-underline-offset:.2em}
.machine :is(.link,a:not(.btn)):hover{color:inherit;text-decoration-thickness:3px;text-decoration-color:var(--vd-x2)}
/* On paper a button is a box with its name in it. */
.machine .btn{min-height:44px;padding:7px 15px;border:2px solid var(--vd-i);border-radius:var(--vd-r-ctl);background:none;color:var(--vd-i);font-size:1rem;font-weight:700}
.machine .btn:hover{border-color:var(--vd-i);background:var(--vd-x1)}

/* ── the front ── */
.machine .face{display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1.3fr) minmax(0,1.14fr);gap:0 22px;padding:calc(10px + var(--tall)*.05) 24px calc(8px + var(--tall)*.05);
  border-radius:20px 20px 0 0;background:var(--vd-x1);box-shadow:inset 0 3px 0 var(--vd-c),0 -3px 0 var(--plastic)}
.machine .grille{border-radius:14px;background:radial-gradient(circle,var(--plastic) 2.9px,transparent 3.5px) 0 0/14px 14px round}
.machine .bay{display:grid;place-items:center;height:var(--tall);border-radius:14px;background:var(--plastic);box-shadow:inset 0 6px 0 var(--vd-i);overflow:hidden}
.machine .bay vd-tape{width:calc((var(--tall)*.94 - 6px)*300/190)}
:host(.dragover) .machine .bay{outline:6px solid var(--vd-x2);outline-offset:-6px}
.machine .set{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 18px;align-content:space-between}
.machine .led{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:14px;height:calc(var(--tall)*.44);margin:0;padding:3px 18px 0;border-radius:10px;
  background:color-mix(in srgb,var(--vd-x2) 10%,var(--vd-i));box-shadow:inset 0 5px 0 var(--vd-i);color:color-mix(in srgb,var(--vd-x2) 62%,var(--vd-c));font-size:1.06rem;line-height:1.2;font-weight:600}
.machine .led vd-digits{flex:none;height:calc(var(--tall)*.33)}
.machine .flip{position:relative;display:grid;align-content:end;gap:5px;font-size:1rem;line-height:1.2;font-weight:700;letter-spacing:-.01em;cursor:pointer}
.machine .flip input{position:absolute;z-index:1;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.machine .flip i{position:relative;display:grid;grid-template-columns:1fr 1fr;place-items:center;height:calc(22px + var(--tall)*.13);border-radius:8px;background:var(--plastic);color:var(--vd-c);font-style:normal}
.machine .flip i::before{content:"";position:absolute;left:5px;top:5px;bottom:5px;width:calc(50% - 5px);border-radius:5px;background:var(--vd-x1);box-shadow:inset 0 -5px 0 var(--vd-x3);transition:transform .14s}
.machine .flip :checked+i::before{transform:translateX(100%);background:var(--vd-x2);box-shadow:inset 0 -5px 0 var(--deep-red)}
.machine .flip b{position:relative;font-weight:inherit}
.machine .flip :not(:checked)+i b:first-child,.machine .flip :checked+i b:last-child{color:var(--vd-i)}
.machine .flip :focus-visible+i{outline:4px solid var(--vd-i);outline-offset:1px;box-shadow:0 0 0 1px var(--vd-x1)}
.machine .flip :disabled{cursor:default}
.machine .keys{display:flex;gap:6px;padding:10px 24px 14px;border-radius:0 0 12px 12px;background:var(--plastic)}
.machine .keys .btn{flex:1 1 0;min-width:0;min-height:var(--key);padding:5px 12px 13px;border:0;border-radius:5px 5px 10px 10px;background:var(--vd-x1);box-shadow:inset 0 -9px 0 var(--vd-x3);
  font-size:1.12rem;line-height:1.1;letter-spacing:-.02em;text-align:center;white-space:normal;text-wrap:balance;transition:transform .07s}
.machine .keys .btn:hover{background:var(--vd-c)}
.machine .keys :is(.btn:active,.down){transform:translateY(5px);box-shadow:inset 0 -4px 0 var(--vd-x3)}
.machine .keys .red{flex-grow:1.55;background:var(--vd-x2);box-shadow:inset 0 -9px 0 var(--deep-red);font-size:1.5rem;font-weight:900;letter-spacing:-.04em}
.machine .keys .red:hover{background:color-mix(in srgb,var(--vd-x2) 86%,var(--vd-c))}
.machine .keys .red:is(:active,.down){box-shadow:inset 0 -4px 0 var(--deep-red)}
.machine .keys :is(.down,[aria-disabled=true]){background:color-mix(in srgb,var(--vd-x2) 72%,var(--vd-x1));color:var(--vd-i);cursor:default}
.machine .keys .btn:focus-visible{outline:4px solid var(--vd-c);outline-offset:-4px;box-shadow:inset 0 0 0 8px var(--vd-i);border-radius:5px 5px 10px 10px}

/* ── the shelf it stands on ── */
.machine::before{content:"";grid-area:9/1/10/-1;z-index:-1;margin-inline:calc(50% - 50vw);border-top:var(--ledge) solid color-mix(in srgb,var(--vd-desk) 66%,var(--vd-k2));background:var(--vd-k2)}
.machine .face{grid-row:7}
.machine .keys{grid-row:8}
.machine :is(.also,.honesty){grid-row:9;margin:0;padding:calc(var(--ledge) + 14px) 0 26px;border:0;background:var(--vd-k2) content-box;color:var(--vd-ki);font-size:1rem;line-height:1.42;text-align:left}
.machine .also{grid-column:1;padding-left:var(--edge,38px);padding-right:38px}
.machine .also b{display:block;margin-bottom:4px;font-size:1.25rem;line-height:1.22;font-weight:800;letter-spacing:-.015em;text-wrap:balance}
.machine .honesty{grid-column:2;padding-right:60px}
.machine .honesty .eyebrow{font-size:1.25rem;line-height:1.22;font-weight:800;letter-spacing:-.015em;color:inherit}
.machine .honesty p{margin:4px 0 0;font-size:inherit;line-height:inherit;color:inherit}
.machine .honesty strong{font-weight:800}
.machine .also :focus-visible{outline-color:var(--vd-ki)}

/* ── paper ── */
.machine .head{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);padding:0;border:0}
.machine .head .dot{display:none}
.machine .problem{margin:0;padding:0 0 12px;border:0;border-radius:0}
.machine .problem b{font-size:1.2rem;line-height:1.15;font-weight:900;letter-spacing:-.025em}
.machine .problem p{margin-top:3px;font-size:1rem;line-height:1.4;color:var(--vd-i)}
/* A slip beside the headline. */
.machine[data-paper=slip] .sheet{display:block;position:absolute;right:var(--slip-at,38px);bottom:calc(100% + 3px);width:var(--slip,440px);padding:22px 24px 16px;background:var(--vd-c);
  -webkit-mask:${TORN},linear-gradient(black 0 0) 0 7px/100% 100% no-repeat;mask:${TORN},linear-gradient(black 0 0) 0 7px/100% 100% no-repeat;animation:feed .8s steps(8) both}
@keyframes feed{from{transform:translateY(100%);clip-path:inset(0 0 100%)}to{transform:none;clip-path:inset(0)}}
.machine .slip h3{font-size:1.5rem;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;padding-bottom:.08em}
.machine .slip .meta{margin:3px 0 9px;font-size:1rem}
.machine .slip ul{margin:0;padding:0;list-style:none}
.machine .slip li{padding:6px 0;border-top:2px solid var(--vd-i);font-size:1.06rem;line-height:1.3}
.machine .slip li:first-child{font-weight:800}
/* A sheet across the top, where the headline was. */
.machine[data-paper=sheet] :is([data-r=problem],[data-r=main],.arts,.caveat),.machine:is([data-is=running],[data-is=results],[data-is=error]):not([data-paper=slip]) :is(.head,.demo){margin:0 var(--side);padding:0 var(--in);border:0;border-radius:0;background:var(--vd-c)}
.machine[data-paper=sheet]::after{content:"";position:absolute;left:var(--side);right:var(--side);bottom:calc(100% - 1px);height:7px;background:var(--vd-c);-webkit-mask:${TORN};mask:${TORN}}
.machine[data-paper=sheet] [data-r=main]{grid-row:4;padding-bottom:22px}
.machine[data-is=key] [data-r=main]{display:grid;align-items:center;min-height:var(--feed,220px);padding-top:26px}
.machine:is([data-is=running],[data-is=results],[data-is=error]):not([data-paper=slip]) .head{position:static;grid-row:1;display:flex;align-items:center;gap:14px;width:auto;height:auto;overflow:visible;clip-path:none;padding-top:26px;padding-bottom:4px}
.machine[data-paper=sheet] .head .state{font-size:clamp(1.5rem,2.6vw,2.1rem);line-height:1;font-weight:900;letter-spacing:-.04em;color:var(--vd-i)}
.machine .demo{grid-row:2;display:block;font-size:1rem;line-height:1.42;color:var(--vd-i)}
.machine .demo[hidden]{display:none}
.machine .demo .tag{display:inline-block;padding:0;background:none;color:inherit;font-size:1rem;font-weight:800;letter-spacing:0;text-transform:lowercase}
.machine .demo .tag::first-letter{text-transform:uppercase}
.machine .demo .tag::after{content:"."}
.machine [data-r=problem]{grid-row:3}
.machine[data-paper=sheet] [data-r=problem]:not(:empty){padding-top:16px;padding-bottom:4px}

.machine .key{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:18px 44px;align-items:center;margin:0}
.machine .key h3{text-wrap:balance}
.machine .key.no h3{color:var(--vd-e)}
.machine .key p{margin:9px 0 0;font-size:1.06rem;line-height:1.42;color:var(--vd-i)}
.machine .key label.kl{margin:0;font-size:1.06rem;font-weight:800;color:var(--vd-i)}
.machine .keyrow input{padding:9px 13px;border:2px solid var(--vd-i);border-radius:var(--vd-r-ctl);outline-offset:0}
.machine .keyrow .btn{padding-inline:13px}
.machine .key .bad{font-weight:700;color:var(--vd-e)}
.machine .key .small{max-width:none;margin-top:9px;font-size:1rem}

.machine .steps{display:grid;grid-auto-flow:column;grid-template-rows:repeat(3,auto);grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(5px,1.2vh,12px) 40px;margin:16px 0 0;padding:clamp(12px,1.9vh,18px) 0 0;border-top:2px solid var(--vd-i)}
.machine .steps li{align-items:baseline;gap:10px;font-size:clamp(1.06rem,2.1vh,1.2rem);line-height:1.25;color:var(--vd-i)}
.machine .steps li .mark{width:20px;height:auto;border:0;border-radius:0;justify-content:flex-start;background:none;color:inherit;font-size:1rem;font-weight:800}
.machine .steps li[data-status=running]{font-weight:800}
.machine .steps li[data-status=running] .mark{align-self:center;width:12px;height:12px;margin-right:8px;background:var(--vd-x2);color:transparent;overflow:hidden}
.machine .steps li[data-status=pending]{color:var(--vd-m)}
.machine .steps li :is(.why,.secs){font-size:1rem;color:inherit}
.machine[data-is=running] [data-r=main]{min-height:calc(var(--feed,220px) - 68px)}

.machine .err{margin-top:10px;padding:14px 0 0;border:0;border-top:2px solid var(--vd-i);border-radius:0}
.machine .err h3{font-size:1.3rem;letter-spacing:-.025em;color:var(--vd-e)}
.machine .err.calm h3{color:var(--vd-i)}
.machine[data-paper=slip] .err{margin:0;padding:0;border:0}
.machine .err p{margin-top:6px;font-size:1.06rem;line-height:1.45;color:var(--vd-i)}
.machine .err .detail{font-family:inherit;font-size:1rem;overflow-wrap:anywhere}
.machine .of{margin:0;font-size:1.06rem;overflow-wrap:anywhere}
.machine .record{margin:6px 0 0;padding:0;border:0}
.machine .record summary{font-size:1rem;color:var(--vd-i);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.2em}
.machine .record summary::marker{content:""}
.machine .record summary::-webkit-details-marker{display:none}

.machine .arts{grid-row:5}
.machine[data-paper=sheet] [data-r=main]~.arts{margin-top:0;padding-top:0;border:0}
.machine .tabs{gap:0 30px;border-bottom:2px solid var(--vd-i)}
.machine .tabs button{min-height:50px;padding:8px 0 7px;border:0;border-bottom:7px solid transparent;font-size:1.2rem;font-weight:600;letter-spacing:-.02em;color:var(--vd-i)}
.machine .tabs button:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.25em}
.machine .tabs button[aria-selected=true]{border-bottom:7px solid var(--vd-x2);font-weight:900;text-decoration:none}
.machine .pane{max-height:max(180px,calc(100vh - 560px));padding:20px 0 24px;font-size:1.16rem;line-height:1.5;color:var(--vd-i)}
.machine .pane h4{margin:26px 0 8px;font-size:1.4rem;line-height:1.1;font-weight:900;letter-spacing:-.03em}
.machine .pane h4:first-child{margin-top:0}
.machine .pane :is(strong,h4){color:var(--vd-i)}
.machine .pane strong{font-weight:800}
/* A list is ruled off line by line, as it is on the slips. */
.machine .pane :is(ul,ol){margin:0 0 14px;padding:0;list-style:none}
.machine .pane li{margin:0;padding:8px 0;border-top:2px solid var(--vd-i)}
.machine .drawing{font-size:1.06rem;color:var(--vd-i)}
.machine .caveat{font-size:1rem;line-height:1.45;color:var(--vd-i)}
.machine .caveat strong{color:inherit;font-weight:800}

/* ── there is something to read ──
   The machine gets smaller and stays within reach. */
.machine:has(>.caveat){display:flex;flex-direction:column}
.machine:has(>.caveat) [data-r=main]{min-height:0}
.machine:has(>.caveat)::before{content:none}
.machine:has(>.caveat) .caveat{order:1;padding-bottom:30px}
.machine:has(>.caveat) .caveat::before{content:"";display:block;margin-bottom:14px;border-top:2px solid var(--vd-i)}
.machine:has(>.caveat) .box{order:2;--tall:64px;--key:56px;display:grid;grid-template-columns:auto auto minmax(0,1fr);align-items:center;gap:0 18px;position:sticky;bottom:0;z-index:1;padding:12px 24px 0;
  border-radius:20px 20px 12px 12px;background:var(--vd-x1);box-shadow:inset 0 3px 0 var(--vd-c),0 -3px 0 var(--plastic)}
.machine:has(>.caveat) :is(.face,.set){display:contents}
.machine:has(>.caveat) :is(.grille,.flip){display:none}
.machine:has(>.caveat) .bay{border-radius:10px;padding:0 7px;box-shadow:none}
.machine:has(>.caveat) .bay vd-tape{width:calc((var(--tall) - 12px)*300/190)}
.machine:has(>.caveat) .led{height:var(--tall);grid-column:auto;min-width:180px;font-size:1rem}
.machine:has(>.caveat) .led vd-digits{height:44px}
.machine:has(>.caveat) .also{grid-area:1/3;padding:0;background:none;color:var(--vd-i)}
.machine:has(>.caveat) .also b{display:inline;margin:0;font-size:1rem;letter-spacing:0}
.machine:has(>.caveat) .keys{grid-area:2/1/3/-1;margin:12px -24px 0}
.machine:has(>.caveat) .keys .btn{font-size:1.02rem}
.machine:has(>.caveat) .keys .red{font-size:1.25rem}
.machine:has(>.caveat) .keys .more{flex-grow:1;font-size:1.02rem;font-weight:800;letter-spacing:-.02em}
.machine [data-r=drawing] .btn{display:none}                     /* it is on the front, and red */
.machine:is([data-is=results],[data-is=error]) .pane{max-height:none;overflow:visible}
@media (min-width:1001px){
  .machine[data-is=error] :is(.err,.record)>*{max-width:72ch}
}
/* At the foot of the window the round chat button lies over this corner: it has the end
   of the black strip to itself, like one key more. */
@media (min-width:1001px) and (max-width:1365px){.machine:has(>.caveat) .keys{padding-right:60px}}
@media (min-width:621px) and (max-width:1000px){.machine[data-is=running]:has(>.caveat) .keys{padding-right:60px}}
@media (max-width:1000px){
  .machine{--side:0px;--in:40px}
  .machine .face{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)}
  .machine .grille{display:none}
  /* At the foot of this window it would take too much of it. What came out is read first
     and the machine is at the end. While it is at work, Stop stays within reach. */
  .machine:has(>.caveat) .box{position:static}
  .machine:has(>.caveat) .keys{flex-wrap:wrap}
  .machine:has(>.caveat) .keys .btn{flex-basis:30%}
  .machine[data-is=running]:has(>.caveat) .box{position:sticky;padding-top:10px}
  .machine[data-is=running]:has(>.caveat) :is(.bay,.led){display:none}
  .machine[data-is=running]:has(>.caveat) .also{grid-area:1/1/2/-1}
  .machine[data-is=running]:has(>.caveat) .keys{grid-area:2/1/3/-1;flex-wrap:nowrap;margin-top:8px}
}
/* In half a laptop's window two columns are two narrow ones: what is beside something
   in a wide window goes under it. */
@media (max-width:880px){
  .machine .key{grid-template-columns:minmax(0,1fr);gap:16px}
  .machine .steps{grid-template:none;grid-auto-flow:row}
  .machine:has(>.caveat) .also{grid-area:2/1/3/-1;padding-top:12px}
  .machine:has(>.caveat) .keys{grid-area:3/1/4/-1}
}
/* With nothing beside the headline, the slip has a place of its own over the machine. */
@media (max-width:760px){
  .machine[data-paper=slip] .sheet{grid-area:4/1/5/-1;position:static;width:auto;margin:0 14px}
}
/* A phone holds the cassette beside the number, and two buttons. What can be set, and
   the button that sends, come with a recording. */
@media (max-width:620px){
  .machine,.machine.empty{display:grid;grid-template-columns:minmax(0,1fr);--in:18px;--key:52px;--ledge:14px;--edge:0px}
  .machine .face{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:12px 14px 10px;border-radius:16px 16px 0 0}
  .machine .set{display:contents}
  .machine .bay{border-radius:10px;box-shadow:none}
  .machine .bay vd-tape{width:min(calc((var(--tall) - 8px)*300/190),calc(100% - 8px))}
  .machine .led{grid-column:auto;flex-direction:column;justify-content:center;align-items:center;gap:6px;height:auto;padding:5px 8px 0;box-shadow:none;font-size:1rem;text-align:center}
  .machine .led br{display:none}
  .machine .led vd-digits{height:calc(var(--tall)*.48)}
  .machine[data-is=empty] .flip{display:none}
  .machine .keys{flex-wrap:wrap;padding:8px 14px 12px}
  .machine .keys .btn{flex:1 1 calc(50% - 3px);padding-inline:6px;font-size:1.04rem}
  .machine .keys .red{order:1;flex-basis:100%;min-height:58px;font-size:1.4rem}
  .machine :is(.also,.honesty){grid-column:1;padding:calc(var(--ledge) + 10px) 0 12px}
  .machine .honesty{font-size:.9rem;line-height:1.4}
  .machine .honesty .eyebrow{font-size:1.06rem}
  .machine .honesty p{margin-top:2px}
  .machine .also,.machine.empty .also{order:0;grid-row:10;margin:0;padding:2px 0 24px}
  .machine .also b{font-size:1.1rem}
  .machine::before{grid-row:9/11}
  .machine .tabs{gap:0 20px}
  .machine .tabs button{font-size:1.12rem}
  .machine:has(>.caveat) .box{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;--tall:86px;--key:52px;padding:12px 14px 0;border-radius:16px 16px 12px 12px}
  .machine:has(>.caveat) .led{min-width:0;padding:4px 6px 0;gap:4px}
  .machine:has(>.caveat) .led vd-digits{height:32px}
  .machine:has(>.caveat) .also{grid-area:2/1/3/-1;padding:0 2px}
  .machine:has(>.caveat) .keys{grid-area:3/1/4/-1;margin:2px -14px 0}
  .machine:has(>.caveat) .keys .btn{flex-basis:calc(50% - 3px)}
  .machine[data-is=running]:has(>.caveat) .keys{margin-top:-4px}
  .machine[data-is=running]:has(>.caveat) .keys .red{min-height:var(--key)}
}
@media (prefers-reduced-motion:reduce){.machine .sheet,.machine .flip i::before,.machine .keys .btn{animation:none!important;transition:none}}
`

/* 8.7p or £1.20, as the number on the display and what it is counted in. */
const sum = (text) => {
    const [, pound, number] = /(£?)([\d.]+)/.exec(text || '') || []
    return number ? { number, unit: pound ? 'pounds' : 'pence' } : null
}
const shows = (t, state) => {
    if (t._demo && state !== 'ready' && state !== 'key') return { number: '0', unit: 'pence, as it <br>is the sample', said: 'The sample costs nothing.' }
    if (state === 'results') {
        const spent = t._shown.costText, s = sum(spent)
        return s ? { ...s, unit: `${s.unit}, paid <br>to OpenRouter`, said: '' } : {}
    }
    const s = sum(t._plain)
    return s ? { ...s, unit: `${s.unit} <br>at most`, said: `The most this run can cost is ${t._plain}.` } : {}
}

const over = (steps) => steps.filter(s => ['done', 'skipped', 'degraded'].includes(s.status)).length
const named = (t) => t._demo ? 'Thursday call' : t._file ? t._file.name.replace(/\.[^.]{1,5}$/, '') : 'Denise, the café'
const sized = (n) => !n ? '' : n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))}\u00a0KB` : `${(n / 1024 / 1024).toFixed(1)}\u00a0MB`
const facts = (t, h) => [t._demo ? '' : sized(t._file?.bytes), t.seconds ? h.clock(t.seconds) : ''].filter(Boolean).join(', ')

/* The button that starts it has one name here, wherever the tool speaks of running. */
const inOurWords = (text) => String(text ?? '').replace('Run it again to', 'Press Write it down again to').replace('Run it again', 'Write it down again').replace('to run this', 'to write this down')
    .replace('and run again', 'and try again').replace('then run it again', 'then press Write it down again').replace(/(you can) run it again/i, '$1 have it written down again')
    .replace('run them one at a time', 'add them one at a time')

const key = (act, label, more = '') => `<button type="button" class="btn${more}" data-act="${act}">${label}</button>`
const strip = (...keys) => `<div class="keys">${keys.filter(Boolean).join('')}</div>`
const also = (first, rest = '') => `<p class="also"><b>${first}</b> ${rest}</p>`
const flip = (option, label, more) => `<label class="flip"><span>${label}<span class="sr" data-el="more-${option}">${more}</span></span>
      <input type="checkbox" role="switch" data-opt="${option}"><i aria-hidden="true"><b>Off</b><b>On</b></i></label>`

const STILL = 'Your recording is still in the machine.'

export default {
    name: 'machine',
    css: CSS,
    words: inOurWords,
    order: [['sheet', 'problem', 'main', 'arts'], ['box', 'face', 'after']],
    parts: {
        face: `<div class="face" part="face">
      <span class="grille" aria-hidden="true"></span>
      <div class="bay"><vd-tape data-el="tape" aria-hidden="true"></vd-tape></div>
      <div class="set"><p class="led"><vd-digits data-el="digits"></vd-digits><span data-el="unit" aria-hidden="true"></span><span class="sr" data-el="most"></span></p>
      ${flip('translate', 'Translate into English', ' if it isn’t already')}
      ${flip('infographic', 'Draw an infographic', '')}</div>
    </div>`,
    },

    empty: () => '',
    ready: (t, h) => `<div class="slip"><h3>${h.esc(t._file?.name || '')}</h3><p class="meta">${facts(t, h)}</p>
<ul><li>Nothing has been sent yet.</li><li>You pay OpenRouter directly. We add nothing.</li>${t._keySaved
        ? '<li>Your key is saved in this browser. <button type="button" class="link" data-act="key-change">Change or clear it</button></li>' : ''}</ul></div>`,

    key(t, h) {
        const { kind = 'first', note = '' } = t._key || {}, [title, body] = h.keyWords[kind] || h.keyWords.first
        const no = kind === 'refused' || kind === 'blocked'
        return `<div class="key${no ? ' no' : ''}"><div${no ? ' role="alert"' : ''}><h3>${inOurWords(title)}</h3><p>${inOurWords(body)}</p></div>
<div><label class="kl" for="k">Your OpenRouter key</label>
  <div class="keyrow">
    <input id="k" type="password" placeholder="sk-or-v1-…" autocomplete="off" autocapitalize="none" spellcheck="false"
      aria-describedby="k-note"${note || no ? ' aria-invalid="true"' : ''} data-el="key">
    ${key('key-show', 'Show').replace('data-act', 'aria-pressed="false" data-act')}${key('key-clear', 'Clear')}
  </div>
  <p class="bad" id="k-note" role="alert">${h.esc(note)}</p>
  <p class="small">${kind === 'change' && !t._keySaved ? 'No key is saved in this browser now.' : 'The key stays in this browser.'}
    <a href="/openrouter-key/" target="_blank" rel="noopener">Get a key, in a new tab</a></p></div></div>`
    },

    running: (t) => t._stepListHtml(),

    results(t, h) {
        const more = facts(t, h)
        return `<p class="of">${h.esc(t._demo ? named(t) : t._file?.name || '')}${more ? `, ${more}` : ''}</p>${t._stepRecordHtml()}`
    },

    error(t, h) {
        const e = t._error || {}
        return `<div class="err${e.calm ? ' calm' : ''}" role="alert"><h3>${h.esc(e.title || 'The run stopped part way')}</h3><p>${h.esc(inOurWords(e.body))}</p>
${e.detail ? `<p class="detail">${h.esc(e.detail)}</p>` : ''}</div>${t._stepRecordHtml()}`
    },

    /* Everything there is to press, and the line on the shelf under it. */
    after(t, h, tabs, tab) {
        const state = t.state, r = t._shown
        if (state === 'empty') return strip(key('pick', 'Add a recording'), key('demo', 'Play the sample'),
            key('pick', 'Write it down<span class="sr">, once you have chosen a recording</span>', ' red desk')) +
            also('Nothing is sent until you press Write it down.', `<span class="desk">You can drop a file on the machine as well. </span>The sample needs
                no key. Nothing to hand? <button type="button" class="link" data-act="sample">Load a short test recording</button>`)
        if (state === 'ready') return strip(key('pick', 'Choose another'), key('reset', 'Take it out'), key('run', 'Write it down', ' red')) +
            also('Nothing is sent until you press Write it down.')
        if (state === 'key') {
            const change = t._key?.kind === 'change'
            return strip(t._file && key('back', 'Back to your recording'), !change && key('demo', 'Play the sample instead'),
                `<button type="button" class="btn red" data-act="save" data-el="save"${t._checking ? ' aria-disabled="true"' : ''}>${
                    t._checking ? 'Checking the key' : change ? 'Save key' : 'Save key and write it down'}</button>`) + (t._file ? also(STILL) : '')
        }
        if (state === 'running') return strip(key('stop', 'Stop'), '<span class="btn red down" aria-hidden="true">Writing it down</span>') +
            also('Keep this page open until it finishes.')

        /* Keep it, take it further, or go again. The sample is read here and not kept: a
           saved file would lose its stamp. */
        const done = state === 'results', kept = t._demo ? [] : tabs.filter(([id]) => id !== 'infographic' || t._pic === 'ready').map(([id]) => id)
        const here = kept.includes(tab), bench = done && r.transcript
        /* A drawing is sent as well, so it is asked for with the red button. */
        const undrawn = ['failed', 'stopped'].includes(t._pic), draws = r.transcript && !t._demo && (done ? undrawn || !t._pic : undrawn && tab === 'infographic')
        const again = done && t._problem?.action
        const actions = done ? [] : (t._error?.actions || []).map(a => a.href
            ? `<a class="btn" href="${h.esc(a.href)}" target="_blank" rel="noopener">${h.esc(a.label)}</a>`
            : key(h.esc(a.event), h.esc(inOurWords(a.label)), a.event === 'retry' ? ' red' : ''))
        return strip(here && tab !== 'infographic' && key('copy', `Copy ${tab}`), here && key('save-one', `Save ${tab}`), kept.length > 1 && key('save-all', 'Save all files'),
            bench && key('workbench', `Open this ${t._demo ? 'sample' : 'result'} in the workbench`),
            bench && t._demo && key(t._file ? 'back' : 'pick', t._file ? 'Back to your recording' : 'Add your own recording'),
            ...actions.filter(a => !a.includes(' red')),
            draws && key('draw', `Draw an infographic${t._more ? `, up to ${h.esc(t._more)} more` : ''}`, ' red more'),
            ...actions.filter(a => a.includes(' red')), again && key(h.esc(again.event), h.esc(inOurWords(again.label)), ' red')) + (bench
            ? also(t._demo ? 'That was the sample.' : r.costText ? `This run cost ${h.esc(r.costText)}, paid to OpenRouter.` : 'It’s written down.', `${
                kept.length ? 'This page keeps no copy, so save what you need before you close it. ' : ''}In the workbench you can ask questions about it, redraw the infographic or change the instructions.`)
            : t._file ? also(STILL, kept.length ? 'This page keeps no copy, so save what you need before you close it.' : '') : '')
    },

    drawn(t, h, { state }) {
        const sr = t.shadowRoot, panel = sr.querySelector('.panel'), el = (name) => sr.querySelector(`[data-el="${name}"]`)
        const paper = state === 'ready' || panel.dataset.is === 'down' || (state === 'empty' && t._problem) ? 'slip' : state === 'empty' ? '' : 'sheet'
        panel.dataset.paper = paper
        if (paper) t.setAttribute('paper', paper); else t.removeAttribute('paper')

        /* A cassette that is not the one that was there before is put in by hand. */
        const tape = el('tape'), label = named(t), steps = t._steps || []
        if (tape.textContent !== label) {
            if (tape.textContent && !matchMedia('(prefers-reduced-motion: reduce)').matches)
                tape.animate([{ transform: 'translateY(-110%)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.06)' })
            tape.textContent = label
        }
        tape.toggleAttribute('playing', state === 'running')
        tape.setAttribute('wound', steps.length ? (over(steps) / steps.length).toFixed(2) : '0.06')

        const { number = '', unit = '', said = '' } = shows(t, state)
        if (el('digits').getAttribute('value') !== number) el('digits').setAttribute('value', number)
        for (const [name, text] of [['unit', unit], ['most', said], ['more-infographic', t._more ? `, up to ${t._more} more` : '']])
            if (el(name)._was !== text) { el(name)._was = text; el(name).innerHTML = text }
        for (const box of sr.querySelectorAll('[data-opt]')) { box.checked = t._opts[box.dataset.opt]; box.disabled = state === 'running' }
    },
}
