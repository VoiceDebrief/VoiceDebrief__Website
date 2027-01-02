/* home-scale.js — what moves on the main page in To scale (issue 052).

   The page brings this file only while that design is on, and a module runs once, so
   everything here starts and stops with the design.

   1. How long a second is. The debrief is the first eleven seconds of the tape and the
      rest of the page is the other 121, and a second has to be one length all the way
      down. So both are measured with no length given, and whichever needs more room
      for a second decides for all of them.
   2. The red line: where somebody would be who had pressed play instead. It runs in
      real time, it can be paused, and it starts paused for anyone who has asked for
      less movement. It goes away while the tool is being used. Its clock is an
      <output>, which a screen reader would read out every second, so the page says
      aria-live="off" on it.
   3. Rewinding the tape.

   Nothing here is needed to read the page or to use the tool. */

const LONG = 132, READ = 11
const root = document.documentElement
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const narrow = matchMedia('(max-width:1000px)')
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

let stop = null                                    // while the design is on, what switches it off

function start() {
    const wrap = document.querySelector('.blade').parentElement
    const hero = wrap.querySelector('.hero'), blade = wrap.querySelector('.blade'), pts = wrap.querySelector('.pts')
    const tool = hero.querySelector('vd-workflow'), talk = [...blade.querySelectorAll('.said li')]
    const off = new AbortController(), on = (el, type, fn, how) => el.addEventListener(type, fn, { signal: off.signal, ...how })
    const busy = () => tool.hasAttribute('in-use')

    /* ── a second ───────────────────────────────────────────────────────── */

    let first = 0, second = 0
    function measure() {
        wrap.style.setProperty('--s', 0)
        // With a recording in it the tool is as tall as it has to be: that is no second.
        if (!busy() || narrow.matches) first = (narrow.matches ? pts : hero).offsetHeight / READ
        let need = Math.max(first, blade.offsetHeight / (LONG - READ))
        // Nor may one line of the talk run into the next. Printed along the edge of a
        // phone there is no more room to be had, so there a line can be left out: never
        // one that matters, so one that would run into that is left out as well.
        const lines = talk.map(li => ({ li, key: li.classList.contains('key'), at: +li.style.getPropertyValue('--t'), tall: li.offsetHeight + 4 }))
        const flat = getComputedStyle(lines[0].li).writingMode === 'horizontal-tb'
        if (flat) lines.forEach((one, i) => { if (lines[i + 1]) need = Math.max(need, one.tall / (lines[i + 1].at - one.at)) })
        second = need
        let clear = 0
        for (const [i, { li, key, at, tall }] of lines.entries()) {
            const next = lines.slice(i).find(one => one.key)?.at ?? Infinity
            const off = !flat && !key && (at * second < clear || at * second + tall > next * second)
            li.classList.toggle('off', off)
            if (!off) clear = at * second + tall
        }
        wrap.style.setProperty('--s', need.toFixed(3))
        place()
    }

    /* ── the red line ───────────────────────────────────────────────────── */

    const you = document.querySelector('.you'), said = you.querySelector('output'), button = you.querySelector('button')
    const line = Object.assign(document.createElement('div'), { className: 'line', ariaHidden: 'true' })
    const bar = document.createElement('i'), tag = document.createElement('output')
    bar.append(tag)
    line.append(bar)
    wrap.append(line)
    let run = null, held = calm.matches            // held: paused by somebody, not by the tool
    function place() {
        const was = run?.currentTime ?? 0
        run?.cancel()
        const from = narrow.matches ? pts.getBoundingClientRect().top - wrap.getBoundingClientRect().top : 0
        run = bar.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${from + LONG * second}px)` }],
            { duration: LONG * 1000, fill: 'both' })
        run.currentTime = was
        if (held || busy()) run.pause()
        show()
    }
    function show() {
        const at = Math.min(LONG, (run.currentTime || 0) / 1000)
        said.textContent = tag.textContent = clock(at)
        button.textContent = at >= LONG ? 'Again' : held ? 'Play' : 'Pause'
        you.hidden = line.hidden = busy() || (narrow.matches && scrollY < 90)
    }
    on(button, 'click', () => {
        if (run.currentTime >= LONG * 1000) { run.currentTime = 0; held = false } else held = !held
        held ? run.pause() : run.play()
        show()
    })
    on(window, 'scroll', show, { passive: true })
    const tick = setInterval(show, 250)
    const using = new MutationObserver(() => { if (busy() || held) run.pause(); else run.play(); show() })
    using.observe(tool, { attributes: true, attributeFilter: ['in-use'] })

    /* ── rewinding ──────────────────────────────────────────────────────── */

    on(document.querySelector('.rewind'), 'click', (e) => {
        run.currentTime = 0
        show()
        if (calm.matches) return                   // the link goes there by itself
        e.preventDefault()
        const from = scrollY, began = performance.now()
        requestAnimationFrame(function step(now) {
            const k = Math.min(1, (now - began) / 900)
            scrollTo({ top: from * (1 - k * k * (3 - 2 * k)), behavior: 'instant' })
            if (k < 1) return requestAnimationFrame(step)
            (narrow.matches ? hero.querySelector('h1') : pts).focus({ preventScroll: true })
        })
    })

    /* ── when anything changes size ─────────────────────────────────────── */

    // The window, or the words: a browser that puts the page into another language
    // makes most of these lines longer.
    let was = ''
    const watch = new ResizeObserver(() => {
        const is = [wrap.offsetWidth, ...talk.map(li => li.offsetHeight)].join()
        if (is !== was) { was = is; measure() }
    })
    for (const el of [wrap, ...talk]) watch.observe(el)
    on(window, 'resize', measure)
    document.fonts.ready.then(() => { if (!off.signal.aborted) measure() })
    measure()

    stop = () => {
        off.abort()
        clearInterval(tick)
        using.disconnect()
        watch.disconnect()
        run.cancel()
        line.remove()
        wrap.style.removeProperty('--s')
        stop = null
    }
}

const follow = () => {
    const wanted = root.dataset.vdTheme === 'scale'
    if (!wanted) stop?.()
    else if (!stop) customElements.whenDefined('vd-workflow').then(() => { if (root.dataset.vdTheme === 'scale' && !stop) start() })
}
window.addEventListener('vd:theme-changed', follow)
follow()
