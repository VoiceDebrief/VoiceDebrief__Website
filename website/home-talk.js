/* home-talk.js — who talks on the main page in All talk (issue 052).

   The page brings this file only while that design is on, and a module runs once, so
   everything here starts and stops with the design.

   1. Mum. Her voice note fills her mouth a word at a time, in the shape of the gap
      between her teeth and her tongue, and her jaw moves with the words. She stops when
      the mouth is full. The button shuts it, and it opens again with what mattered
      printed on her teeth.
   2. The others say nothing until somebody points at them. Shut one, and its two lines
      of talk are replaced by what it was trying to say.
   3. Once there is a recording in the tool Mum is shut, because the tool has a mouth of
      its own and two going at once is one too many.

   Nothing here is needed to read the page or to use the tool. For somebody who has
   asked for less movement, every word that fits is there from the start. */

import { edges } from './components/vd-mouth/v0/v0.1/v0.1.0/vd-mouth.js'

const root = document.documentElement
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const wait = (ms) => new Promise(r => setTimeout(r, calm.matches ? 0 : ms))
const ease = (k) => k * k * (3 - 2 * k)

/* Where the four things go: two rows of teeth in a small mouth, one in a wide one. */
const small = (width) => width < 760
const GRIN = {
    small: { teeth: { across: [0, .5, 1], down: [.2, .565, .9] },
        spots: [[.085, .49, .30, .55], [.51, .915, .30, .55], [.17, .49, .575, .79], [.51, .83, .575, .79]] },
    wide: { teeth: { across: [0, .285, .5, .715, 1], down: [.2, .9] },
        spots: [[.1, .278, .30, .66], [.295, .492, .30, .66], [.508, .705, .30, .66], [.722, .9, .30, .66]] },
}

let stop = null                                    // while the design is on, what switches it off

function start() {
    const off = new AbortController(), on = (el, type, fn) => el.addEventListener(type, fn, { signal: off.signal })
    const quiet = mum(on, off.signal)

    /* ── the others ─────────────────────────────────────────────────────── */

    for (const li of document.querySelectorAll('.rest li')) {
        const button = li.querySelector('button'), mouth = li.querySelector('vd-mouth'), [talk, point] = li.querySelectorAll('div p')
        let shut = false, moving = false
        const chat = (yes) => mouth.toggleAttribute('talking', yes && !shut && !moving)
        for (const type of ['pointerenter', 'focus']) on(button, type, () => chat(true))
        for (const type of ['pointerleave', 'blur']) on(button, type, () => chat(false))
        on(button, 'click', async () => {
            if (moving) return
            moving = true
            shut = !shut
            chat(false)
            button.setAttribute('aria-pressed', String(shut))
            await mouth.go('shut', 170)
            await wait(260)
            await mouth.go(shut ? 'smile' : 'open', 280)
            talk.hidden = shut
            point.hidden = !shut
            moving = false
        })
    }

    /* ── when the tool has something to say ─────────────────────────────── */

    const tool = document.querySelector('vd-workflow')
    const using = new MutationObserver(() => { if (tool.hasAttribute('in-use')) quiet() })
    using.observe(tool, { attributes: true, attributeFilter: ['in-use'] })

    stop = () => { off.abort(); using.disconnect(); stop = null }
}

/* Mum. What comes back is how to shut her. */
function mum(on, signal) {
    const box = document.querySelector('.mum'), mouth = box.querySelector('vd-mouth')
    const says = box.querySelector('.mum-says'), four = box.querySelector('.mum-four')
    const button = box.querySelector('.mum-shut'), [shutIt, letHer] = button.children, [before, after] = box.querySelector('.mum-who').children

    /* Two floats with a slanted edge give the talk its shape: the words run between them. */
    const sides = ['left', 'right'].map(side => Object.assign(document.createElement('i'), { className: side }))
    const words = says.textContent.trim().split(/\s+/).map(w => Object.assign(document.createElement('span'), { textContent: w }))
    /* A word at a time is for the eye. VoiceOver on a phone would stop at every one of
       them, so whoever listens to the page is given her talk in one piece. */
    const aloud = Object.assign(document.createElement('p'), { className: 'vd-sr', textContent: says.textContent.trim() })
    says.before(aloud)
    says.setAttribute('aria-hidden', 'true')
    says.replaceChildren(...sides, ...words.flatMap(w => [w, ' ']))

    let fitted = '', last = 0
    function fit(W, H, open) {
        const { top, low } = edges(), gap = W * .022, under = .13
        const edge = (y) => Math.max(top.find(([, b], i) => i < 25 && b + under <= y)?.[0] ?? .5, low.find(([, b], i) => i < 25 && b >= y)?.[0] ?? .5)
        // The first line needs room for a few words, and the last one ends where the tongue begins.
        let first = .165 + under
        while (first < .6 && edge(first) > (small(W) ? .29 : .34)) first += .004
        const from = first * H, to = .735 * H, half = W / 2
        last = to
        const rows = Array.from({ length: 25 }, (_, i) => from + (to - from) * i / 24)
        const px = (x, y) => `${x.toFixed(1)}px ${y.toFixed(1)}px`
        const at = (y) => edge(y / H) * W + gap
        sides[0].style.shapeOutside = `polygon(0 0,${px(half, 0)},${px(half, from)},${rows.map(y => px(at(y), y))},${px(half, to)},${px(half, H)},${px(0, H)})`
        sides[1].style.shapeOutside = `polygon(${px(half, 0)},0 0,${px(0, from)},${rows.map(y => px(half - at(y), y))},${px(0, to)},${px(0, H)},${px(half, H)})`
        const grin = GRIN[small(W) ? 'small' : 'wide']
        grin.spots.forEach(([a, b, c, d], i) => Object.assign(four.children[i].style,
            { left: `${a * W}px`, width: `${(b - a) * W}px`, top: `${c * H}px`, height: `${(d - c) * H}px` }))
        mouth.teeth = grin.teeth
        if (open && !going) fill(1)
    }
    on(mouth, 'vd:drawn', ({ detail: { at, shape, width, height, inside } }) => {
        says.style.clipPath = `path('${inside}')`
        says.style.opacity = shape === 'open' && !shut ? 1 : 0
        button.style.top = `${(at.iB + at.yB) / 2 * height}px`
        if (fitted === (fitted = `${width}x${height}`)) return
        fit(width, height, !shut)
    })

    /* How much of what fits has been said, 0 to 1. */
    const fits = () => words.filter(w => w.offsetTop + w.offsetHeight <= last + 3)
    const fill = (share) => { const room = new Set(fits().slice(0, Math.ceil(fits().length * share))); words.forEach(w => w.classList.toggle('on', room.has(w))) }

    let going = 0, shut = false, moving = false
    const seen = () => !document.hidden && mouth.getBoundingClientRect().bottom > 0
    async function speak() {
        const mine = ++going, room = fits(), from = Math.ceil(room.length * .55), still = () => mine === going && !signal.aborted
        fill(calm.matches ? 1 : .55)
        await wait(900)
        let jaw = 0
        for (const w of room.slice(from)) {
            while (still() && !seen() && !calm.matches) await wait(400)
            if (!still()) return
            w.classList.add('on')
            const was = jaw, next = /[.,!?…]$/.test(w.textContent) ? 0 : .35 + Math.random() * .65
            const began = performance.now(), ms = calm.matches ? 0 : 90 + w.textContent.length * 17
            jaw = next
            if (ms) await new Promise((done) => {
                requestAnimationFrame(function step(now) {
                    if (!still()) return done()
                    const k = Math.min(1, Math.max(0, (now - began) / ms))
                    mouth.jaw(was + (next - was) * ease(k))
                    k < 1 ? requestAnimationFrame(step) : done()
                })
            })
        }
        if (still()) { going = 0; mouth.go('open', 200) }
    }

    async function turn() {
        if (moving) return
        moving = true
        going = 0
        shut = !shut
        four.hidden = true
        await mouth.go('shut', shut ? 190 : 240)
        shutIt.hidden = before.hidden = aloud.hidden = shut
        letHer.hidden = after.hidden = !shut
        await wait(shut ? 420 : 120)
        await mouth.go(shut ? 'smile' : 'open', 340)
        four.hidden = !shut
        moving = false
        if (!shut) speak()
    }
    on(button, 'click', () => { before.parentElement.setAttribute('aria-live', 'polite'); turn() })

    document.fonts.ready.then(() => {
        if (signal.aborted || shut) return
        fitted = ''
        mouth.jaw(0)                               // drawn again, now that the letters have their real width
        speak()
    })
    // Shut for the tool's sake, not by the person: no need to read it out as well.
    return async () => {
        while (moving) await wait(60)
        if (!shut && !signal.aborted) { before.parentElement.setAttribute('aria-live', 'off'); turn() }
    }
}

const follow = () => {
    const wanted = root.dataset.vdTheme === 'talk'
    if (!wanted) stop?.()
    else if (!stop) customElements.whenDefined('vd-workflow').then(() => { if (root.dataset.vdTheme === 'talk' && !stop) start() })
}
window.addEventListener('vd:theme-changed', follow)
follow()
