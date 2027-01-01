/* home-machine.js — the example coming out of the machine (issue 052).

   The page brings this file only while the design called The machine is on, and a module
   runs once, so what it does starts and stops with the design.

   The sheet prints the example when the page opens. Its reels are in the tool, and they
   turn for as long as that takes. That is all there is to it: the paper is there from
   the start for somebody who has asked for less movement, and nothing here is needed to
   read the page or to use the tool. */

const root = document.documentElement

let stop = null                                    // while the design is on, what switches it off

function start(tool) {
    const hero = tool.closest('.hero'), printing = hero.querySelector('.paper')?.getAnimations()[0]
    const printed = () => hero.classList.remove('printing')
    hero.classList.toggle('printing', printing?.playState === 'running')
    printing?.finished.then(printed, printed)
    stop = () => {
        printed()
        tool.removeAttribute('paper')              // another design's tool has no paper
        stop = null
    }
}

const follow = () => {
    if (root.dataset.vdTheme !== 'machine') return stop?.()
    if (!stop) customElements.whenDefined('vd-workflow').then(() => {
        if (root.dataset.vdTheme === 'machine' && !stop) start(document.querySelector('vd-workflow'))
    })
}
window.addEventListener('vd:theme-changed', follow)
follow()
