/* vd-footer v0.1.1 — every part of the site, at the foot of every page, in the
   designs on trial (issue 052).

   v0.1.1 dresses it for three more designs, and touches no link: To scale ends in
   the black case a tape goes back into, All talk below a mouth that is shut, and
   The machine on the plate that is screwed to its back.

   Signal keeps the footer each page already has. The others show this one in its
   place, by the same exchange of words as the rest of the page: the page's own
   <footer data-own>, then a <template> holding <vd-footer>, then <vd-words>
   (see vd-theme.js). One list, so a page is added here and is then at the foot
   of all the others.

   Two links do a job rather than open a page. "Add a recording" goes to the tool
   on the main page and, when pressed there, asks for the file (home.js looks for
   data-tool). "Support chat" opens the chat, which lives on the main page and is
   not loaded until somebody asks for it (shared/vd-chat.js).

   No colour is written here: they are read from vd-tokens.css, which also knows
   what the footer is lying on. No dependencies, one fetch: the version number.

   Usage:  <vd-footer></vd-footer> */

const CODE = 'https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription'

/** [address, label, what it does in the tool] by what a visitor wants. */
export const GROUPS = [
    { label: 'Product', links: [
        ['/#add', 'Add a recording', 'pick'],
        ['/app/', 'Workbench'],
        ['/#cost', 'What it costs'],
        ['/tools/', 'Tools'],
    ] },
    { label: 'Help', links: [
        ['/openrouter-key/', 'Key guide'],
        ['/user-guide/', 'User guide'],
        ['/videos/', 'Videos'],
        ['/#support-chat', 'Support chat'],
    ] },
    { label: 'How it’s built', links: [
        ['/library/', 'Library'],
        ['/updates/', 'Updates'],
        ['/versions/', 'Versions'],
        ['/engineering/', 'Engineering'],
    ] },
    { label: 'About', links: [
        ['/about/', 'About and contact'],
        ['/#privacy', 'Where your recording goes'],
        ['/engineering/security/', 'Security'],
        [CODE, 'The code'],
    ] },
]

const CSS = `
:host{display:block}
footer{padding:36px var(--gut,max(32px,calc((100% - 1240px)/2))) 64px;border-top:1px solid var(--vd-l);
  font-family:var(--vd-font);font-size:1rem;line-height:1.5;color:var(--vd-t);-webkit-font-smoothing:antialiased}
nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px 32px}
p{margin:0}
nav p{margin-bottom:6px;font-weight:700;font-size:1.06rem;color:var(--vd-i)}
ul{margin:0;padding:0;list-style:none}
a{color:inherit}
nav a{display:inline-block;padding:6px 0;text-decoration:none}
a:hover{text-decoration:underline;color:var(--vd-i)}
a:focus-visible{outline:3px solid currentColor;outline-offset:3px;border-radius:4px}
.line{margin-top:34px;padding-top:20px;border-top:1px solid var(--vd-l);font-size:.95rem;color:var(--vd-m)}
@media (max-width:760px){nav{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:620px){footer{padding-inline:20px}}

/* Marked up ends as its main page does, on the dark half. */
.d-markedup{padding-block:60px 72px;border:0;background:var(--vd-k);color:var(--vd-km);
  --vd-i:var(--vd-ki);--vd-m:var(--vd-km);--vd-l:color-mix(in srgb,var(--vd-ki) 18%,transparent)}
.d-reply{border-top-width:2px}
.d-reply nav{font-size:1.06rem}

/* To scale: the case. */
.d-scale{padding-block:52px 72px;border:0;background:var(--vd-k);color:var(--vd-km);
  --vd-i:var(--vd-ki);--vd-m:var(--vd-km);--vd-l:color-mix(in srgb,var(--vd-ki) 34%,transparent)}
.d-scale nav p{color:var(--vd-x1)}

/* All talk: nothing more to say. */
.d-talk{border:0;padding-top:24px}
.d-talk nav p{font-weight:700}

/* The machine: a metal plate with a screw in each corner. */
.d-machine{padding-block:clamp(30px,4vw,56px) 84px;border:0;background:var(--vd-k)}
.d-machine>div{position:relative;max-width:1240px;margin:auto;padding:44px clamp(24px,4vw,54px) 32px;border-radius:12px;color:var(--vd-i);
  --metal:color-mix(in srgb,var(--vd-k) 14%,var(--vd-c));background:linear-gradient(100deg,var(--metal),var(--vd-c) 40%,color-mix(in srgb,var(--vd-k) 20%,var(--vd-c)));
  --vd-m:var(--vd-i);--vd-l:var(--vd-i)}
.d-machine>div::before,.d-machine>div::after{content:"";position:absolute;top:14px;width:15px;height:15px;border-radius:50%;
  --screw:color-mix(in srgb,var(--vd-i) 56%,var(--vd-c));background:linear-gradient(45deg,var(--screw) 43%,var(--vd-i) 43% 57%,var(--screw) 57%)}
.d-machine>div::before{left:15px}
.d-machine>div::after{right:15px}
.d-machine .line{border-top-width:2px}
@media (max-width:620px){.d-machine{padding-inline:14px}}
`

let number                                   // asked for once, whoever needs it first
const version = () => number ??= fetch('/version.txt', { cache: 'no-store' })
    .then(r => (r.ok ? r.text() : '')).then(t => t.trim(), () => '')

class VdFooter extends HTMLElement {
    _again = () => this.render()

    connectedCallback() {
        window.addEventListener('vd:theme-changed', this._again)
        this.render()
    }
    /* Another design brings a footer of its own, and this one is not needed again. */
    disconnectedCallback() { window.removeEventListener('vd:theme-changed', this._again) }

    render() {
        const design = document.documentElement.getAttribute('data-vd-theme')
        const root = this.shadowRoot || this.attachShadow({ mode: 'open' })
        root.innerHTML = `<style>${CSS}</style>
<footer class="d-${design}"><div>
  <nav aria-label="Every page">${GROUPS.map((g, i) => `
    <div><p id="g${i}">${g.label}</p>
      <ul aria-labelledby="g${i}">${g.links.map(([href, label, tool]) =>
        `<li><a href="${href}"${tool ? ` data-tool="${tool}"` : ''}>${label}</a></li>`).join('')}</ul></div>`).join('')}
  </nav>
  <p class="line">VoiceDebrief beta: voice notes and recordings, turned into a debrief. We have no
    server holding your audio. Site content under CC BY 4.0, code under Apache 2.0.
    <a href="/versions/">Version <span id="version">dev</span></a></p>
</div></footer>`
        stamp(root.getElementById('version'))
    }
}

/** The page is fine without its number, and then it goes on saying "dev". */
async function stamp(el) {
    const v = await version()
    if (v) el.textContent = v
}

if (!customElements.get('vd-footer')) customElements.define('vd-footer', VdFooter)

/* Signal's own footers print the number once, as the page loads, into an element
   that is not on the page while one of the others is. So somebody who
   comes back to Signal without reloading would read "dev". */
window.addEventListener('vd:theme-changed', () => {
    const el = document.getElementById('site-version')
    if (el?.textContent === 'dev') stamp(el)
})
