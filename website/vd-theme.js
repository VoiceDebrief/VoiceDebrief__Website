/* vd-theme.js — how the site looks, chosen and remembered (issue 060).

   Five colour schemes and seven trial designs ship in vd-tokens.css. This is the
   few lines that let a person pick one.

   THE DESIGN TRIAL (issue 052, 29 Dec 2026). The header menu used to list the
   five colours. While the trial runs it lists eight designs instead: Signal,
   which is today's page and stays the default, and the seven candidates.
   Eight designs in five colours each would be forty versions to keep
   working, so the other four colours are off the menu for now. They are not gone:
   `offered` only decides what the menu shows, and anyone who had already chosen
   Night, Paper, Blueprint or Ember still gets it.

   A CLASSIC SCRIPT, NOT A MODULE, AND NOT DEFERRED. It has to run before the
   first paint: a module is deferred by definition, so the page would paint in
   Signal and then flip, which is worse than not offering the choice. It is also
   why this is `script-src 'self'` rather than an inline snippet — the app and
   home pages ship a CSP with no 'unsafe-inline', and adding it to switch a
   colour would be a poor trade.

   THE STORED VALUE IS AN ALLOWLIST KEY, NEVER ANYTHING ELSE (the issue-041
   rule). localStorage is writable by anything running on this origin, so the
   value is checked against SCHEMES before it reaches the DOM; an unknown one
   falls back to Signal rather than setting an attribute nobody declared.

   TWO SETS OF WORDS. The candidates are full versions of the redesign plan, so
   they say different things as well as looking different, and Signal says exactly
   what it always has. A page holds both: its own words, marked data-own, then a
   <template> with what the candidates show in their place, then <vd-words>, which
   is the point where the browser has read both.

     <div data-own> … </div>
     <template> … </template><vd-words hidden></vd-words>

   The change is made right there, while the page is still being read, so nobody
   sees one set of words turn into the other. What is taken out is kept, and goes
   back when somebody returns to Signal. Inside the template, data-in="reply"
   keeps a passage for the designs it names. A page's own words are the page: they
   are what a search engine reads, and what is there without JavaScript.

   WHAT ONLY ONE DESIGN NEEDS. The last three are long to describe, so the home
   page keeps their rules in files of their own:

     <link rel="stylesheet" href="/home-scale.css" data-design="scale" disabled>

   A browser does not fetch a sheet that is disabled. apply() enables the one
   whose design is on, before the page is painted, and everybody else, Signal's
   visitors first of all, never downloads it. These links stand above this script
   in the page, because it has to find them.

   THE LOCK. A page may pin itself with data-vd-theme-lock="<key>", and the
   workbench does. Its nine wa-* components still read colour through the
   --wa-* bridge, where one name does two jobs — a card SURFACE and ink on the
   dark chrome — which is invisible while both are near-white and wrong the
   moment a dark scheme makes them differ. Rather than ship a workbench that
   goes unreadable in Night, that page stays light and says so. The lock comes
   off one component at a time, as each is ported to --vd-*.

   It does not hold back the designs on trial: each of them has white cards and
   white ink on its dark band, so both jobs land on the same colour, exactly as
   they do in Signal. A design with a dark card would have to wait like Night.
   tests/unit/designs.test.mjs checks that those two stay the same in all of them. */

(function () {
    var KEY = 'vd.theme'
    var DEFAULT = 'signal'
    // Mirrors website/app/themes/index.json: scripts/check_themes.py fails if the
    // two disagree, or if either disagrees with the stylesheet. Inlined because
    // this file must not wait on a fetch to decide what the page looks like.
    // The order is the menu's. `short` is what the header button says on a phone,
    // where the full name would push the menu onto a second row.
    var SCHEMES = {
        signal:    { label: 'Signal',       note: 'Today’s design',              offered: true },
        markedup:  { label: 'Marked up',    note: 'White, with highlighter',     offered: true, short: 'Marked' },
        copies:    { label: 'Three copies', note: 'Blue, with coloured sheets',  offered: true, short: 'Copies' },
        reply:     { label: 'The reply',    note: 'Orange, a message thread',    offered: true, short: 'Reply' },
        boil:      { label: 'Boil it down', note: 'Red, big where it matters',   offered: true, short: 'Boil' },
        scale:     { label: 'To scale',     note: 'Yellow, a tape measure',      offered: true, short: 'Scale' },
        talk:      { label: 'All talk',     note: 'Mint, a talking mouth',       offered: true, short: 'Talk' },
        machine:   { label: 'The machine',  note: 'Teal, an answering machine',  offered: true, short: 'Machine' },
        night:     { label: 'Night',        note: 'Dark, green',                 offered: false },
        paper:     { label: 'Paper',        note: 'Warm off-white, terracotta',  offered: false },
        blueprint: { label: 'Blueprint',    note: 'White, electric blue',        offered: false },
        ember:     { label: 'Ember',        note: 'Dark, amber',                 offered: false },
    }

    // The designs on trial, and the only list of them. Stylesheets, the header,
    // the tool and the support chat ask for the attribute this puts on the page,
    // and it decides which set of words the page shows.
    var TRIAL = { markedup: true, copies: true, reply: true, boil: true, scale: true, talk: true, machine: true }

    // What was chosen on this page. Only needed by a browser that refuses to
    // store it: without this the page changed and the menu went on naming the
    // old design.
    var picked = DEFAULT

    function stored() {
        try {
            var v = localStorage.getItem(KEY)
            return Object.prototype.hasOwnProperty.call(SCHEMES, v) ? v : DEFAULT
        } catch (e) { return picked }         // storage blocked: no memory, still a colour
    }

    // What this page is pinned to, for somebody who chose `name`; null for no pin.
    function pin(name) {
        var lock = document.documentElement.getAttribute('data-vd-theme-lock')
        return Object.prototype.hasOwnProperty.call(SCHEMES, lock) && !TRIAL[name] ? lock : null
    }

    function apply(name) {
        var root = document.documentElement
        var use = pin(name) || name
        root.setAttribute('data-vd-theme', use)
        // The CHOICE is still readable even where it is not applied, so a
        // picker can show what is selected rather than what is painted.
        root.setAttribute('data-vd-theme-chosen', name)
        root.toggleAttribute('data-vd-trial', TRIAL[use] === true)
        document.querySelectorAll('link[data-design]').forEach(function (sheet) {
            sheet.disabled = sheet.getAttribute('data-design') !== use
        })
        document.querySelectorAll('vd-words').forEach(words)
        return use
    }

    function words(mark) {
        var root = document.documentElement
        var now = root.hasAttribute('data-vd-trial') ? root.getAttribute('data-vd-theme') : ''
        if ((mark.now || '') === now) return
        var template = mark.previousElementSibling
        if (!mark.own) {
            // Each passage leaves a place behind, and goes back to exactly there.
            mark.own = []
            for (var el = template.previousElementSibling; el && el.hasAttribute('data-own'); el = el.previousElementSibling) mark.own.push({ el: el, place: document.createTextNode('') })
            mark.shown = []
        }
        mark.shown.forEach(function (el) { el.remove() })
        mark.shown = []
        if (now) {
            var copy = document.importNode(template.content, true)
            copy.querySelectorAll('[data-in]').forEach(function (el) {
                if (el.getAttribute('data-in').split(' ').indexOf(now) < 0) el.remove()
            })
            mark.shown = Array.from(copy.children)
            template.before.apply(template, mark.shown)
        }
        mark.own.forEach(function (one) {
            if (now && one.el.parentNode) one.el.replaceWith(one.place)
            if (!now && one.place.parentNode) one.place.replaceWith(one.el)
        })
        mark.now = now
        // An address can belong to one part of today's page and to another part of
        // the new one: #privacy is the tool here, and a section of its own there.
        document.querySelectorAll('[data-trial-id]').forEach(function (el) {
            if (el.ownId === undefined) el.ownId = el.id
            el.id = now ? el.getAttribute('data-trial-id') : el.ownId
        })
    }

    customElements.define('vd-words', class extends HTMLElement {
        connectedCallback() { words(this) }
    })

    window.__vdTheme = {
        schemes: SCHEMES,
        get: stored,
        applied: function () { return document.documentElement.getAttribute('data-vd-theme') },
        locked: function () { return pin(stored()) },
        set: function (name) {
            if (!Object.prototype.hasOwnProperty.call(SCHEMES, name)) return stored()
            picked = name
            try { localStorage.setItem(KEY, name) } catch (e) { /* unremembered, still applied */ }
            apply(name)
            window.dispatchEvent(new CustomEvent('vd:theme-changed', { detail: { scheme: name } }))
            return name
        },
    }

    // Each design's typefaces, asked for here instead of when the stylesheet has been
    // read and the first line laid out. Less time in the stand-in, and less of the
    // page moving under somebody who has started to read.
    var FONT = { markedup: ['atkinson-hyperlegible-next'], copies: ['archivo'], reply: ['gabarito'], boil: ['anek-latin'],
        scale: ['sofia-sans-extra-condensed', 'sofia-sans'], talk: ['gasoek-one', 'rubik'], machine: ['golos-text'] }

    ;(FONT[apply(stored())] || []).forEach(function (font) {
        document.head.append(Object.assign(document.createElement('link'),
            { rel: 'preload', as: 'font', type: 'font/woff2', crossOrigin: '', href: '/fonts/' + font + '.woff2' }))
    })
})()
