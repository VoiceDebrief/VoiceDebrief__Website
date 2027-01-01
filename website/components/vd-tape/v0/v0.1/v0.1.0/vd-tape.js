/* vd-tape v0.1.0 — a cassette with something written on its label (issue 052).

   One of the two drawings of the design called The machine. In the tool it is the
   recording, and the tape on its reels is how far a run has got:

     <vd-tape>Thursday call.opus</vd-tape>     its label says what it holds
     <vd-tape wound="0.4">…</vd-tape>          how much has gone from the left reel
                                               to the right one, 0 to 1
     <vd-tape playing>…</vd-tape>              both reels turn. So they do wherever the
                                               page sets --reels to running

   The label is real text, in two lines at most, and it is the name of the thing. The
   drawing round it has no role of its own. Its shape is 300 by 190, and it is as wide
   as it is told to be.

   The reels stand still for somebody who has asked for less movement. The tape on
   them still moves over, because that is information.

   Colours come from --vd-*, with a literal fallback so that it still draws in a
   harness that loads no sheet. --stripe is the coloured part of the label, and --shell
   the plastic. No imports and no fetches. */

const FULL = 50, CORE = 20                         // the radius of a reel with all of the tape on it, and with none
const pack = (share) => Math.sqrt(CORE ** 2 + share * (FULL ** 2 - CORE ** 2)).toFixed(1)

const hub = (x) => `<g class="hub"><circle cx="${x}" cy="94" r="17" class="white"/>${[0, 60, 120, 180, 240, 300].map(a =>
    `<rect x="${x - 2.5}" y="78" width="5" height="8" class="dark" transform="rotate(${a} ${x} 94)"/>`).join('')}<circle cx="${x}" cy="94" r="6.5" class="dark"/></g>`

const CSS = `
:host{display:block;position:relative;aspect-ratio:300/190;container-type:inline-size;
  --dark:color-mix(in srgb,var(--vd-i,#000000),var(--vd-c,#FFFFFF) 9%)}
:host([hidden]){display:none}
svg{display:block;width:100%;height:100%}
.shell{fill:var(--shell,color-mix(in srgb,var(--vd-i,#000000),var(--vd-c,#FFFFFF) 24%))}
.foot{fill:color-mix(in srgb,var(--vd-i,#000000),var(--vd-c,#FFFFFF) 16%)}
.label{fill:var(--vd-c,#FFFFFF)}
.stripe{fill:var(--stripe,var(--vd-desk,#17B5A6))}
.white{fill:var(--vd-x1,#F4F0E4)}
.dark{fill:var(--dark)}
.tape{fill:color-mix(in srgb,color-mix(in srgb,var(--vd-x2,#FF3B1F) 57%,var(--vd-k2,#0A5F5A)),var(--vd-i,#000000) 30%);transition:r .5s linear}
.hub{transform-box:fill-box;transform-origin:center}
.hub{animation:turn 1.5s linear infinite;animation-play-state:var(--reels,paused)}
:host([playing]){--reels:running}
@keyframes turn{to{transform:rotate(-360deg)}}
.name{position:absolute;left:8.4%;right:8.4%;top:6.6%;height:25%;display:grid;align-content:center}
.name span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere;
  font:800 6.1cqi/1.06 var(--vd-font,"Golos Text",system-ui,sans-serif);letter-spacing:-.02em;color:var(--vd-i,#000000)}
@media (prefers-reduced-motion:reduce){.hub{animation:none}}
`

let count = 0

class VdTape extends HTMLElement {
    static observedAttributes = ['wound']

    constructor() {
        super()
        const id = `window-${count++}`
        this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style>
<svg viewBox="0 0 300 190" aria-hidden="true"><rect width="300" height="190" rx="11" class="shell"/>
<rect x="14" y="12" width="272" height="128" rx="7" class="label"/><path d="M14 60H286V133A7 7 0 0 1 279 140H21A7 7 0 0 1 14 133Z" class="stripe"/>
<rect x="62" y="68" width="176" height="52" rx="26" class="dark"/><clipPath id="${id}"><rect x="62" y="68" width="176" height="52" rx="26"/></clipPath>
<g clip-path="url(#${id})"><circle cx="92" cy="94" class="tape" data-reel="left"/><circle cx="208" cy="94" class="tape" data-reel="right"/></g>
${hub(92)}${hub(208)}<path d="M62 190l13-38h150l13 38z" class="foot"/><circle cx="104" cy="174" r="5" class="dark"/><circle cx="196" cy="174" r="5" class="dark"/></svg>
<div class="name"><span><slot></slot></span></div>`
        this._wind()
    }
    attributeChangedCallback() { this._wind() }

    _wind() {
        const gone = Math.min(1, Math.max(0, +this.getAttribute('wound') || 0))
        const reel = (side, share) => this.shadowRoot.querySelector(`[data-reel=${side}]`).setAttribute('r', pack(share))
        reel('left', 1 - gone)
        reel('right', gone)
    }
}

if (!customElements.get('vd-tape')) customElements.define('vd-tape', VdTape)
