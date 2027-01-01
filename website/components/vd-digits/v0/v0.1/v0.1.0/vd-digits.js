/* vd-digits v0.1.0 — a number in red segments, as on a clock radio (issue 052).

   One of the two drawings of the design called The machine, where it is the most a run
   can cost:

     <vd-digits value="8.7"></vd-digits>       three places, and the ones that are not
                                               needed are there, unlit
     <vd-digits value="8.7" places="4"></vd-digits>
     <vd-digits></vd-digits>                   all of them unlit: nothing is known

   It shows figures and points, and leaves out anything else it is given. It is a drawing
   and no more: it has no role and no name, so what the number is has to be said in
   words beside it. It is as tall as it is told to be, and its width follows.

   Colours come from --vd-*, with a literal fallback so that it still draws in a
   harness that loads no sheet. No imports and no fetches. */

const SEGMENTS = { a: '4,2 36,2 28,10 12,10', b: '38,4 30,12 30,29 38,34', c: '38,36 30,41 30,58 38,66', d: '12,60 28,60 36,68 4,68',
    e: '2,36 10,41 10,58 2,66', f: '2,4 10,12 10,29 2,34', g: '4,35 11,31 29,31 36,35 29,39 11,39' }
const LIT = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' }

const CSS = `
:host{display:inline-block;height:74px}
:host([hidden]){display:none}
svg{display:block;width:auto;height:100%}
.on{fill:var(--vd-x2,#FF3B1F)}
.off{fill:color-mix(in srgb,var(--vd-x2,#FF3B1F) 23%,var(--vd-i,#000000))}
`

class VdDigits extends HTMLElement {
    static observedAttributes = ['value', 'places']

    connectedCallback() {
        if (!this.shadowRoot) this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style><svg aria-hidden="true"></svg>`
        this._draw()
    }
    attributeChangedCallback() { if (this.shadowRoot) this._draw() }

    _draw() {
        const places = []
        for (const c of (this.getAttribute('value') || '').replace(/[^\d.]/g, '')) {
            if (c !== '.') places.push([c, false])
            else if (places.length) places.at(-1)[1] = true
        }
        while (places.length < (+this.getAttribute('places') || 3)) places.unshift(['', false])
        const svg = this.shadowRoot.querySelector('svg')
        svg.setAttribute('viewBox', `-3 0 ${places.length * 52 + 8} 70`)
        svg.innerHTML = `<g transform="skewX(-5) translate(5 0)">${places.map(([figure, point], i) => `<g transform="translate(${i * 52} 0)">${
            Object.entries(SEGMENTS).map(([name, at]) => `<polygon points="${at}" class="${LIT[figure]?.includes(name) ? 'on' : 'off'}"/>`).join('')
        }<circle cx="45" cy="65" r="4.2" class="${point ? 'on' : 'off'}"/></g>`).join('')}</g>`
    }
}

if (!customElements.get('vd-digits')) customElements.define('vd-digits', VdDigits)
