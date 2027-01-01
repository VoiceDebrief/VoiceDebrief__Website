/* vd-mouth v0.1.0 — a mouth that talks, shuts and smiles (issue 052).

   The one drawing of the design called All talk. The page uses it for somebody's voice
   note, and the tool for how far a run has got:

     <vd-mouth></vd-mouth>                     wide open
     <vd-mouth shape="shut"></vd-mouth>        shut, and so is shape="smile" a smile
     <vd-mouth gap="0.4"></vd-mouth>           somewhere between shut (0) and open (1)
     <vd-mouth talking></vd-mouth>             the jaw moves by itself

   It fills the box it is given, and whatever is written inside it lies on top, so a
   page can put words in a mouth. It is a drawing and no more: it has no role and no
   name, and what it stands for has to be said in words beside it.

   A mouth is a list of numbers, each a share of its width or of its height. That is
   why it can go from one shape to another, and why it is as sharp at 140 pixels as it
   is at 1,200. When it is open there are teeth under the top lip and a tongue. When
   it smiles the whole gap is teeth, and `teeth` says where they divide.

   Movement: `talking` stops while the page is hidden or the mouth is out of sight,
   and never starts for somebody who has asked for less of it. `go` and a change of
   `gap` arrive at once for them.

   Colours come from --vd-*, with a literal fallback so that it still draws in a
   harness that loads no sheet. No imports and no fetches.

   Drive it:   el.go('open' | 'shut' | 'smile', ms) → a promise, when it is there
               el.jaw(0…1)        how far the jaw has come up, for a mouth that is open
               el.teeth = {across: [0, .5, 1], down: [.2, .9]}
               el.at              the numbers it is drawn from now
   Listen:     vd:drawn {at, shape, width, height, inside}    after every drawing;
               `inside` is the outline of the gap, as a path */

const SHAPES = {
    open:  { y0: .52, side: .16, yT: .02,  yD: .075, sideB: .80, yB: .985, x0: .012, in0: .055, iy0: .52, it: .24, iT: .165, ib: .76, iB: .845 },
    shut:  { y0: .52, side: .40, yT: .27,  yD: .335, sideB: .70, yB: .80,  x0: .05,  in0: .075, iy0: .52, it: .52, iT: .555, ib: .53, iB: .565 },
    smile: { y0: .27, side: .20, yT: .115, yD: .165, sideB: .84, yB: .985, x0: 0,    in0: .045, iy0: .29, it: .30, iT: .285, ib: .80, iB: .865 },
}
const SMILE = { across: [0, .2, .35, .5, .65, .8, 1], down: [.2, .9] }

const mix = (a, b, k) => a + (b - a) * k
const ease = (k) => k * k * (3 - 2 * k)
const blend = (a, b, k) => Object.fromEntries(Object.keys(a).map(n => [n, mix(a[n], b[n], k)]))
const calm = matchMedia('(prefers-reduced-motion: reduce)')

/* The two edges of the gap, each as two curves from corner to corner. */
const top = (s) => [[[s.in0, s.iy0], [s.in0 + .09, s.it], [.30, s.iT], [.5, s.iT]],
    [[.5, s.iT], [.70, s.iT], [1 - s.in0 - .09, s.it], [1 - s.in0, s.iy0]]]
const low = (s) => [[[s.in0, s.iy0], [s.in0 + .07, s.ib], [.28, s.iB], [.5, s.iB]],
    [[.5, s.iB], [.72, s.iB], [1 - s.in0 - .07, s.ib], [1 - s.in0, s.iy0]]]

const point = (c, k) => [0, 1].map((i) => {
    const m = 1 - k
    return m * m * m * c[0][i] + 3 * m * m * k * c[1][i] + 3 * m * k * k * c[2][i] + k * k * k * c[3][i]
})
const along = (...curves) => curves.flatMap(c => Array.from({ length: 25 }, (_, i) => point(c, i / 24)))
const heightAt = (line, x) => {
    for (let i = 1; i < line.length; i++) if (line[i][0] >= x) {
        const [a, b] = [line[i - 1], line[i]]
        return mix(a[1], b[1], (x - a[0]) / Math.max(1e-6, b[0] - a[0]))
    }
    return line.at(-1)[1]
}

/* For a page that fits words into the gap: its two edges, as 50 points each. */
export const edges = (s = SHAPES.open) => ({ top: along(...top(s)), low: along(...low(s)) })

const CSS = `
:host{display:block;position:relative}
:host([hidden]){display:none}
svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;display:block}
.lips{fill:var(--vd-x1,#E3122F)}
.gap{fill:var(--vd-k,#5B0B1F)}
.teeth{fill:var(--vd-c,#FFFFFF)}
.tongue{fill:var(--vd-x2,#FFA3B8)}
.fold{fill:none;stroke:color-mix(in srgb,var(--vd-x2,#FFA3B8),var(--vd-x1,#E3122F) 34%);stroke-linecap:round}
.shine{fill:none;stroke:color-mix(in srgb,var(--vd-x1,#E3122F),var(--vd-c,#FFFFFF) 48%);stroke-linecap:round;stroke-linejoin:round}
`

let count = 0

class VdMouth extends HTMLElement {
    static observedAttributes = ['shape', 'gap', 'talking']

    constructor() {
        super()
        const id = `gap-${count++}`
        this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style>
<svg aria-hidden="true"><path class="lips"/><path class="gap"/>
<clipPath id="${id}"><path/></clipPath><g clip-path="url(#${id})"></g><path class="shine"/></svg><slot></slot>`
        const q = (s) => this.shadowRoot.querySelector(s)
        this._el = { svg: q('svg'), lips: q('.lips'), gap: q('.gap'), clip: q('clipPath path'), inside: q('g'), shine: q('.shine') }
        this._shape = 'open'
        this._at = SHAPES.open
        this._turn = 0
    }

    connectedCallback() {
        this._rest()
        this._at = this._home
        this._size = new ResizeObserver(() => this._draw())
        this._size.observe(this)
        this._seen = true
        this._sight = new IntersectionObserver(([e]) => { this._seen = e.isIntersecting; this._chat() })
        this._sight.observe(this)
        this._draw()
        this._chat()
    }
    disconnectedCallback() {
        this._size?.disconnect()
        this._sight?.disconnect()
        this._turn++
        cancelAnimationFrame(this._loop)
        this._loop = 0
    }
    attributeChangedCallback(name) {
        if (!this.isConnected || !this._size) return
        if (name === 'talking') return this._chat()
        this._rest()
        if (!this._loop) this._to(this._home, 320)      // while it talks, the talking takes it there
    }

    /* Where it is when nothing is moving it: what its attributes say. */
    _rest() {
        const gap = this.getAttribute('gap')
        this._shape = gap === null ? this.getAttribute('shape') || 'open' : 'open'
        this._home = gap === null ? SHAPES[this._shape] || SHAPES.open : blend(SHAPES.shut, SHAPES.open, Math.min(1, Math.max(0, +gap || 0)))
    }

    get at() { return this._at }
    get teeth() { return this._teeth || SMILE }
    set teeth(t) { this._teeth = t; this._draw() }

    go(shape, ms = 300) {
        if (shape !== 'shut') this._shape = shape
        this._home = SHAPES[shape]
        return this._to(this._home, ms)
    }
    jaw(k) { this._turn++; this._at = this._up(k); this._draw() }

    /* The bottom lip comes up, and the top one comes down a little to meet it. */
    _up(k, o = this._home) {
        const wide = (o.iB - o.iT) / (SHAPES.open.iB - SHAPES.open.iT), j = k * wide
        return { ...o, iB: o.iB - .035 * j, ib: o.ib - .03 * j, yB: o.yB - .045 * j, sideB: o.sideB - .03 * j, yT: o.yT + .012 * j, yD: o.yD + .012 * j }
    }

    _to(end, ms) {
        const from = this._at, mine = ++this._turn
        return new Promise((done) => {
            if (calm.matches || !ms) { this._at = end; this._draw(); return done() }
            const began = performance.now()
            const step = (now) => {
                if (mine !== this._turn) return done()
                const k = Math.min(1, Math.max(0, (now - began) / ms))
                this._at = blend(from, end, ease(k))
                this._draw()
                k < 1 ? requestAnimationFrame(step) : done()
            }
            requestAnimationFrame(step)
        })
    }

    /* Talking to nobody in particular: the jaw goes from one place to the next. */
    _chat() {
        const was = this._loop
        cancelAnimationFrame(was)
        this._loop = 0
        if (!this.hasAttribute('talking') || !this._seen || calm.matches) { if (was) this._to(this._home, 180); return }
        this._turn++
        let a = 0, b = .8, began = performance.now(), ms = 160, rest = this._at
        const step = (now) => {
            const k = Math.min(1, Math.max(0, (now - began) / ms))
            rest = blend(rest, this._home, .08)
            this._at = this._up(mix(a, b, ease(k)), rest)
            this._draw()
            if (k === 1) { a = b; b = b > .5 ? Math.random() * .35 : .55 + Math.random() * .9; began = now; ms = 110 + Math.random() * 170 }
            this._loop = requestAnimationFrame(step)
        }
        this._loop = requestAnimationFrame(step)
    }

    _draw() {
        const W = this.clientWidth, H = this.clientHeight, s = this._at, el = this._el
        if (!W || !H) return
        const p = (x, y) => `${(x * W).toFixed(1)} ${(y * H).toFixed(1)}`
        const c = ([, a, b, e]) => `C${p(...a)} ${p(...b)} ${p(...e)}`, back = ([a, b, d]) => `C${p(...d)} ${p(...b)} ${p(...a)}`
        const [u, v] = top(s), [l, r] = low(s), q = 1 - s.x0
        const inside = `M${p(s.in0, s.iy0)}${c(u)}${c(v)}${back(r)}${back(l)}Z`
        el.svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
        el.lips.setAttribute('d', `M${p(s.x0, s.y0)}C${p(s.x0 + .09, s.side)} ${p(.24, s.yT)} ${p(.36, s.yT)}C${p(.43, s.yT)} ${p(.455, s.yD)} ${p(.5, s.yD)}` +
            `C${p(.545, s.yD)} ${p(.57, s.yT)} ${p(.64, s.yT)}C${p(.76, s.yT)} ${p(q - .09, s.side)} ${p(q, s.y0)}` +
            `C${p(q - .07, s.sideB)} ${p(.73, s.yB)} ${p(.5, s.yB)}C${p(.27, s.yB)} ${p(s.x0 + .07, s.sideB)} ${p(s.x0, s.y0)}Z`)
        el.gap.setAttribute('d', inside)
        el.clip.setAttribute('d', inside)
        el.inside.innerHTML = s.iB - s.iT < .07 ? '' : this._shape === 'smile' ? this._smile(W, H) : this._open(W, H, s)

        // The light on the bottom lip.
        const rim = along([[s.x0, s.y0], [s.x0 + .07, s.sideB], [.27, s.yB], [.5, s.yB]]), edge = along(...low(s))
        el.shine.setAttribute('d', 'M' + [.2, .225, .25, .275, .3].map(x => p(x, mix(heightAt(edge, x), heightAt(rim, x), .42))).join('L'))
        el.shine.setAttribute('stroke-width', Math.max(2.5, (s.yB - s.iB) * H * .16).toFixed(1))
        this.dispatchEvent(new CustomEvent('vd:drawn', { detail: { at: s, shape: this._shape, width: W, height: H, inside } }))
    }

    _open(W, H, s) {
        const n = Math.max(5, Math.round(W / 112)), from = .09, wide = (1 - 2 * from) / n, line = along(...top(s))
        let out = ''
        for (let i = 0; i < n; i++) {
            const x = from + i * wide, y = heightAt(line, x + wide / 2) * H
            const half = H * .1 * (1 - .55 * Math.abs(2 * (x + wide / 2) - 1) ** 1.6)      // smaller towards the back
            out += `<rect class="teeth" x="${(x * W + 2).toFixed(1)}" y="${(y - half).toFixed(1)}" width="${(wide * W - 4).toFixed(1)}" height="${(half * 2).toFixed(1)}" rx="${(wide * W * .22).toFixed(1)}"/>`
        }
        return `${out}<ellipse class="tongue" cx="${W / 2}" cy="${(s.iB + .06) * H}" rx="${W * .27}" ry="${H * .17}"/>
<path class="fold" d="M${W / 2} ${(s.iB - .07) * H}V${(s.iB + .02) * H}" stroke-width="${Math.max(2, H * .008)}"/>`
    }

    _smile(W, H) {
        const { across, down } = this.teeth
        let out = ''
        for (let r = 1; r < down.length; r++) for (let i = 1; i < across.length; i++)
            out += `<rect class="teeth" x="${across[i - 1] * W + 2.5}" y="${down[r - 1] * H + 2.5}" width="${(across[i] - across[i - 1]) * W - 5}" height="${(down[r] - down[r - 1]) * H - 5}" rx="${Math.min(18, W * .02)}"/>`
        return out
    }
}

if (!customElements.get('vd-mouth')) customElements.define('vd-mouth', VdMouth)
