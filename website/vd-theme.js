/* vd-theme.js — how the site looks, chosen and remembered (issue 060).

   Five colour schemes and three trial designs ship in vd-tokens.css. This is the
   few lines that let a person pick one.

   THE DESIGN TRIAL (issue 052, 29 Dec 2026). The header menu used to list the
   five colours. While the trial runs it lists four designs instead: Signal,
   which is today's page and stays the default, and the three candidates.
   Four designs in five colours each would be twenty versions to keep working,
   so the other four colours are off the menu for now. They are not gone:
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

   THE LOCK. A page may pin itself with data-vd-theme-lock="<key>", and the
   workbench does. Its nine wa-* components still read colour through the
   --wa-* bridge, where one name does two jobs — a card SURFACE and ink on the
   dark chrome — which is invisible while both are near-white and wrong the
   moment a dark scheme makes them differ. Rather than ship a workbench that
   goes unreadable in Night, that page stays light and says so. The lock comes
   off one component at a time, as each is ported to --vd-*. */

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
        night:     { label: 'Night',        note: 'Dark, green',                 offered: false },
        paper:     { label: 'Paper',        note: 'Warm off-white, terracotta',  offered: false },
        blueprint: { label: 'Blueprint',    note: 'White, electric blue',        offered: false },
        ember:     { label: 'Ember',        note: 'Dark, amber',                 offered: false },
    }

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

    function apply(name) {
        var root = document.documentElement
        var lock = root.getAttribute('data-vd-theme-lock')
        var use = Object.prototype.hasOwnProperty.call(SCHEMES, lock) ? lock : name
        root.setAttribute('data-vd-theme', use)
        // The CHOICE is still readable even where it is not applied, so a
        // picker can show what is selected rather than what is painted.
        root.setAttribute('data-vd-theme-chosen', name)
        return use
    }

    window.__vdTheme = {
        schemes: SCHEMES,
        get: stored,
        applied: function () { return document.documentElement.getAttribute('data-vd-theme') },
        locked: function () {
            var l = document.documentElement.getAttribute('data-vd-theme-lock')
            return Object.prototype.hasOwnProperty.call(SCHEMES, l) ? l : null
        },
        set: function (name) {
            if (!Object.prototype.hasOwnProperty.call(SCHEMES, name)) return stored()
            picked = name
            try { localStorage.setItem(KEY, name) } catch (e) { /* unremembered, still applied */ }
            apply(name)
            window.dispatchEvent(new CustomEvent('vd:theme-changed', { detail: { scheme: name } }))
            return name
        },
    }

    apply(stored())
})()
