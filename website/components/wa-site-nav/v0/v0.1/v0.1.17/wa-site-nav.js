/* wa-site-nav v0.1.17 — THE site header (issues 048 + 054). One source for every
   page.

   v0.1.17 dresses the header for three more designs on trial (issue 052). The
   links, their order and how they open have not changed, and neither has a pixel of
   the other five.

   - To scale: the steel end that a tape measure starts with, and a length of the
     tape under it with the four groups marked off on it
   - All talk: the four groups are teeth, under an upper lip
   - The machine: a plastic lid, and the four groups on strips from a label maker
   - opening the list of designs now also fetches the stylesheets that only one
     design needs, for the same reason it fetches the typefaces: the design somebody
     picks should arrive whole

   v0.1.16 dresses the header for the fourth design on trial, Boil it down (issue
   052). The links, their order and how they open are what they were, and so is
   every pixel of the other designs. In this one the header has no bar and no line:
   the link you are on is heavier, and the four groups under More stand on the four
   strengths of the one colour, in letters that get smaller as it gets weaker.

   v0.1.15 gives the three designs on trial a header of their own (issue 052).
   Signal's is drawn by the same lines as before and has not moved a pixel. Two
   repairs are for everybody: the skip link, which is out of sight until the Tab
   key reaches it, and Escape in the phone's menu.

   - three links lead: how it works, what it costs, and the workbench. They are
     what somebody deciding whether to try this asks about
   - one button, More, opens the rest: Library, Tools, News and Engineering, the
     same four groups in the same order. Side by side, so nothing has to be
     hovered to be found
   - EACH PAGE IS LISTED ONCE. Three of them were in two menus under two names:
     Security, WebAssembly and Extract audio. A menu that names one page twice
     sends people to it twice, so the group that names it in a visitor's words
     keeps it. The engine room's own row still lists all of its sections
   - on a phone the four groups fold. The panel was twenty-five rows long and is
     now eight. Following a link closes it, or #cost scrolls to a price that the
     menu is covering
   - Escape closes the panel and hands focus back, and so does the phone's
   - the first stop for the Tab key is a link past all of this. In Signal it takes
     thirty-one presses to reach the first button on the home page without it
   - support chat is in the phone's menu, because on a phone these designs do not
     float a button over the page
   - one flag fewer: "how it works" goes to /user-guide/, as the Library entry of
     that name does, so nothing here depends on the page being translated

   v0.1.14 turns the colour picker into a DESIGN menu (issue 052, 29 Dec 2026).
   Same button, same place. It lists what vd-theme.js marks as offered: today's
   design and the three on trial. Someone who had already chosen one of the four
   colours that are off the menu still sees theirs, or the button would name a
   thing its own list does not contain.

   - the dot reads --vd-sw rather than --vd-a: a design is more than its button
     colour, and The reply's is maroon while the design is orange
   - the list says what it is, because "Signal" on a button does not
   - Escape closes it and hands focus back, and so does choosing. Choosing
     re-renders the header, which used to drop a keyboard user at the top of the
     page every time they compared two designs
   - small labels read --vd-caps, --vd-track and --vd-lbl, so a design that sets
     labels in sentence case gets them that way in the header too
   - menu corners stop at 14px: a design with round buttons would otherwise
     round a list of nine links into a lozenge
   - under 1060px the Engineering menu opens leftwards. Even while hidden it
     stuck out of the window and made every page scroll sideways between 861px
     and about 1010px

   v0.1.12 sends the Library menu to PAGES (Dinis, from QA: "how it works now
   links to the home page, and it should go to the page we auto update on CI").

   Three of its five entries were home-page fragments — /#how, /#privacy,
   /#sources. They were honest when the home page was mostly prose, but a menu
   called Library sitting under a hamburger promises documents, and what it
   delivered was a scroll on the page you were already looking at. Worse, the
   thing "How it works" should reach already existed and is rebuilt by CI on
   every deploy: /user-guide/, whose screenshots are captured by the qa-to-docs
   journeys of that same run, so it cannot describe a build that never shipped.

   Each fragment is now a page that owns the subject:
     How it works        → /user-guide/          (CI-rendered from passing tests)
     How the browser works → /engineering/wasm/  (new — FFmpeg as WebAssembly)
     Where your audio goes → /engineering/security/
     Getting the audio   → /tools/extract-audio/

   The home page keeps every one of those ids: they are published, they are
   linked from the key guide, and #privacy is still where the routing statement
   lives. What changed is where the MENU points.

   v0.1.11 adds the colour-scheme picker (Dinis: ship the five schemes from the
   design pack). It lives in the header's right cluster beside the language
   picker, because a scheme is chrome and applies to every page.

   It reads window.__vdTheme (website/vd-theme.js), which is loaded as a classic
   script BEFORE paint — the nav is a deferred module, so a nav that applied the
   scheme itself would flash Signal first. Absent that script the control simply
   does not render: the nav must keep working on a page that never loaded it.

   The picker shows the CHOSEN scheme even on a page that pins itself to another
   one — the workbench does, while its nine wa-* components are still on the
   --wa-* bridge — and says so rather than silently ignoring the choice.

   v0.1.10 is the design's header (issue 060, M2). It stops being a navy bar and
   becomes page-coloured with a hairline under it, which is what the redesign
   specifies and what makes the site read as one thing from the first pixel.

   The wordmark is type only: **Voice** in ink, **Debrief** in the accent, one
   word, no space — so it needs no image, survives every colour scheme, and
   cannot go stale the way a logo file does. The green dot that used to sit
   beside it is gone with the navy: on a white bar it read as a status light for
   a service, which is a claim we were not making.

   Every colour here is a --vd-* token read directly. This is the first
   component off the --wa-* bridge, so it is also the proof that the bridge is
   removable rather than permanent.

   v0.1.9 landed twice, from two agents on the same day: one adding Extract audio
   to the Tools menu (issue 065), one turning the header's ten literal rgba()
   overlays into token reads (issue 060). The published one is the tools version;
   this carries both, and its Tools menu is theirs.

   v0.1.9 (the colour half) was colour only (issue 060). Ten literal rgba() overlays became reads of
   the tokens that already carried those exact values, so the header follows the
   scheme like everything else. Until this, the site's own gate reported "themes
   ok" while the one component on every page kept its own colours — the second
   time that has happened here, and the reason check_themes.py now fails the
   build on ANY colour written outside vd-tokens.css rather than only on a token
   read that nothing declares.

   v0.1.8 carries two pieces of work that landed together:

   Tools ▾ (issue 064). The site now has small things that are not the product —
   the first is text to speech — and they needed somewhere to live that is
   neither the app nor the engine room.

   The go-live pass (issue 060, claims audit):
   - the brand is VoiceDebrief, not "Voice Note Transcribe" — WhatsApp is one of
     several ways audio arrives here, not the product
   - BETA is persistent chrome (see render()), not an opt-in attribute
   - Library gains "Getting a key" (/openrouter-key/): a person who has not got
     an OpenRouter key cannot use the product at all, so the page that gets them
     one must be reachable from every page, not only from the app
   - "Pricing" → "What it costs": there is no price list to look at; the honest
     label names the question, not a product we do not sell

   v0.1.6 fixes the App link rendering blue/purple: wrapping it in .i18n-link
   for the locale flag (v0.1.3) took it out of the `nav.main > a` selector, so it
   fell back to the browser's default link colour on a navy bar.

   v0.1.5 adds Engineering / Concepts (issue 057).

   v0.1.4 keeps the header intact on a phone (Dinis, 8 Aug, with screenshots).
   The bar is a space-between row, so when it wrapped on an iPhone the language
   picker and the hamburger — plain siblings — were pushed to opposite ends of
   the second line. Controls at each end of an otherwise empty row read as two
   unrelated things. They are now one `.right` cluster held hard right, sharing
   the brand's row where there is room and taking their own where there is not;
   the brand shrinks (and finally ellipses) before they do.

   v0.1.1 added what v0.1.0 lacked (Dinis, 8 Aug, with screenshots):

   - a SECOND LEVEL: ten flat links became five primary links plus two groups —
     News ▾ (Updates / Versions / Videos) and Engineering ▾ (the six sections) —
     CSS-only dropdowns (hover + :focus-within, so the keyboard works)
   - small screens get a hamburger panel with every link grouped and reachable;
     v0.1.0 simply did nav{display:none} under 640px — the menu was LOST
   - mid-width wrapping tidied (row-gap, no orphan link on its own line)

   Still deliberately dependency-free (no SgComponent, no fetches): the nav must
   render on pages that never load the engine, and must not fail with it.

   Usage:  <wa-site-nav></wa-site-nav>
           <wa-site-nav badge="BETA"></wa-site-nav>       (the app page)
   The active link is derived from location.pathname; on /engineering/* a
   second row carries the section links. */

const NEWS = [
    ['/updates/',  'Updates'],
    ['/versions/', 'Versions'],
    ['/videos/',   'Videos'],
]

const ENGINEERING = [
    ['/engineering/',          'Overview'],
    ['/engineering/pipeline/', 'Pipeline'],
    ['/engineering/testing/',  'Testing'],
    ['/engineering/docs/',     'Docs'],
    ['/engineering/security/', 'Security'],
    ['/engineering/team/',     'Team'],
    ['/engineering/concepts/', 'Concepts'],
    ['/engineering/wasm/',     'WebAssembly'],
    ['/design/',               'Design candidates'],
]

const TOOLS = [
    ['/tools/',                    'All tools'],
    ['/tools/extract-audio/',      'Extract audio'],
    ['/tools/text-to-speech/',     'Text to speech'],
    ['/tools/transcribe-media/',   'Podcast & YouTube transcriber'],
]

/* Every entry is a page, and every page is the best answer to its own label.
   "How it works" is the user guide because that is the page CI rebuilds each
   deploy from screenshots a passing test took of THAT build — the one document
   here that cannot drift from the product. */
const LIBRARY = [
    ['/user-guide/',           'How it works — the user guide'],
    ['/openrouter-key/',       'Getting a key'],
    ['/engineering/wasm/',     'How the browser does the work'],
    ['/engineering/security/', 'Where your audio goes'],
    ['/tools/extract-audio/',  'Getting the audio out of a video'],
]
/* The home page still carries #how, #privacy and #sources — they are published
   addresses and the key guide links them. A gate in
   tests/unit/home-anchors.test.mjs asserts every hash this menu names exists on
   the page, because an anchor that scrolls nowhere is a dead link that returns
   200 and so never shows up as one. It now also asserts that a menu entry
   pointing at a PAGE resolves to a file that exists. */

// Top level: [href, label] for plain links; { label, href, children } for groups.
// The group parent is a real link (its landing page), so nothing needs JS to
// navigate — the dropdown is a shortcut, not a gate. Five items (Dinis, 8 Aug):
// the product and its price stay primary; everything else is one group deep.
/* Pages that exist in more than English. Today that is the app alone, and the
   nav says so rather than implying the whole site follows your language: the
   translated links carry the ACTIVE locale's flag, everything else sits behind
   one 🇬🇧 marker. When /pt-pt/updates/ ships, its href moves up here and the
   marker covers less — the nav degrades honestly as coverage grows, instead of
   needing a redesign. */
const TRANSLATED = new Set(['/app/'])

/* Workbench is the app surface (design decision 9). "Advanced" describes the
   USER and implies this page is Basic; Workbench names a place you go to work a
   recording, and it survives the features already queued for it — chat with the
   debrief, alternative workflows, raw call inspection, several recordings at
   once. The URL stays /app/: renaming a published address breaks links for no
   gain, and the address is not the name. */
const MENU = [
    ['/app/',     'Workbench'],
    ['/#cost',    'What it costs'],
    { label: 'Library',     href: '/library/',     children: LIBRARY },
    { label: 'Tools',       href: '/tools/',       children: TOOLS },
    { label: 'News',        href: '/updates/',     children: NEWS },
    { label: 'Engineering', href: '/engineering/', children: ENGINEERING },
]

/* The trial header. This chooses what leads and lists each page once. Every page
   is already in MENU and keeps its name, but for one: About and contact is new
   (issue 052), and until a design is chosen only these three link to it. */
const LEAD = [
    ['/user-guide/', 'How it works'],
    ['/#cost',       'What it costs'],
    ['/app/',        'Workbench'],
]
/* Where each of the three pages that sat in two menus does NOT need to be again.
   Library keeps the two that answer a visitor's question, Tools keeps the tool. */
const TWICE = { Library: ['/tools/extract-audio/'], Engineering: ['/engineering/security/', '/engineering/wasm/'] }
const NEW = { Library: [['/about/', 'About and contact']] }
const GROUPS = MENU.filter(m => !Array.isArray(m)).map(g =>
    ({ ...g, children: [...g.children.filter(([href]) => !(TWICE[g.label] || []).includes(href)), ...(NEW[g.label] || [])] }))

// What a group's own landing page is called in the small-screen panel, where
// there is no parent link to click — "Library ▸ Library" reads like a mistake.
const LANDING_LABEL = { Library: 'All documents', Tools: 'All tools', News: 'Updates' }

const CSS = `
:host{display:block}
/* The design's header: page-coloured, one hairline, no bar. */
header{background:var(--vd-p,#fff);color:var(--vd-i,#0B1B2B);padding:20px 0 16px;position:relative;
  border-bottom:1px solid var(--vd-l,#E3E9EF);
  font-family:var(--vd-font,system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif)}
.wrap{max-width:1240px;margin:0 auto;padding:0 32px;
  display:flex;align-items:center;justify-content:space-between;gap:10px 24px;flex-wrap:wrap}
/* The controls are ONE cluster. Left to themselves as siblings of a
   space-between row, the picker and the hamburger were pushed to opposite ends
   the moment the header wrapped on a phone — controls at each end of a line
   with nothing between them read as two unrelated things. margin-left:auto
   keeps the cluster hard right whether it shares the brand's row or takes its
   own, and flex-shrink:0 means the brand gives up space before they do. */
.right{display:flex;align-items:center;gap:8px;margin-left:auto;flex:0 0 auto}
/* min-width:0 + ellipsis is the last-resort guard: the name gets cut before the
   bar can ever overflow the screen sideways. */
.brand{display:flex;align-items:baseline;gap:9px;min-width:0}
.brand a{color:var(--vd-i,#0B1B2B);text-decoration:none;font-size:1.35rem;font-weight:700;
  letter-spacing:-.022em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.brand a em{font-style:normal;color:var(--vd-a,#0E9E72)}
.badge{font-size:.62rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;
  padding:2px 6px;border-radius:4px;line-height:1;flex:0 0 auto;
  background:var(--vd-tn,#F2FBF7);color:var(--vd-at,#0A7D5A);border:1px solid var(--vd-tl,#9FD8C4)}
nav.main{display:flex;flex-wrap:wrap;align-items:center;gap:4px 22px}
/* The Workbench link is wrapped in .i18n-link (it is the one page that exists in
   other languages), so a nav.main > a selector alone would not match it — and
   in v0.1.3 that is exactly how it fell back to the browser's default link
   colour. Any selector styling top-level nav links must name both shapes. */
nav.main > a, nav.main > .i18n-link > a, .group > a{color:var(--vd-t,#45596E);text-decoration:none;
  font-size:.88rem;padding:4px 0;display:inline-block}
nav.main a:hover{color:var(--vd-i,#0B1B2B)}
nav.main a.active{color:var(--vd-i,#0B1B2B);font-weight:600;border-bottom:2px solid var(--vd-a,#0E9E72)}
/* The product surface leads, and says it goes somewhere. */
nav.main .i18n-link > a{color:var(--vd-at,#0A7D5A);font-weight:700}
nav.main .i18n-link > a::after{content:"↗";font-size:.7em;margin-left:5px;opacity:.65}
.group{position:relative}
.group > a .caret{font-size:.62rem;opacity:.7;margin-left:4px}
.menu{position:absolute;top:100%;left:-14px;min-width:180px;padding:8px 0;margin:0;
  background:var(--vd-c,#fff);border:1px solid var(--vd-L,#D8E1E9);border-radius:min(var(--vd-r-ctl,10px),14px);
  box-shadow:0 12px 28px var(--vd-sh,rgba(11,27,43,.09));list-style:none;z-index:50;
  opacity:0;visibility:hidden;transform:translateY(6px);transition:.14s}
.group:hover .menu,.group:focus-within .menu{opacity:1;visibility:visible;transform:none}
.menu a{display:block;padding:7px 16px;font-size:.86rem;color:var(--vd-t,#45596E);text-decoration:none}
.menu a:hover{background:var(--vd-tn,#F2FBF7);color:var(--vd-i,#0B1B2B)}
.menu a.active{color:var(--vd-at,#0A7D5A);font-weight:600}
.scheme{position:relative}
/* Buttons keep the browser's own face unless a design says otherwise. */
.scheme button{font-family:var(--vd-font-btn,revert)}
.scheme>button{display:flex;align-items:center;gap:7px;background:var(--vd-c,#fff);
  border:1px solid var(--vd-L,#D8E1E9);color:var(--vd-t,#45596E);padding:7px 12px;
  border-radius:var(--vd-r-ctl,10px);font-size:.81rem;min-height:38px}
.scheme>button:hover{border-color:var(--vd-a,#0E9E72);color:var(--vd-i,#0B1B2B)}
.swatch{width:13px;height:13px;border-radius:50%;border:1px solid var(--vd-L,#D8E1E9);flex:none;
  background:var(--vd-sw,var(--vd-a,#0E9E72))}
.scheme .short{display:none}
.designs{position:absolute;top:100%;right:0;margin:6px 0 0;padding:6px 0;min-width:230px;
  background:var(--vd-c,#fff);border:1px solid var(--vd-L,#D8E1E9);
  border-radius:min(var(--vd-r-ctl,10px),14px);box-shadow:0 12px 28px var(--vd-sh,rgba(11,27,43,.09));
  z-index:60}
.designs[hidden]{display:none}
.designs ul{margin:0;padding:0;list-style:none}
.designs .ttl{margin:0;padding:6px 14px 5px;font-size:.81rem;font-weight:600;color:var(--vd-i,#0B1B2B)}
.scheme li button{display:flex;align-items:center;gap:9px;width:100%;background:none;border:0;
  padding:8px 14px;font-size:.84rem;color:var(--vd-t,#45596E);text-align:left}
.scheme li button:hover{background:var(--vd-tn,#F2FBF7);color:var(--vd-i,#0B1B2B)}
.scheme li button[aria-current=true]{color:var(--vd-at,#0A7D5A);font-weight:600}
.scheme li .n{font-size:.73rem;color:var(--vd-m,#6B7F94);display:block;font-weight:400}
.scheme .locked{padding:8px 14px;font-size:.73rem;color:var(--vd-m,#6B7F94);
  border-top:1px solid var(--vd-l,#E3E9EF);margin:4px 0 0}
.burger{display:none;background:var(--vd-c,#fff);border:1px solid var(--vd-L,#D8E1E9);
  border-radius:var(--vd-r-ctl,10px);color:var(--vd-t,#45596E);font-size:1.15rem;line-height:1;
  padding:7px 12px;cursor:pointer;min-height:38px}
.burger:hover{color:var(--vd-i,#0B1B2B);border-color:var(--vd-a,#0E9E72)}
.panel{display:none;background:var(--vd-b,#F8FAFC);border-bottom:1px solid var(--vd-l,#E3E9EF);padding:10px 0 16px}
.panel .wrap{display:block}
.panel h6{font-size:calc(var(--vd-lbl,1)*.66rem);font-weight:700;letter-spacing:calc(var(--vd-track,1)*.12em);color:var(--vd-f,#8697A8);
  margin:14px 0 4px;text-transform:var(--vd-caps,uppercase)}
.panel a{display:block;padding:10px 0;color:var(--vd-t,#45596E);text-decoration:none;font-size:1rem;
  border-bottom:1px solid var(--vd-l,#E3E9EF)}
.panel a:hover{color:var(--vd-i,#0B1B2B)}
.panel a.active{color:var(--vd-at,#0A7D5A);font-weight:600}
:host(.open) .panel{display:block}
.sub{background:var(--vd-b,#F8FAFC);padding:8px 0;border-bottom:1px solid var(--vd-l,#E3E9EF)}
.sub .wrap{justify-content:flex-start}
.sub span{text-transform:uppercase;font-size:calc(var(--vd-lbl,1)*.66rem);font-weight:700;letter-spacing:calc(var(--vd-track,1)*.12em);color:var(--vd-f,#8697A8);margin-right:4px}
.sub nav{display:flex;flex-wrap:wrap;gap:0}
.sub a{margin-left:14px;font-size:.83rem;color:var(--vd-t,#45596E);text-decoration:none}
.sub a:hover{color:var(--vd-i,#0B1B2B)}
.sub a.active{color:var(--vd-i,#0B1B2B);font-weight:600;border-bottom:2px solid var(--vd-a,#0E9E72)}
/* Focus must be visible in all five schemes, and never removed (a11y floor). */
a:focus-visible,button:focus-visible{outline:2px solid var(--vd-a,#0E9E72);outline-offset:2px;border-radius:3px}
/* Out of sight until the Tab key reaches it. */
.skip{position:absolute;left:20px;top:-60px;z-index:70;padding:11px 18px;background:var(--vd-i,#0B1B2B);color:var(--vd-p,#fff);
  border-radius:0 0 8px 8px;font-weight:600;text-decoration:none}
.skip:focus{top:0}
@media (max-width:860px){nav.main{display:none}.burger{display:inline-block}}
/* The last menu is wider than what is to its right in a narrow window. Hidden or
   not, it made the whole page scroll sideways, so here it opens the other way. */
@media (max-width:1060px){.group:last-child .menu{left:auto;right:-14px}}
@media (max-width:560px){header>.wrap{gap:8px 10px;padding:0 20px}.brand a{font-size:1.15rem}}
@media (max-width:430px){.scheme .full{display:none}.scheme .short{display:inline}}
@media (max-width:380px){.scheme>button:has(.short){padding:7px 8px;gap:5px}}
`

/* The trial header's own sheet, added only when one of those designs is on. */
const TRIAL_CSS = `
.trial>.wrap{flex-wrap:nowrap}
.lead{display:flex;align-items:center;gap:0 30px;margin:0 auto 0 30px}
.lead a,.more{font:inherit;font-size:1rem;line-height:1.4;font-weight:500;color:var(--vd-i);text-decoration:none;
  background:none;border:0;border-radius:4px;padding:6px 4px;margin:0 -4px;cursor:pointer;white-space:nowrap}
.more .caret{display:inline-block;width:6px;height:6px;margin:0 2px 3px 10px;border:solid currentColor;border-width:0 2px 2px 0;
  transform:rotate(45deg);transition:transform .16s}
.more[aria-expanded=true] .caret{transform:translateY(3px) rotate(-135deg)}
.all,.trial .panel{clip-path:inset(0 0 -70px 0)}
.all{position:absolute;left:0;right:0;top:100%;z-index:50;box-shadow:0 22px 34px var(--vd-sh)}
.all[hidden]{display:none}
.all .wrap{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:start;gap:20px;padding-top:26px;padding-bottom:34px}
.g p{margin:0 0 10px;font-size:1.14rem;font-weight:700;line-height:1.3}
.g ul{margin:0;padding:0;list-style:none}
.g a{color:inherit;text-decoration:none}
.g li a{display:inline-block;padding:6px 7px;margin:0 -7px;border-radius:4px;font-size:.97rem;line-height:1.35}
.trial a:focus-visible,.trial button:focus-visible,.trial summary:focus-visible{outline:2px solid currentColor;outline-offset:2px}

/* Marked up: each group has its own pen, and the pen follows the pointer. */
.g0,.f0{--pen:var(--vd-x3)}.g1,.f1{--pen:var(--vd-x1)}.g2,.f2{--pen:var(--vd-x2)}.g3,.f3{--pen:var(--vd-tl)}
.d-markedup .lead a:hover,.d-markedup .more:hover,.d-markedup .more[aria-expanded=true],
.d-markedup .lead a.active{background:var(--vd-x3)}
.d-markedup .all{background:var(--vd-c);border-top:1px solid var(--vd-l);border-bottom:2px solid var(--vd-i)}
.d-markedup .g{color:var(--vd-i)}
.d-markedup .g p a,.d-markedup .fold summary span{background:var(--pen);border-radius:5px;padding:2px 8px;margin-left:-8px}
.d-markedup .fold summary span{margin-left:0}
.d-markedup .g li a:hover,.d-markedup .g li a.active{background:var(--pen)}

/* Three copies: four sheets off the pad, on the same blue desk. */
.d-copies .lead a:hover,.d-copies .more:hover,.d-copies .more[aria-expanded=true],
.d-copies .lead a.active{color:var(--vd-a);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
.d-copies .all{background:var(--vd-desk);border-bottom:1px solid var(--vd-l)}
.d-copies .all .wrap{gap:0;padding-top:20px;padding-bottom:40px}
.d-copies .g{position:relative;min-height:330px;padding:40px 22px 22px;background:var(--sheet);color:var(--vd-ai);
  box-shadow:0 12px 24px var(--vd-sh)}
.d-copies .g::before{content:"";position:absolute;left:18px;right:18px;top:13px;height:8px;
  background:radial-gradient(circle at 4px 4px,var(--vd-desk) 0 3.6px,transparent 4.2px) 0 0/19px 8px space no-repeat}
.d-copies .g p{font-stretch:125%;padding-bottom:9px;border-bottom:2px solid currentColor}
.d-copies .g li a:hover,.d-copies .g li a.active{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.d-copies .g0{--sheet:var(--vd-x1);transform:rotate(-1.1deg)}
.d-copies .g1{--sheet:var(--vd-x2);transform:translateY(7px) rotate(.7deg);z-index:1}
.d-copies .g2{--sheet:var(--vd-x3);transform:rotate(-.6deg);z-index:2}
.d-copies .g3{--sheet:var(--vd-x1);transform:translateY(5px) rotate(1deg);z-index:3}

/* The reply: four messages, theirs and yours by turns. */
.d-reply .lead a:hover,.d-reply .more:hover,.d-reply .more[aria-expanded=true],
.d-reply .lead a.active{background:var(--vd-i);color:var(--vd-ai);border-radius:999px;padding:6px 14px;margin:0 -14px}
.d-reply .all{background:var(--vd-desk);border-bottom:1px solid var(--vd-l)}
.d-reply .g{padding:18px 22px 16px;background:var(--vd-c);color:var(--vd-i);border-radius:var(--vd-r-card) var(--vd-r-card) var(--vd-r-card) 5px}
.d-reply .g:nth-child(even){background:var(--vd-i);color:var(--vd-ai);border-radius:var(--vd-r-card) var(--vd-r-card) 5px var(--vd-r-card)}
.d-reply .g li a{border-radius:999px;padding:6px 11px;margin:0 -11px}
.d-reply .g li a:hover,.d-reply .g li a.active{background:var(--vd-x3);color:var(--vd-i)}

/* Boil it down: size and weight say what matters, and the strength of the colour says
   how much. The first group's colour runs to the left edge of the window and the
   last one's to the right. */
.d-boil{border-color:var(--vd-p)}
.d-boil .brand a{font-weight:800;font-stretch:112%;letter-spacing:-.034em}
.d-boil .badge{padding:0;border:0;background:none;color:var(--vd-i);font-size:.95rem;font-weight:500;letter-spacing:0;text-transform:lowercase}
.d-boil .lead a:hover,.d-boil .more:hover,.d-boil .more[aria-expanded=true]{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
.d-boil .lead a.active{font-weight:800}
.d-boil :is(.scheme>button,.burger){border:2px solid var(--vd-i);color:var(--vd-i)}
.d-boil :is(.scheme>button,.burger):hover{background:var(--vd-i);color:var(--vd-p)}
.d-boil .designs{border:2px solid var(--vd-i)}
.d-boil .scheme li button{color:var(--vd-i)}
.d-boil .scheme li button[aria-current=true]{color:var(--vd-i);font-weight:800}
.d-boil .scheme li .n{color:var(--vd-m)}
.g0,.f0{--heat:var(--vd-x1);--big:1.75rem}.g1,.f1{--heat:var(--vd-x2);--big:1.5rem}.g2,.f2{--heat:var(--vd-x3);--big:1.28rem}.g3,.f3{--heat:var(--vd-b);--big:1.1rem}
.d-boil .all{background:linear-gradient(90deg,var(--vd-x1) 50%,var(--vd-b) 50%)}
.d-boil .all .wrap{max-width:1304px;padding:0;gap:0;align-items:stretch}
.d-boil .g{padding:26px 20px 34px 24px;background:var(--heat);color:var(--vd-i)}
.d-boil .g0{padding-left:32px}
.d-boil .g p{display:flex;align-items:flex-end;min-height:2.3rem;font-size:var(--big);font-weight:800;line-height:1;letter-spacing:-.024em}
.d-boil .g :is(p,li) a:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.d-boil .g li a.active{font-weight:800}
.d-boil+.sub{border-color:var(--vd-p)}
.d-boil+.sub a.active{font-weight:800;text-decoration:none}

/* To scale: the steel end of a tape, and then the tape. */
.d-scale{padding:20px 0 15px;border-bottom:2px solid var(--vd-i);box-shadow:0 6px 0 var(--vd-sh);z-index:20;
  background:linear-gradient(color-mix(in srgb,var(--vd-x3) 42%,var(--vd-c)),var(--vd-x3) 62%,color-mix(in srgb,var(--vd-x3) 84%,var(--vd-i)))}
.d-scale .brand a{font-weight:800}
.d-scale .badge{padding:2px 5px 1px;border:2px solid var(--vd-i);border-radius:3px;background:none;color:var(--vd-i);font-size:.8rem;letter-spacing:0;text-transform:none}
.d-scale .lead a,.d-scale .more{font-weight:700}
.d-scale .lead a:hover,.d-scale .more:hover,.d-scale .more[aria-expanded=true],.d-scale .lead a.active{background:var(--vd-i);color:var(--vd-x1);padding-inline:10px;margin-inline:-10px;border-radius:0}
.d-scale :is(.scheme>button,.burger){border:2px solid var(--vd-i);background:var(--vd-c);color:var(--vd-i);font-weight:700}
.d-scale :is(.scheme>button,.burger):hover{background:var(--vd-i);color:var(--vd-x1)}
.d-scale .designs{border:2px solid var(--vd-i)}
.d-scale .scheme li button{color:var(--vd-i)}
.d-scale .scheme li button:hover{background:var(--vd-x1)}
.d-scale .scheme li button[aria-current=true]{font-weight:800}
.d-scale .scheme li .n{color:var(--vd-m)}
.d-scale .all{--tick:repeating-linear-gradient(90deg,var(--vd-i) 0 2px,transparent 2px 15.5px);background:var(--tick) 0 0/100% 13px no-repeat,var(--vd-desk);border-bottom:3px solid var(--vd-i)}
.d-scale .all .wrap{gap:0;padding-top:0;padding-bottom:0}
.d-scale .g{position:relative;min-height:300px;padding:40px 18px 34px 20px;color:var(--vd-i)}
.d-scale .g::before{content:"";position:absolute;left:0;top:0;bottom:0;border-left:4px solid}
.d-scale .g p{font-family:var(--vd-font-head);font-size:2.3rem;font-weight:900;line-height:.9;letter-spacing:-.01em;margin-bottom:12px}
.d-scale .g li a{border-radius:0;font-size:1.04rem;font-weight:600}
.d-scale .g :is(p,li) a:hover,.d-scale .g li a.active{background:var(--vd-i);color:var(--vd-x1)}
.d-scale .panel{background:var(--vd-desk);border-bottom:3px solid var(--vd-i)}
.d-scale .panel a.big{font-family:var(--vd-font-head);font-size:2rem;font-weight:900;line-height:1;padding:12px 0 8px;border-bottom:2px solid var(--vd-i)}
.d-scale .fold{border-bottom:2px solid var(--vd-i)}
.d-scale :is(.fold summary,.panel a.chat){font-weight:700}
.d-scale+.sub{background:var(--vd-i);border:0;padding:15px 0 9px}
.d-scale+.sub :is(span,a){color:var(--vd-x1)}
.d-scale+.sub a.active{font-weight:800;color:var(--vd-x1)}

/* All talk: an upper lip, and the four groups are the teeth under it. */
.d-talk{border-color:var(--vd-p)}
.d-talk .brand a{font-weight:800;letter-spacing:-.03em}
.d-talk .badge{padding:0;border:0;background:none;color:var(--vd-i);font-size:.95rem;font-weight:500;letter-spacing:0;text-transform:lowercase}
.d-talk .lead a:hover,.d-talk .more:hover,.d-talk .more[aria-expanded=true]{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:6px;text-decoration-color:var(--vd-x1)}
.d-talk .lead a.active{font-weight:700}
.d-talk :is(.scheme>button,.burger){border:2px solid var(--vd-i);border-radius:20px;color:var(--vd-i);font-weight:500}
.d-talk :is(.scheme>button,.burger):hover{background:var(--vd-i);color:var(--vd-p)}
.d-talk .designs{border:2px solid var(--vd-i)}
.d-talk .scheme li button{color:var(--vd-i)}
.d-talk .scheme li button[aria-current=true]{font-weight:700}
.d-talk .scheme li .n{color:var(--vd-m)}
.d-talk .all{background:var(--vd-k);border-top:14px solid var(--vd-x1);border-bottom:14px solid var(--vd-x1)}
.d-talk .all .wrap{gap:6px;padding-top:0;padding-bottom:30px;align-items:stretch}
.d-talk .g{padding:24px 24px 38px;background:var(--vd-c);color:var(--vd-i);border-radius:0 0 44px 44px}
.d-talk .g p{font-family:var(--vd-font-head);font-size:1.5rem;font-weight:400;line-height:1.05}
.d-talk .g li a{border-radius:999px;padding:6px 11px;margin:0 -11px}
.d-talk .g p a:hover{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:5px}
.d-talk .g li a:hover,.d-talk .g li a.active{background:var(--vd-x2)}
.d-talk .panel{padding-top:0;border-top:10px solid var(--vd-x1);border-bottom:10px solid var(--vd-x1);background:var(--vd-c)}
.d-talk .panel a.big{font-family:var(--vd-font-head);font-size:1.5rem;font-weight:400;line-height:1.1}
.d-talk+.sub{border-color:var(--vd-p)}
.d-talk+.sub a.active{font-weight:700}

/* The machine: a lid of the same plastic, with strips from a label maker on it. */
.d-machine{border-color:var(--vd-p)}
.d-machine .brand a{font-weight:900;letter-spacing:-.045em}
.d-machine .badge{padding:0;border:0;background:none;color:var(--vd-i);font-size:.95rem;font-weight:500;letter-spacing:0;text-transform:lowercase}
.d-machine .lead a,.d-machine .more{font-weight:600}
.d-machine .lead a:hover,.d-machine .more:hover,.d-machine .more[aria-expanded=true],.d-machine .lead a.active{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:6px}
.d-machine :is(.scheme>button,.burger){border:0;background:var(--vd-x1);color:var(--vd-i);font-weight:600;box-shadow:inset 0 -4px 0 var(--vd-x3);padding-bottom:10px}
.d-machine :is(.scheme>button,.burger):hover{background:var(--vd-c)}
.d-machine .designs{border:0;background:var(--vd-x1)}
.d-machine .scheme li button{color:var(--vd-i)}
.d-machine .scheme li button:hover{background:var(--vd-c)}
.d-machine .scheme li button[aria-current=true]{font-weight:800}
.d-machine .scheme li .n{color:var(--vd-m)}
.d-machine .all{background:var(--vd-x1);border-bottom:8px solid var(--vd-x3);border-radius:0 0 22px 22px}
.d-machine .g{color:var(--vd-i)}
.d-machine .g p{margin-bottom:14px}
.d-machine .g p a{display:inline-block;padding:6px 13px 7px;border-radius:5px;background:color-mix(in srgb,var(--vd-i) 91%,var(--vd-c));color:var(--vd-c);font-weight:800;letter-spacing:-.02em}
.d-machine .g li a{font-weight:500}
.d-machine .g :is(p,li) a:hover,.d-machine .g li a.active{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.d-machine .panel{background:var(--vd-x1);border-bottom:8px solid var(--vd-x3);border-radius:0 0 18px 18px}
.d-machine .panel a.big{font-weight:900;letter-spacing:-.03em}
.d-machine .fold summary{font-weight:700}
.d-machine+.sub{border-color:var(--vd-p)}
.d-machine+.sub a.active{font-weight:800}

/* The engineering pages' own row. */
.sub{padding:7px 0;background:var(--vd-p)}
.sub span{font-size:1rem;letter-spacing:0;text-transform:none;font-weight:700;color:var(--vd-i);margin-right:6px}
.sub nav{gap:0 4px}
.sub a{margin:0;padding:4px 8px;border:0;border-radius:4px;font-size:1rem;color:var(--vd-t)}
.sub a.active{border:0;font-weight:500;color:var(--vd-i);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
.sub a:hover{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:6px}
.sub a:focus-visible{outline:2px solid currentColor;outline-offset:1px}

/* On a phone: three links, then four groups that fold. */
.trial .panel{position:absolute;left:0;right:0;top:100%;z-index:50;background:var(--vd-p);padding:6px 0 20px;
  border-bottom:1px solid var(--vd-l);box-shadow:0 22px 34px var(--vd-sh)}
.trial .panel .wrap{padding:0 20px}
.trial .panel a{border:0;color:var(--vd-i);font-size:1.02rem;padding:11px 0}
.trial .panel a.big{font-size:1.32rem;font-weight:700;padding:12px 0;border-bottom:1px solid var(--vd-l)}
.fold{border-bottom:1px solid var(--vd-l)}
.fold summary{display:flex;align-items:center;justify-content:space-between;padding:14px 0;font-size:1.08rem;font-weight:600;
  color:var(--vd-i);cursor:pointer;list-style:none}
.fold summary::-webkit-details-marker{display:none}
.fold summary::after{content:"";width:8px;height:8px;margin:0 6px 4px 0;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
.fold[open] summary::after{transform:rotate(-135deg);margin-bottom:-4px}
.fold div{padding:0 0 12px 14px}
.trial .panel a.chat{font-size:1.08rem;font-weight:600;padding:14px 0 6px}
.trial .panel a.active{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}
@media (max-width:560px){:is(.d-boil,.d-scale,.d-talk,.d-machine)+.sub .wrap{padding:0 20px}}
@media (max-width:350px){:is(.d-boil,.d-scale,.d-talk,.d-machine) .badge{display:none}}
.d-boil .panel{padding-bottom:0;border-bottom:0}
.d-boil .panel a.big{padding:9px 0 5px;border-bottom:0;font-size:1.75rem;line-height:1.1;font-weight:800;letter-spacing:-.024em}
.d-boil .panel a.active{text-decoration-thickness:3px}
.d-boil .fold{margin:0 -20px;padding:0 20px;border-bottom:0;background:var(--heat)}
.d-boil .f0{margin-top:14px}
.d-boil .fold summary{padding:15px 0 11px;font-size:max(1.16rem,var(--big));line-height:1.1;font-weight:800;letter-spacing:-.02em}
.d-boil .fold div{padding-left:0}
.d-boil .panel a.chat{font-weight:800;padding-bottom:18px}
@media (min-width:861px){.trial .panel{display:none}}
@media (max-width:860px){.lead,.all{display:none}}
/* A phone's first screen has the headline, the example, two buttons and the
   recording statement to hold, so the header gives up what it can spare. */
@media (max-width:620px){header.trial{padding:11px 0 10px}}
/* The workbench has a language button too, and the name of the product goes before
   both: the design button shows its colours and keeps its name for a screen reader. */
@media (max-width:480px){.tongues .badge,.tongues .scheme .short{display:none}.tongues .right{gap:6px}}
@media (max-width:1000px){.lead{gap:0 22px;margin-left:16px}.d-copies .g{padding-left:16px;padding-right:12px}}
@media (prefers-reduced-motion:no-preference){.all:not([hidden]){animation:open .18s ease-out}
  @keyframes open{from{opacity:0;transform:translateY(-8px)}}}
@media (prefers-reduced-motion:reduce){.more .caret{transition:none}}
`

class WaSiteNav extends HTMLElement {
    connectedCallback() {
        // The flag beside a translated link names the ACTIVE locale, so the nav
        // must redraw when that changes: once when i18n finishes its first load,
        // and again on every switch. Rendering is therefore a method that can run
        // many times — the shadow root is created once and only its HTML is
        // replaced, because attachShadow() throws on the second call.
        if (!this._hooked) {
            this._hooked = true
            // …and when the scheme does. Re-rendering only on a click would leave
            // the button naming the old scheme whenever anything else changed it
            // — another tab, a deep link, the API — which is a label that lies.
            for (const ev of ['wa:i18n-ready', 'wa:locale-changed', 'vd:theme-changed'])
                window.addEventListener(ev, () => this.render())
            // Once for the life of the element: every design change re-renders
            // the header, and a listener per render would pile up behind it.
            document.addEventListener('click', () => { this._closeDesigns(); this._closeMore() })
        }
        this.render()
    }

    render() {
        const path = location.pathname
        /* BETA is now persistent chrome, not an opt-in attribute (claims audit
           item 7). It was on the app page only, while the home page said
           "BETA — LIVE NOW" in hero copy that scrolls away. A beta mark should
           be a small permanent statement beside the name — Gmail's treatment —
           so it defaults on and a page can only override the WORD, never remove
           the fact. */
        const badge = this.hasAttribute('badge') ? this.getAttribute('badge') : 'BETA'
        const flat = MENU.flatMap(m => Array.isArray(m) ? [m] : [[m.href, m.label], ...m.children])
        // Longest matching prefix wins, so /engineering/testing/ doesn't light
        // both Engineering and an anchor link; anchors are never "active".
        const active = flat.filter(([href]) => !href.includes('#') && path.startsWith(href))
            .sort((a, b) => b[0].length - a[0].length)[0]?.[0]
        const link = ([href, label], current) =>
            `<a href="${href}"${href === current ? ' class="active" aria-current="page"' : ''}>${label}</a>`
        const groupIsActive = g => g.href === active || g.children.some(([href]) => href === active)

        /* The active locale, if the page loaded i18n at all. Most pages do not —
           only the app does — so the fallback is English, which is the truth for
           them. The nav never assumes a language it cannot serve. */
        const api = window.__waI18n
        const here = api?.getLocale?.() || 'en-gb'
        const meta = api?.getLocales?.()?.[here]
        const flagHere = meta?.flag || '🇬🇧'
        const english = api?.getLocales?.()?.['en-gb']?.flag || '🇬🇧'

        const item = (m) => Array.isArray(m) ? link(m, active) : `
          <div class="group">
            <a href="${m.href}"${groupIsActive(m) ? ' class="active"' : ''} aria-haspopup="true">${m.label}<span class="caret">▾</span></a>
            <ul class="menu">${m.children.map(c => `<li>${link(c, active)}</li>`).join('')}</ul>
          </div>`

        // Translated pages first, each flagged with the language you are in;
        // then one marker, then everything that is English only.
        const translated = MENU.filter(m => Array.isArray(m) && TRANSLATED.has(m[0]))
        const englishOnly = MENU.filter(m => !(Array.isArray(m) && TRANSLATED.has(m[0])))
        const topLevel =
            translated.map(m => `<span class="i18n-link">${flagHere} ${item(m)}</span>`).join('') +
            `<span class="en-only" title="These pages are in English for now — the app is the part that speaks your language.">${english}</span>` +
            englishOnly.map(item).join('')

        // The panel lists everything: plain links under Product, then each group
        // with its landing page first — no page is reachable on desktop only.
        const panel = `
          <h6>Product</h6>
          ${MENU.filter(Array.isArray).map(l => link(l, active)).join('')}
          ${MENU.filter(m => !Array.isArray(m)).map(m => `
            <h6>${m.label}</h6>
            ${link([m.href, LANDING_LABEL[m.label] || 'Overview'], active)}
            ${m.children.filter(([href]) => href !== m.href && href !== '/updates/').map(l => link(l, active)).join('')}`).join('')}`

        const inEngineering = path.startsWith('/engineering/')
        const section = inEngineering
            ? ENGINEERING.filter(([href]) => path.startsWith(href)).sort((a, b) => b[0].length - a[0].length)[0]?.[0]
            : null

        // What is PAINTED decides the header, not what was chosen: the workbench
        // pins itself to Signal and must get Signal's.
        const design = document.documentElement.getAttribute('data-vd-theme')
        const trial = document.documentElement.hasAttribute('data-vd-trial')

        const root = this.shadowRoot || this.attachShadow({ mode: 'open' })
        root.innerHTML = `<style>${CSS}${trial ? TRIAL_CSS : ''}</style>
<header${trial ? ` class="trial d-${design}${this.querySelector('[slot=locale]') ? ' tongues' : ''}"` : ''}>
  <a class="skip" href="#content">Skip to the page</a>
  <div class="wrap">
    <div class="brand"><a href="/">Voice<em>Debrief</em></a>
      ${badge ? `<span class="badge">${badge}</span>` : ''}</div>
    ${trial ? `<nav class="lead" aria-label="Main">${LEAD.map(l => link(l, active)).join('')}
      <button type="button" class="more" aria-expanded="false" aria-controls="all">More<span class="caret" aria-hidden="true"></span></button></nav>`
        : `<nav class="main" aria-label="Main">${topLevel}</nav>`}
    <div class="right"><slot name="locale"></slot>${this._schemeHtml()}
      <button class="burger" aria-label="Menu" aria-expanded="false"${trial ? ' aria-controls="panel"' : ''}>☰</button></div>
  </div>
  ${trial ? `<div class="all" id="all" hidden><nav class="wrap" aria-label="More pages">${GROUPS.map((g, i) => `
    <div class="g g${i}"><p id="g${i}">${link([g.href, g.label])}</p>
      <ul aria-labelledby="g${i}">${g.children.map(c => `<li>${link(c, active)}</li>`).join('')}</ul></div>`).join('')}</nav></div>` : ''}
  <div class="panel"${trial ? ' id="panel"' : ''}><div class="wrap"><nav aria-label="All pages">${trial ? LEAD.map(([href, label]) =>
        `<a class="big${href === active ? ' active' : ''}" href="${href}"${href === active ? ' aria-current="page"' : ''}>${label}</a>`).join('') + GROUPS.map((g, i) => `
    <details class="fold f${i}" name="pages"><summary><span>${g.label}</span></summary><div>${
        link([g.href, LANDING_LABEL[g.label] || 'Overview'], active)}${
        g.children.filter(([href]) => href !== g.href).map(c => link(c, active)).join('')}</div></details>`).join('')
        + '<a class="chat" href="/#support-chat">Support chat</a>' : panel}</nav></div></div>
</header>` + (inEngineering ? `
<div class="sub">
  <div class="wrap"><span>Engine room</span>
    <nav aria-label="Engineering sections">${ENGINEERING.map(l => link(l, section)).join('')}</nav>
  </div>
</div>` : '')

        this._wireScheme(root)
        this._wireKeys(root)
        if (trial) this._wireMore(root)

        const burger = root.querySelector('.burger')
        burger.addEventListener('click', () => {
            const open = this.classList.toggle('open')
            burger.setAttribute('aria-expanded', String(open))
        })
    }
}
/* The design menu. Rendered only when vd-theme.js is present, so the nav still
   works on a page that does not load it. */
WaSiteNav.prototype._schemeHtml = function () {
    const api = window.__vdTheme
    if (!api) return ''
    const chosen = api.get(), locked = api.locked(), short = api.schemes[chosen].short
    const listed = Object.entries(api.schemes).filter(([k, m]) => m.offered || k === chosen)
    return `<div class="scheme">
  <button type="button" aria-label="Design: ${api.schemes[chosen].label}" aria-expanded="false"
     aria-controls="designs" data-scheme-toggle>
    <span class="swatch" data-swatch="${chosen}"></span>${short
        ? `<span class="full">${api.schemes[chosen].label}</span><span class="short">${short}</span>`
        : `<span>${api.schemes[chosen].label}</span>`}<span aria-hidden="true">▾</span>
  </button>
  <div class="designs" id="designs" hidden>
    <p class="ttl" id="designs-title">Choose a design</p>
    <ul aria-labelledby="designs-title">
    ${listed.map(([k, m]) => `<li><button type="button" data-scheme="${k}"
       aria-current="${k === chosen}"><span class="swatch" data-swatch="${k}"></span><span>${m.label}<span class="n">${m.note}</span></span></button></li>`).join('')}
    </ul>
    ${locked ? `<p class="locked">This page is pinned to ${api.schemes[locked].label} while the
       workbench's older components are ported. Your choice applies everywhere else.</p>` : ''}
  </div>
</div>`
}

WaSiteNav.prototype._closeDesigns = function (refocus) {
    const menu = this.shadowRoot?.querySelector('.designs')
    if (!menu || menu.hidden) return
    const toggle = this.shadowRoot.querySelector('[data-scheme-toggle]')
    menu.hidden = true
    toggle.setAttribute('aria-expanded', 'false')
    if (refocus) toggle.focus()
}

/* More, in the trial header. Opened by a press rather than by hovering: a panel
   as wide as the page must not appear because a pointer crossed the header. */
WaSiteNav.prototype._closeMore = function (refocus) {
    const all = this.shadowRoot?.querySelector('.all')
    if (!all || all.hidden) return
    const more = this.shadowRoot.querySelector('.more')
    all.hidden = true
    more.setAttribute('aria-expanded', 'false')
    if (refocus) more.focus()
}

/* For somebody using a keyboard, in every design: past the header in one press,
   and out of whatever is open with Escape. */
WaSiteNav.prototype._wireKeys = function (root) {
    root.querySelector('header').addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return
        this._closeMore(true)
        if (this.classList.contains('open')) { const b = root.querySelector('.burger'); b.click(); b.focus() }
    })
    // The page is whatever comes after the header, on every page that has one.
    root.querySelector('.skip').addEventListener('click', (e) => {
        const page = this.nextElementSibling
        if (!page) return
        e.preventDefault()
        page.setAttribute('tabindex', '-1')
        page.style.outline = 'none'          // a ring around the whole page says nothing
        page.focus()
    })
}

WaSiteNav.prototype._wireMore = function (root) {
    const more = root.querySelector('.more'), all = root.querySelector('.all')
    more.addEventListener('click', (e) => {
        e.stopPropagation()
        this._closeDesigns()
        all.hidden = !all.hidden
        more.setAttribute('aria-expanded', String(!all.hidden))
    })
    all.addEventListener('click', (e) => e.stopPropagation())
    // Following a link puts the phone's menu away: half of them stay on this page.
    root.querySelector('.panel').addEventListener('click', (e) => {
        if (e.target.closest('a') && this.classList.contains('open')) root.querySelector('.burger').click()
    })
    all.addEventListener('focusout', (e) => {
        if (e.relatedTarget && !all.contains(e.relatedTarget) && e.relatedTarget !== more) this._closeMore()
    })
}

WaSiteNav.prototype._wireScheme = function (root) {
    const api = window.__vdTheme
    const wrap = root.querySelector('.scheme')
    if (!api || !wrap) return
    const toggle = wrap.querySelector('[data-scheme-toggle]')
    const menu = wrap.querySelector('.designs')
    /* Each dot shows ITS OWN design, which means reading that design's token
       rather than the active one. A scoped attribute on a throwaway element is
       how a token from another scheme is read at all: the sheet that declares
       them does not reach inside this shadow root. */
    const faces = new Set()
    for (const sw of wrap.querySelectorAll('[data-swatch]')) {
        const probe = document.createElement('div')
        probe.setAttribute('data-vd-theme', sw.dataset.swatch)
        probe.style.cssText = 'position:absolute;visibility:hidden'
        document.body.appendChild(probe)
        const its = getComputedStyle(probe)
        sw.style.background = its.getPropertyValue('--vd-sw').trim() || 'currentColor'
        for (const name of ['--vd-font', '--vd-font-head']) faces.add(its.getPropertyValue(name).trim())
        probe.remove()
    }
    toggle.addEventListener('click', (e) => {
        e.stopPropagation()
        this._closeMore()
        menu.hidden = !menu.hidden
        toggle.setAttribute('aria-expanded', String(!menu.hidden))
        // Somebody opening this list is about to pick from it. Fetching the
        // typefaces now means a design arrives in its own, not in a stand-in
        // that is swapped a moment later. Loaded once, then cached. The sheets
        // that only one design has are switched off until then (vd-theme.js).
        if (menu.hidden) return
        for (const f of faces) if (f) document.fonts?.load(`1em ${f}`).catch(() => {})
        for (const sheet of document.querySelectorAll('link[data-design][disabled]')) fetch(sheet.href).catch(() => {})
        window.dispatchEvent(new CustomEvent('vd:designs-open'))       // the tool has looks of its own to fetch
    })
    for (const b of wrap.querySelectorAll('[data-scheme]')) {
        b.addEventListener('click', () => {
            api.set(b.dataset.scheme)      // re-renders the header, this button included
            this.shadowRoot.querySelector('[data-scheme-toggle]')?.focus()
        })
    }
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') this._closeDesigns(true) })
    // Tabbing past the last design closes the list. A null relatedTarget is a
    // click on something that takes no focus, which in Safari includes these
    // very buttons — closing on that would take the menu away mid-click.
    wrap.addEventListener('focusout', (e) => {
        if (e.relatedTarget && !wrap.contains(e.relatedTarget)) this._closeDesigns()
    })
}

customElements.define('wa-site-nav', WaSiteNav)
export { WaSiteNav }
