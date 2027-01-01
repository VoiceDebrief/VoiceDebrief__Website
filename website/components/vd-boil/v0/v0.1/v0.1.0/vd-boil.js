/* vd-boil v0.1.0 — a voice note that boils down to its point (issue 052).

   The first screen of the design called Boil it down. The page writes the note as
   ordinary paragraphs, one for each subject, and marks the words worth keeping:

     <vd-boil>
       <div slot="head"> a heading, and a line about it </div>
       <p>So, <span data-keep="1">the dinner.</span> Okay, so I talked to Sam, …
          <span data-keep="3">Saturday, not Friday.</span> …</p>
       <p data-spare="1"> … </p>
       <p slot="note"> whose note it is, and that it is not a real one </p>
     </vd-boil>

   3 is the point, 2 is what goes with it, 1 is the story, and a word nobody marked
   is waffle. At one end of the slider every word is there at the same size. On the
   way to the other end the waffle shrinks and goes, then the story, then the
   details, and what is left grows into the room they took.

   Three rules, and a test for each in website/tests/browser/tests.mjs:

   1. NOTHING IS REWRITTEN. What is left, at any point of the slider, is the note's
      own words in the note's own order. Two things are allowed: the first letter
      still standing in a paragraph becomes a capital, and a comma goes when what
      it led to has gone.
   2. EVERY WORD CAN BE READ. When the box is too small for the whole note at 15px,
      as on a phone, whole subjects are left out, in the order the page gives them
      in data-spare. The count under the slider counts the words that are there.
   3. IT MOVES BY ITSELF ONCE, when the page opens, because that is what the product
      does. Somebody who has asked for less motion starts at the point, and anybody
      who touches the slider first is left alone.

   It paints its own ground: the page colour, then --vd-x3, then --vd-x1, stronger as
   the words get fewer. A page that has the pot beside something taller can let that
   ground run on under it with --spill. Colours come from --vd-*, with a literal
   fallback so that it still draws in a harness that loads no sheet. No imports and
   no fetches.

   Drive it:   el.to(0…1, ms)   el.strength   el.words
   Without its script the page shows the note as it was written. */

const KEEP = { waffle: 0, story: 1, detail: 2, point: 3 }

/* Where each kind starts to shrink, and where it has gone. The stop in the middle
   sits where the story has left and the details have not started to. */
const GOES = [[.03, .42], [.3, .65], [.69, .97]]
const STOPS = [[0, 'Every word'], [.67, 'The debrief'], [1, 'The point']]
const READABLE = 15

const within = (k) => Math.min(1, Math.max(0, k))
const ease = (k) => k * k * (3 - 2 * k)
const mix = (a, b, k) => a + (b - a) * k
/* How much of its size a word keeps, 1 to 0. */
const share = (level, t) => level === KEEP.point ? 1 : 1 - ease(within((t - GOES[level][0]) / (GOES[level][1] - GOES[level][0])))

const CSS = `
:host{display:flex;flex-direction:column;min-width:0;color:var(--vd-i,#1A0006);--t:0;
  --ground:color-mix(in srgb,var(--vd-x1,#FF4A63) calc(clamp(0,var(--t)*2 - 1,1)*100%),
    color-mix(in srgb,var(--vd-x3,#FFC4CB) calc(clamp(0,var(--t)*2,1)*100%),var(--vd-p,#FFFFFF)));
  background:var(--ground);box-shadow:0 var(--spill,0) 0 0 var(--ground);
  font-family:var(--vd-font,system-ui,sans-serif)}
:host([hidden]){display:none}
*{box-sizing:border-box}
.box{position:relative;flex:1 1 auto;min-height:var(--box,300px);margin:16px 0 10px;overflow:hidden}
.fit{--f:16px;position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;letter-spacing:-.012em}
.fit p{flex:none;margin:0;font-size:1px;overflow-wrap:normal}
.gone{display:none}
input{appearance:none;-webkit-appearance:none;display:block;width:100%;height:46px;margin:0;background:none;cursor:grab}
input:active{cursor:grabbing}
/* A shadow for an outline: the knob stops at the inside of a border, and left its end sticking out. */
input::-webkit-slider-runnable-track{height:14px;border-radius:9px;box-shadow:inset 0 0 0 2px var(--vd-i,#1A0006);
  background:linear-gradient(90deg,var(--vd-p,#FFFFFF),var(--vd-x3,#FFC4CB) 50%,var(--vd-x1,#FF4A63))}
input::-moz-range-track{height:10px;border-radius:9px;border:2px solid var(--vd-i,#1A0006);
  background:linear-gradient(90deg,var(--vd-p,#FFFFFF),var(--vd-x3,#FFC4CB) 50%,var(--vd-x1,#FF4A63))}
input::-webkit-slider-thumb{-webkit-appearance:none;width:42px;height:42px;margin-top:-14px;border-radius:50%;
  background:var(--vd-p,#FFFFFF);border:9px solid var(--vd-i,#1A0006)}
input::-moz-range-thumb{box-sizing:border-box;width:42px;height:42px;border-radius:50%;
  background:var(--vd-p,#FFFFFF);border:9px solid var(--vd-i,#1A0006)}
input:focus-visible{outline:0}
input:focus-visible::-webkit-slider-thumb{outline:3px solid var(--vd-i,#1A0006);outline-offset:3px}
input:focus-visible::-moz-range-thumb{outline:3px solid var(--vd-i,#1A0006);outline-offset:3px}
.stops{position:relative;display:flex;justify-content:space-between;margin-top:-4px}
.stops button{font:inherit;font-size:1.06rem;font-weight:500;color:inherit;min-height:44px;padding:4px 0;border:0;background:none;
  text-decoration:underline;text-underline-offset:.2em;cursor:pointer}
.stops button:nth-child(2){position:absolute;left:calc(21px + .67*(100% - 42px));transform:translateX(-50%)}
.stops button[aria-pressed=true]{font-weight:800;text-decoration:none}
.stops button:focus-visible{outline:3px solid currentColor;outline-offset:2px;border-radius:4px}
.under{margin:0;font-size:1rem;line-height:1.4}
.under ::slotted(*){display:inline;margin:0}
@media (max-width:620px){
  .box{margin:8px 0 4px}
  input{height:40px}
  .stops{margin-top:-6px}
  .stops button{font-size:1rem;min-height:40px}
  .stops button:nth-child(2){transform:translateX(-72%)}
  .under{font-size:.88rem}
  .how{display:none}
}
@media (max-width:350px){.stops button:nth-child(2){transform:translateX(-90%)}}
`

class VdBoil extends HTMLElement {
    connectedCallback() {
        if (!this._built) this._build()
        this._seen.observe(this._box)
        if (!this._opened) this._open()
    }
    disconnectedCallback() { this._seen.disconnect(); cancelAnimationFrame(this._ride); clearTimeout(this._wait) }

    /* How far it has been boiled down, 0 to 1, and the words that are left. */
    get strength() { return this._t }
    get words() { return this._subjects.filter(s => !s.p.hidden).map(s => s.bits.filter(b => !b.el.className).map(b => b.el.textContent).join('').trim()).filter(Boolean).join(' ') }

    /* To a place on the slider: at once, or over that many milliseconds. */
    to(t, ms = 0) {
        cancelAnimationFrame(this._ride); clearTimeout(this._wait)
        this._moved = true
        t = within(t)
        if (!ms || this._calm) return this._boil(t)
        const from = this._t, began = performance.now()
        const step = (now) => {
            const k = within((now - began) / ms)
            this._boil(mix(from, t, ease(k)))
            if (k < 1) this._ride = requestAnimationFrame(step)
        }
        this._ride = requestAnimationFrame(step)
    }

    _build() {
        this._built = true
        this._calm = matchMedia('(prefers-reduced-motion: reduce)').matches
        this._t = this._calm ? 1 : 0
        const sr = this.attachShadow({ mode: 'open' })
        sr.innerHTML = `<style>${CSS}</style><slot name="head"></slot>
<div class="box" role="group" aria-label="Example"><div class="fit"></div></div>
<input type="range" min="0" max="100" step="1" aria-label="How far to boil it down">
<div class="stops">${STOPS.map(([t, name]) => `<button type="button" data-to="${t}">${name}</button>`).join('')}</div>
<p class="under"><span class="left"></span> <slot name="note"></slot></p>`
        this._box = sr.querySelector('.box'); this._fit = sr.querySelector('.fit')
        this._slider = sr.querySelector('input'); this._left = sr.querySelector('.left')
        this._stops = [...sr.querySelectorAll('.stops button')]

        /* One element for each run of words that stays or goes together. A word each
           would be prettier to think about and four times the work on every step. */
        this._subjects = [...this.querySelectorAll(':scope > p:not([slot])')].map((from) => {
            const p = document.createElement('p'), bits = []
            const add = (text, level, words) => { const el = document.createElement('span'); el.textContent = text; p.append(el); bits.push({ el, text, level, words }) }
            const parts = [...from.childNodes].map(n => [n.dataset?.keep ? +n.dataset.keep : KEEP.waffle, n.textContent.replace(/\s+/g, ' ').trim()]).filter(x => x[1])
            parts.forEach(([level, text], i) => {
                const words = text.split(' ').length, end = level && /^(.*?)([.,!?]+)$/.exec(text)
                if (!end) return add(text + ' ', level, words)
                // A comma or a full stop stays only while something still follows it.
                const after = Math.max(KEEP.waffle, ...parts.slice(i + 1).map(x => x[0]))
                add(end[1], level, words); add(end[2] + ' ', Math.min(level, after), 0)
            })
            this._fit.append(p)
            return { p, bits, spare: +from.dataset.spare || 0, words: bits.reduce((n, b) => n + b.words, 0) }
        })
        this._seen = new ResizeObserver(() => this._measure())
        this._slider.addEventListener('input', () => this.to(this._slider.value / 100))
        this._stops.forEach(b => b.addEventListener('click', () => this.to(+b.dataset.to, 1400)))
    }

    async _open() {
        this._opened = true
        this._measure()
        // The letters are measured, so they are measured again in the typeface they are meant to be in.
        await Promise.all([400, 800].map(w => document.fonts?.load(`${w} 40px ${getComputedStyle(this).fontFamily}`))).catch(() => {})
        if (!this.isConnected) return
        this._measure()
        if (!this._calm && !this._moved) this._wait = setTimeout(() => this.to(1, 2800), 1100)
    }

    /* The box has a new size. Leave out subjects until every word can be read, then
       choose how wide the last few words are set: wide letters in a wide box, narrow
       and tall ones in a tall box. */
    _measure() {
        const { clientWidth: w, clientHeight: h } = this._box
        if (!w || !h) return
        const spare = this._subjects.filter(s => s.spare).sort((a, b) => a.spare - b.spare)
        this._subjects.forEach(s => { s.p.hidden = false; s.p.className = '' })
        this._size = 0
        for (const s of [null, ...spare]) {
            if (s) { s.p.hidden = true; s.p.className = 'gone' }
            this._dress(0)
            if (this._fill() >= READABLE) break
        }
        this._all = this._subjects.reduce((n, s) => n + (s.p.hidden ? 0 : s.words), 0)
        let best = 0
        for (const wide of [125, 112, 100, 90, 80]) {
            this._wide = wide; this._size = 0
            this._dress(1); this._fill()
            const full = this._tall() / h
            if (full > best + .02) { best = full; this._best = wide }
            if (full > .8) break
        }
        this._wide = this._best || 100; this._size = 0
        this._boil(this._t)
    }

    /* What each kind of word looks like at this strength. */
    _dress(t) {
        const big = ease(t), tight = mix(1.24, .94, big).toFixed(3)
        const look = [0, 1, 2, 3].map((level) => {
            const k = share(level, t), point = level === KEEP.point
            if (k < .14) return null
            return `font-size:calc(var(--f)*${(k * (point ? 1 : mix(1, .5, big))).toFixed(4)});line-height:${tight};` +
                `opacity:${point ? 1 : within((k - .14) / .3).toFixed(2)};` +
                `font-weight:${Math.round(point ? mix(400, 800, within(t * 1.8)) : mix(330, 400, k))};` +
                `font-stretch:${(point ? mix(90, this._wide || 100, big) : mix(78, 90, k)).toFixed(1)}%`
        })
        let left = 0
        for (const { p, bits } of this._subjects) {
            let first = null
            for (const b of bits) {
                const css = look[b.level]
                b.el.className = css ? '' : 'gone'
                b.el.style.cssText = css || ''
                if (css && !first) first = b
                if (!p.hidden && share(b.level, t) > .4) left += b.words
            }
            for (const b of bits) {
                const text = b === first ? b.text[0].toUpperCase() + b.text.slice(1) : b.text
                if (b.el.textContent !== text) b.el.textContent = text
            }
        }
        return left
    }

    /* How tall the words are together. Added up, because the box counts the overhang
       of its last line, which nobody sees, as an overflow. */
    _tall() { return this._subjects.reduce((n, s) => n + (s.p.hidden ? 0 : s.p.getBoundingClientRect().height), 0) }

    /* The largest letters that fit, found by trying, with a little room between two
       subjects. The last answer is a good guess at the next one, so a step of the
       slider takes a handful of tries. */
    _fill() {
        const { _box: box, _fit: fit } = this, gaps = this._subjects.filter(s => !s.p.hidden).length - 1
        const fits = (f) => {
            fit.style.setProperty('--f', f + 'px')
            return this._tall() + gaps * f * .16 <= box.clientHeight && fit.scrollWidth <= box.clientWidth
        }
        let low = this._size * .86, high = this._size * 1.16
        if (!low || !fits(low)) low = 6
        if (!high || fits(high)) { low = high || low; high = 420 }
        for (let i = 0; i < 12 && high - low > .4; i++) { const f = (low + high) / 2; fits(f) ? low = f : high = f }
        fits(low)
        return this._size = low
    }

    _boil(t) {
        this._t = t
        const left = this._dress(t)
        this._fill()
        this.style.setProperty('--t', t.toFixed(3))
        this._left.innerHTML = left === this._all
            ? `Every word, all ${left}. <span class="how">Drag to boil it down.</span>`
            : `${left} of ${this._all} words left. <span class="how">Drag to put the rest back.</span>`
        const at = STOPS.find(s => Math.abs(s[0] - t) < .03)
        this._slider.value = Math.round(t * 100)
        this._slider.setAttribute('aria-valuetext', `${at ? at[1] : 'Part of the way'}, ${left} of ${this._all} words`)
        this._stops.forEach((b, i) => b.setAttribute('aria-pressed', String(STOPS[i] === at)))
    }
}

customElements.define('vd-boil', VdBoil)
export { VdBoil, STOPS }
