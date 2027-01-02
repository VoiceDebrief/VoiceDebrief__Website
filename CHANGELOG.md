# Changelog

*Part of the [project library](https://whatsapp-voice-transcription.sgraph.ai/library/) — every doc behind this product, organised by audience.*


What each version changed — captured jointly by the **Librarian** (accuracy,
cross-references) and the **Journalist** (readable account, public updates).

**How this file is maintained** (the Librarian–Journalist collaboration):
work lands on a branch with its changes described under **Unreleased**; when the
merge to `dev` is tagged by CI, the next commit renames that heading to the actual
tag. Notable versions become public posts on the site's
[Updates page](website/updates/index.html) — the changelog is the complete record,
the Updates page is the story. One entry per tag, newest first, grounded in
`git log` and [`issues/done/`](issues/done/README.md).

---

## [v0.1.37](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.36...v0.1.37) — 2 Jan 2027

**Three more designs to choose from: To scale, All talk and The machine** (issue 052).
The header's menu now lists eight: Signal, which is still the design the site opens on
and looks as it did, and seven on trial.

- **To scale.** The main page is a tape measure as long as one voice note, 2 minutes
  12 seconds, with everything the builder said printed at the second he says it. His
  debrief is the first eleven of them. A red line goes down the page in real time, to
  show where you would be if you had pressed play instead. It can be paused, and it
  waits to be started for anyone who has asked for less movement. Your own result is a
  list of bars: the recording, as long as it takes to hear, and under it each part, as
  long as it takes to read.
- **All talk.** One big mouth, and somebody's mother in it. It talks until you shut it,
  and then the four things she had to say are printed on its teeth. So with the people
  further down. While your recording is written up the mouth in the tool is talking,
  and every finished step shuts it a little. What comes back is on its teeth: each
  tab is one.
- **The machine.** The tool is an answering machine. What it has to say comes out of
  its top on paper, and everything there is to press is a button on its front. Your
  recording is the cassette, the options are switches, the red number is the most a run
  can cost, and only a red button sends anything.
- All three are whole sites, like the four before them: their own headline, worked
  example, tool, workbench, key guide and footer, and twelve pictures of their own in
  the user guide. What a run does, what it costs, where a recording goes and every
  address are the same in all of them.
- Nobody carries what they have not chosen. The stylesheet, script, typefaces and part
  of the tool that belong to one of the three are fetched when it is picked.
- When a debrief could not be written, the page said to run it again and had no button
  to do it with. Now it has one, in the four earlier trial designs as well.
- When a key is asked for on a phone, "Save key and run" is now in the window with the
  field, not below its edge. What comes after it used to start above the top of the
  window, and now starts with its first line. And somebody who reads the rest of the page
  while their recording is worked on keeps their place in it, in Safari too, where it
  used to move. All of this is for the seven on trial.
- Words that need more room have it. In a browser set to very large text, and on the
  smallest phones, the words of some buttons stuck out of them, in the four earlier trial
  designs too, and one price in Three copies ran off the screen. In the three new ones a
  page that the browser has put into another language, with longer lines, keeps every line
  in its place. At the usual size of letters the designs that were live have not moved.
- Whoever listens to the page is not told the time every second by To scale's clock, and
  hears the mother in All talk in one piece, not a word at a time.
- The checks know all eight, and the contrast check now reads the colour a drawing has
  under words that lie on it. Each design has promises of its own to keep: a bar is as
  long as it says, a mouth is shut with a button, and no button that isn't red sends
  anything.

For developers: `vd-workflow` v0.1.6 takes a design's own way of setting the tool out
from a module beside it (`scale.js`, `talk.js`, `machine.js`). `vd-mouth`, `vd-tape`
and `vd-digits` v0.1.0 are the drawings, `wa-site-nav` v0.1.17 and `vd-footer` v0.1.1
the header and the footer, which used to be kept in memory after every change of design.
The five designs that were live were compared with v0.1.36 picture by picture, 22 pages
and 15 states of the tool and the workbench at two sizes: but for that one button they
look the same.

---

## [v0.1.36](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.35...v0.1.36) — 1 Jan 2027

**A fifth design to choose from: Boil it down** (issue 052). It is on trial, like
Marked up, Three copies and The reply. Signal is still the design the site opens
on, and looks as it did.

- The first screen boils a friend's voice note down while you watch: every word,
  then the debrief, then the point. Drag the slider back and the words return.
  Nothing in the note is rewritten, the count under it is of the words that are
  there, and it says that the note is scripted.
- Size is the only thing that stresses anything, and the red gets stronger as the
  words get fewer. Nothing is boxed in or highlighted to make it stand out.
- The tool is a sentence: "Write up a recording in English, with a translation if
  need be, without an infographic, for at most 8.7p." The underlined words are the
  options, and the price changes with them.
- Your own result comes back on the same slider, and opens at the point. The point
  is the sentence the debrief already ends on, with the list of what there is to do.
  What we ask of the AI model has not changed, so your own words do not shrink one by
  one as the example's do: the slider steps between three texts.
- Every other page follows: the workbench, the key guide, the tools, and the user
  guide, with pictures taken in this design.

**Repaired in Marked up, Three copies and The reply.** Some outlines had gone
missing: the dashed one around the drop area on Extract audio, and those on the
concepts page. A button that is switched off had lost its grey ground. The name of
the pages' line colour had been used for a width. A test now fails if a design does
that again.

In the user guide of the designs on trial, the caption under a finished result now
says "The short version comes first, and every word is one click away", which is true
in all four of them.

**Internal.** `vd-boil` v0.1.0 is the note that boils down, `vd-workflow` v0.1.5 the
sentence and the slider, `wa-site-nav` v0.1.16 the header. `wa-result-card` v0.1.4,
`wa-facts-card` v0.1.1 and `wa-key-panel` v0.1.6 can be reached with `::part()`.
Every check that ran in four designs runs in five, with four journeys through the
tool that only this design needs, and five tests that hold `vd-boil` to its rules.

## [v0.1.35](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.34...v0.1.35) — 30 Dec 2026

**Repairs, in every design including Signal** (issue 052). In Signal the home page
looks as it did, with one line more at the end of a run: what it cost.

- **Infographics can be drawn again.** OpenRouter withdrew the preview model this
  site asked for on 28 December; its released version has taken its place. A check
  now compares every model the site uses with OpenRouter's list once a day, and
  opens an issue when one is gone or has less than sixty days left.
- **A second recording's debrief is written from that recording alone.** It used
  to be written from every recording of the visit, so one person's conversation
  could turn up in another's debrief.
- **Stop stops.** A run stopped while its debrief was being written went on to
  draw the infographic, and to charge for it. One stopped right after Run was not
  stopped at all.
- **A run says what it cost, all of it.** The workbench counted the transcription
  alone, and the home page showed no cost at all.
- After OpenRouter refuses a key, "Try again" asks for the key. It used to send
  the same one again.
- "The last result is already there" is true: the workbench opens with the run
  that was made on the home page, and what it cost.
- Nothing heard in a recording is said, instead of being written up.
- Text to speech has moved to `google/gemini-3.8-flash-tts`. The model it used is
  switched off on 20 January. There are still six voices, with new names; the old
  names still work in scripts. A saved file now knows its own length, and an error
  keeps what was typed.
- Two tool pages, extract audio and text to speech, fit a phone's screen.
- For people using a keyboard: a link past the header on every page, Escape
  closes the phone's menu and the support chat, and the arrow keys move between
  the results.
- The Portuguese, Brazilian and American pages say which language they are in.
  They announced themselves as British English, so a screen reader read
  Portuguese aloud with English pronunciation.
- A tab icon, and a picture when the site's address is shared.
- In the workbench: the language button can be read (its letters were white on
  white); the drop zone opens with Enter and Space; it no longer says a key is
  saved when there is none; the Tab key skips the three side panes while they are
  closed, and Escape closes one that is open; when a run ends without its summary,
  the page says so.
- The updates and the version list no longer show stray asterisks where a bold
  sentence had a word in italics.
- Starting another recording in the workbench, or its sample, clears what the last
  one left there.
- If part of the tool did not load, it says so whenever a button needs it. It could
  wait for ever.
- In Safari: a result, or the sound taken out of a video, reaches the workbench from
  a private window too, and the three tabs at the side are no longer upside down.
- A result that the browser had no room to keep is no longer reported as carried
  over to the workbench.
- Text to speech shows its player once there is something to play.
- A wide table can be scrolled with the keyboard.

**The three designs on trial.** They now carry the whole redesign plan: the top
menu, the tool and what happens to a result; a home page of their own; and every
other page. In Signal the other pages are what they were.

- Each has its own headline, and an example beside it of one voice note becoming
  a debrief and a picture. Further down, a topic can be picked and followed from
  what was said to where it is drawn.
- The home page then says how it works in three steps, which recordings it reads
  and where to find them, the most a run can cost, where a recording goes and
  what we do not know about that, and what the workbench adds. The footer lists
  every part of the site.
- Every button that leads to the tool does its job when it gets there: it asks for
  a recording, or starts the sample. A result that is still on screen is kept.
- On a phone the headline comes first, then the example, the sample's button and
  the statement about where a recording goes, all on the first screen.
- Claims we have no evidence for are gone from the three: that a chat app shares
  "straight into this page", that AMR files work, that "nothing of it remains
  anywhere", that the prices were "measured on real runs". The prices, the time it
  takes to get a key and "if your device can produce an audio file, this will read
  it" keep their wording until somebody has measured them.
- The top menu shows How it works, What it costs, Workbench and More. More opens
  Library, Tools, News and Engineering, with the pages they had; three that were
  listed twice under different names are listed once. On a phone they are rows
  that unfold.
- The infographic is off until somebody ticks it. The price is in pence, and
  changes with what is ticked.
- A file that is not a recording is refused where it was added, before a key is
  asked for. A key is checked before the recording is sent, and one that is
  refused can be corrected on the spot.
- Every result can be copied or saved, one at a time or all of them in one .zip,
  and opened in the workbench. An infographic can be asked for afterwards, with
  its price on the button, and one that fails can be tried again.
- The support chat is fetched when somebody opens it. It says that messages go to
  an outside AI service.
- Every page has the same kind of heading, the same footer, which lists the whole
  site, and larger text. A wide table stays in its column on a phone.
- The workbench follows the design as well. It says where the recording goes next
  to where you drop it, in all four languages.
- The user guide begins on the main page, where most people use the tool, and then
  goes through the workbench. Its pictures are of the design you are reading it in.
- The key guide opens in a tab of its own, says what a key costs to set up and how
  to cap it, and leads back to the recording that was waiting for it.
- The videos have covers of our own and names in today's words. Nothing is asked
  of YouTube until somebody presses play, covers included.
- The updates show the latest ten and fold the older months.
- About and contact, a new page: who makes this, how to reach us, and what the
  main outside services receive. It is in the menu of the three, and in no other.
- A page that is not there says what to try instead.
- Nothing moves while a page loads.

**Internal.** Two new checks before every release: `home-journeys.test.mjs` walks
the tool from arrival to a saved file in all four designs, with a scripted
OpenRouter that refuses, fails and dawdles; `pages.test.mjs` opens every page in
every design and measures that it fits a phone, that its text stands out from what
is behind it, and that nothing jumps when its scripts and typefaces arrive late.
The shared look of the other pages is one sheet, `page-designs.css`, and the footer
one component, `vd-footer` v0.1.0. `wa-site-nav` v0.1.15, `vd-workflow` v0.1.4,
`wa-key-panel` and `wa-locale-picker` v0.1.5, `wa-debug-panel` v0.1.4,
`wa-chat-panel` and `wa-drop-zone` v0.1.3, `wa-flow-panel` v0.1.2. A page can
hold two sets of words, today's and the three designs' (`<vd-words>` in
`vd-theme.js`); the prices, the size limit and the quotations in the second are
checked against the workflow, the tool and the scripted demo. The unit tests run one
file at a time, because some change the site's files for a moment while others read
them.

## [v0.1.34](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.33...v0.1.34) — 29 Dec 2026

- **Three candidate designs for the home page, chosen from the header** (issue
  052). The header's colour button is now a design button. Its menu lists Signal,
  which is today's design and still the default, and three on trial: Marked up,
  Three copies and The reply. All four carry the same words and run the same
  tool. The three candidates add one thing, a worked example of a voice note
  becoming a written debrief and a picture, and its first line says that it is
  scripted. Other pages follow the chosen design's colours and header; the
  workbench stays on Signal.
- While the trial runs, Night, Paper, Blueprint and Ember are off the menu. They
  are not deleted, and anybody who had already chosen one keeps it.
- Every page: no more sideways scrolling in windows about 860 to 1,010 pixels
  wide. The closed Engineering menu was hanging over the right-hand edge.
- Every page: in a browser that refuses to store the choice, the header button now
  names the design on screen. It used to go on saying Signal.
- Internal: the v0.1.33 release record written — `content/versions/v0.1.33.md`
  was missing, blocking dev from deploying.

## [v0.1.33](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.32...v0.1.33) — 4 Dec 2026

- Home page: support chat button restyled (round chat-bubble launcher, keyboard accessible).

## [v0.1.32](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.31...v0.1.32) — 4 Dec 2026

- Home page: support chat — a chat button at the bottom right opens a support chat window for questions about how VoiceDebrief works, what it costs and how to get started. Home page only; `/app/` and the tools pages are unchanged.
- Internal: the v0.1.31 release record written — `content/versions/v0.1.31.md` was missing, blocking dev from deploying. v0.1.31 itself shipped no user-visible change.

## [v0.1.31](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.30...v0.1.31) — 7 Sep 2026

- Internal: the v0.1.30 release record written — `content/versions/v0.1.30.md` was missing, blocking dev from deploying. v0.1.30 itself shipped no user-visible change. Nothing user-visible shipped in this tag either.

## [v0.1.30](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.29...v0.1.30) — 7 Sep 2026

- Internal: the v0.1.29 release record written — `content/versions/v0.1.29.md` was missing, blocking dev from deploying. v0.1.29 itself shipped no user-visible change. Nothing user-visible shipped in this tag either.

## [v0.1.29](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.28...v0.1.29) — 26 Aug 2026

- Internal: the v0.1.27 and v0.1.28 release records restored — `content/versions/v0.1.27.md` had been deleted directly on GitHub, blocking dev from deploying. Nothing user-visible shipped in this tag itself.

## [v0.1.28](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.27...v0.1.28) — 26 Aug 2026

- **[/tools/transcribe-media/](website/tools/transcribe-media/)** sends its
  requests to a Cloudflare Worker proxy (`voicedebrief-proxy.joeybota.workers.dev`)
  instead of `n8n.itwithus.com` directly — same paths, domain only. `manifest.json`
  and the reality doc still name the backend exception; the backend host itself
  is no longer named on the page or in the client code.

## [v0.1.27](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.26...v0.1.27) — 26 Aug 2026

- **[/tools/transcribe-media/](website/tools/transcribe-media/)** drops the
  on-page notes about running through a third-party transcription service and
  about its JS API. Nothing about how the tool works changed: it still runs
  through `n8n.itwithus.com` and still publishes `window.__tool` the same way
  — both remain documented in `manifest.json` and the reality doc, just not
  on the page itself.

## [v0.1.26](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.25...v0.1.26) — 14 Aug 2026

- **A podcast episode or a YouTube link in, a transcript and a short analysis
  out** — the third tool, **[/tools/transcribe-media/](website/tools/transcribe-media/)**,
  integrated from a standalone prototype onto the site's own design tokens,
  nav and page shell. It is the one deliberate exception to "no backend": a
  podcast feed/episode and a YouTube transcript cannot be fetched from this
  origin (neither host sends CORS headers for us), so the fetch and the
  speech-to-text run behind `n8n.itwithus.com` instead of the caller's own
  OpenRouter key — no key involved and nothing billed either way, documented
  in `window.__toolStatus.backend`. Publishes `window.__tool` synchronously
  like the other two tools (`transcribe`, `detect`, `getSteps`, `getLast`,
  `saveLast`). `wa-site-nav` **v0.1.13** adds the Tools submenu entry.

- **A video goes in, a transcript comes out (issue 065, Dinis)** — the second
  tool: **[/tools/extract-audio/](website/tools/extract-audio/)** pulls the
  soundtrack out of an `.mp4`, `.mov` or `.webm` and hands it to the app. FFmpeg
  runs as **WebAssembly in your own tab**, so a 400 MB film is not uploaded
  anywhere — there is no server here to upload it to — and it is the first tool
  on this site that **costs nothing**: no key, no model, no spend. The first
  extraction fetches ~32 MB of FFmpeg core on demand; opening the page fetches
  none of it.

  **The capability brief was verified rather than believed**, which mattered
  twice. It calls Opus-in-WebM "rare" — it is not: phone and WhatsApp video is
  AAC and copies losslessly, but **every screen recording** is Opus in WebM,
  which cannot be copied into an `.m4a`. The underlying module reports that as
  *"the file may not contain an audio stream"*, which is false and sends people
  hunting for a fault in their file; this tool catches it, re-encodes to AAC and
  says so. And the FFmpeg core is hardcoded to `unpkg.com` with no override, so
  that origin is allowed **on this one page** — a deliberate, recorded AppSec
  decision (it receives nothing: no key exists, and the video never leaves the
  tab).

  **Continuing in the app takes one click.** `shared/handoff.js` is a
  single-slot, same-origin IndexedDB baton: the tool stashes the audio, the app
  takes it exactly once on arrival and says who sent it. A Blob cannot travel in
  a URL and base64 in sessionStorage would blow its quota, so this is also the
  only route that keeps the promise that audio never leaves the browser. **No URL
  parameter is involved** — issue 041's rule holds, because nothing here switches
  on a link. Two bugs were found building it: the pickup was first placed after
  the engine boot (making a local capability depend on a remote origin — issue
  064's lesson, immediately), and the FFmpeg instance was cached in a way that
  could outlive its module. Eight browser tests, no download and no network.
- **Extracting audio from a video works again (issue 065)** — it was failing
  before it started: the browser refused to create FFmpeg's worker, so the 32 MB
  core was never even requested. The worker is built as a blob (FFmpeg's own is
  on a CDN, and browsers refuse cross-origin workers outright), and a blob worker
  inherits the page's security policy — which allowed the CDN for scripts and
  fetches but not for workers. One origin, in one more place. And the drop zone
  now gives way to the video you chose, with a **Change** button to pick another;
  picking the same file twice in a row works too, which it did not before.

- **How the browser does the work, written down (Dinis)** — a new engineering
  page, **[/engineering/wasm/](website/engineering/wasm/index.html)**, explains
  the extract-audio tool end to end: the nine steps from pressing the button to
  the `.m4a`, why FFmpeg-as-WebAssembly is what makes a product with no backend
  able to do real work (nothing to upload, nothing to pay, nothing to secure,
  nothing to keep running), and — because a page that only lists the upside is
  marketing — **what it costs**: 32 MB once, the tab's memory, single-threaded
  without cross-origin isolation, and a CDN inside the CSP. It states plainly
  that **transcription is not local**. The two failures this design produced are
  written up as receipts, both the same shape: asserting the thing that was
  supposed to cause an effect instead of the effect itself.

- **The Library menu goes to pages again (Dinis, from QA)** — three of its five
  entries were home-page fragments, so "How it works" scrolled the page you were
  already on rather than opening anything. Each is now the page that owns the
  subject: **How it works → the user guide**, which CI rebuilds every deploy from
  screenshots a passing test took of that same build; *How the browser does the
  work* → the new WebAssembly page; *Where your audio goes* → the security
  posture; *Getting the audio* → the extract-audio tool. The home page keeps
  every one of those ids — they are published addresses — and a new unit test
  fails the build if any menu entry names a page that is not on disk.
  (`wa-site-nav` v0.1.12.)

- **The next steps on the extract-audio page wait for a result (Dinis)** — the
  player, *Transcribe this in VoiceDebrief* and *Download the .m4a* were on
  screen from page load, offering actions with nothing to act on. `hidden` was
  set correctly the whole time: it is a user-agent rule, and any author rule that
  sets `display` outranks it, which `#out{display:flex}` quietly did. Fixed
  page-wide, and the buttons now ship disabled so a keyboard cannot reach them
  either. The test that guards it asks what the browser **paints** — its first
  version consulted the attribute and passed against the broken page.

- **The infographic fits the tab it is drawn in (Dinis, from QA)** — the image
  model returns something 1024px or wider and it ran straight out of the panel.
  The mount is light DOM slotted into the shadow tree, and `::slotted()` reaches
  the slotted node but nothing inside it, so the component's own `max-width`
  never touched the image. One rule on the page that owns the mount; the test
  measures a 1600px drawing against the pane it sits in.

- **The infographic actually draws now, and you can watch it (issue 060)** — it
  never ran on the home page, and the reason was one line: the page handed the
  renderer a container that was never attached to the document, so the element
  inside it never came alive, never called anything, and the step sat there. It
  now draws into its own tab, which appears as soon as you ask for an infographic
  rather than when one arrives — an image model takes a minute or so, and the
  debrief and transcript are readable while it works.
  Two smaller things from the same report: the home page's version stamp was an
  inline script that its own security policy blocked, which is now fixed and
  guarded by a test; and the 404s in the console are OpenRouter's billing record
  not being queryable for a couple of seconds after a call. Those are expected,
  capped at two attempts, and reported as "cost unknown" rather than as zero.

- **A running pass now shows its work, and can be stopped (issue 060)** — from
  QA: a step sat spinning while a later one had already finished, and there was
  no way out of it. The panel was keeping its own list of steps and advancing it
  by guessing, which cannot see a step that was *skipped* — translation, when the
  recording is already in your language — or one that failed and was carried
  past. It now renders the workflow's own trace, so every step says what happened
  to it and why. Each artefact appears the moment it exists, so the transcript is
  readable while the infographic is still drawing; that wait is 60–90 seconds and
  was most of what "hung" meant. There is a **Stop this pass** button, a running
  clock on the step in progress, and — on every finished run — a folded **What
  ran** record that opens itself when something did not go cleanly.
- **Five colour schemes, switchable from the header** — Signal (light, the
  default), Night, Paper, Blueprint and Ember, remembered per browser. The
  workbench stays light for now and says so in the picker: its older components
  still read colour through a compatibility layer where one name means two
  different things, which is invisible in a light scheme and unreadable in a dark
  one. That comes off a component at a time.

- **The workflow is on the home page (issue 060)** — the first thing the brief
  asked for. Drop a recording on the landing page, choose whether you want it
  translated and whether you want an infographic, read the most it can cost, and
  run it. It is the same pass the workbench runs, from the same modules, and the
  test proves it by matching the execution trace rather than by looking at the
  screen. You are asked for a key when you press run and not before; the
  statement about where your audio goes is welded to the panel, on screen without
  scrolling, and deliberately not dressed as a warning.
  Building it turned up two bugs worth naming. The workflow declaration was
  fetched relative to the *page*, so it worked from `/app/` and 404'd from the
  home page — prompts and declaration now resolve against the module that reads
  them. And a scripted demo result appeared with no DEMO stamp on it, which is
  the single thing that feature must never do; the stamp is now at the top of the
  panel and the test presses the actual button rather than calling the API behind
  it.

- **The home page is now the redesign, and so is every header (issue 060)** —
  the layout landed, not just the colour. The hero puts the panel beside the
  headline on a desktop and *first* on a phone, because the recording is the
  point and the explanation is second. Below it: how a recording gets out of six
  different apps and devices, what the workbench does that this page deliberately
  does not, and three real cost figures. The header is page-coloured with a
  hairline instead of a navy bar, and the wordmark is type only — no image to go
  stale, and it survives all five colour schemes. The `/app/` surface is now
  called the **Workbench**; its address does not change.
  Rewriting the sections broke four published `#anchor` links, and that is a kind
  of dead link that **returns 200** — the page answers, the browser just does not
  scroll, and no link checker can see it. The old anchors are kept alive on the
  sections that now do their job, and a new test asserts that every same-page
  anchor on the site points at something that exists.

- **The design starts shipping: colour is now one file (issue 060)** — the site's
  palette moved to the design pack's system. `website/vd-tokens.css` holds five
  schemes and derives from them every colour name the components and pages
  already read, so one file repaints everything — including inside eight shadow
  roots. The green moved off Meta's `#25d366` to `#0E9E72`: same family, cooler,
  and dark enough to be legible as text on white. Switching scheme is one
  attribute on `<html>`; the four draft schemes are declared and gated but not
  offered to anyone yet.
  The rule the design asked for — *no colour arrives outside the tokens file* —
  is now a build failure rather than a note, and each of the gate's four rules
  is broken on purpose in a test. Writing those tests found two holes in the
  gate: it skipped any CSS block whose last declaration omitted a semicolon, and
  it checked whether a page *mentioned* the tokens file rather than whether it
  linked it — which is how the home page shipped un-themed while the check
  reported it fine.
  The site still has its old shape: this step changed colour and nothing else,
  and the seven screenshot baselines moved 0.2–3.5% with no geometry change on
  any of them, which is the proof.

- **The record was three releases behind, and now it cannot be (Dinis, spotted)**
  — "the versions files doesn't seem to be in sync". The `version` file was fine:
  it is CI-owned, only `dev`/`main` bump it, and a push to `qa` never touches it,
  so `v0.1.25` on every branch was correct. QA was fine too — the confusing part
  is that a QA build is stamped `<next>-qa.<sha>`, so it advertises a version
  number that does not exist as a tag yet. What was actually wrong was the public
  record: **CHANGELOG had no heading for v0.1.23, v0.1.24 or v0.1.25**, so 34
  entries describing work that had already shipped still read as *Unreleased*;
  and **`/versions/` listed nothing for v0.1.25** while production was serving
  exactly that. Each entry has been placed against the release that actually
  contains it — determined per entry by finding the commit that introduced it and
  testing it against each tag with `merge-base --is-ancestor`, not by memory — and
  v0.1.25 now has its page. **Two new gates** make the drift impossible to repeat
  quietly: the release named by the `version` file must be published on
  `/versions/`, and every published version must have its CHANGELOG heading. Both
  are file-only on purpose — CI checks out shallow, so a tag-based check would
  pass by knowing nothing.

- **An agent could not find the JS API, and it was right (issue 064)** — an
  external diagnostic reported `window.__tool` as `undefined` after a normal load
  of the text-to-speech tool. Reproducing it against the deployed bytes with the
  engine origin routed two ways gave the measurement: **1860 ms** to appear when
  that origin is reachable — *after* `readyState` reaches `complete`, so every
  natural check loses a race — and **never** when it is blocked, which is the
  normal condition for a sandboxed agent browser allowed to reach only the page
  it navigated to. `publishApi()` was `async` and awaited `sg-tool-api.js` from a
  second origin **before publishing anything**, so the advertised entry point
  inherited a CDN's availability for no capability gained: four of the seven
  actions never touch that origin. Worse, the failure was a `console.warn` inside
  a `.catch()` — invisible to a caller reading console errors, which is why the
  report could only offer hypotheses.

  The API is now published **synchronously** during module evaluation, from a
  local implementation of all seven actions; the shared `SgToolApi` still loads
  and takes over the same name as an upgrade, both driven from one `ACTIONS` list
  so there is no second definition to drift. `window.__toolStatus` always exists
  and names the mode and any engine error, and the page says it in a visible
  line. The rule this leaves behind, for every tool that follows: **an
  agent-facing API must be at least as available as the UI beside it**, and
  readiness must be state you can query, not an event you had to be listening
  for.

- **The domain moved, and 39 files were still naming the old one (issue 060)** —
  `voicedebrief.ai` / `qa.voicedebrief.ai` are live, and the old hosts have **no
  DNS at all**: not a redirect, not a 404, nothing resolves. The rename pass had
  swept the brand but not the address, which left every absolute URL on the site
  pointing at a host that cannot answer — `llms.txt` (the file we require to
  resolve on the deployed estates), `sitemap.xml`, the `Sitemap:` line in
  `robots.txt`, every canonical tag and `og:url`, the `hreflang` alternates, the
  skills documents an agent reads, and — the one that actually broke for readers —
  **every `<link>` in the RSS feed**, so following any of the 24 posts led nowhere.
  Swept across the published surface, its generators, the page templates and
  live-QA's default `LIVE_URL`. Not swept: the dated record (`library/`, `team/`
  reviews and debriefs, `issues/done/`, this file's own history) — those say what
  was true when they were written, and rewriting history is not a link fix.

- **A Tools section, and the voice pane becomes a tool (issue 064, Dinis)** — the
  🎙 pane shipped on `/updates/` yesterday did its job so well that it was
  obviously in the wrong place: a general capability bolted to one page,
  reachable only by readers of the news. It is now **`/tools/text-to-speech/`**,
  the first entry in a new **`/tools/`** section, and `wa-voice-panel` is
  retired — two implementations of one thing is how a codebase starts lying.
  The section page says what a tool here has to be (one job one page, no
  backend, the caller's own key, an API and not just a UI, honest about cost),
  so the next one has a shape to fit. `wa-site-nav` **v0.1.8** adds *Tools ▾*.
  The tool's own page states the **whole workflow** with nothing hidden: your
  text stays local until you press the button, the module loads on first use, one
  HTTPS call to OpenRouter at `openai/gpt-audio`, and the cost read back from the
  generation id rather than estimated.

  The part that makes it more than a page move: it **publishes `window.__tool`**
  — the same SgToolApi primitive the app does, with a manifest and a skills
  document — so a Playwright script or any browser-driving agent can make audio
  with no UI at all: `synthesize`, `getVoices`, `setApiKey`, `hasApiKey`,
  `getLastAudio`, `saveLastAudio`, `newsScriptFor`. Audio crosses as **base64**,
  because a Blob does not survive `page.evaluate`; `saveLastAudio` covers the
  other case by triggering a real download Playwright captures. One `speak()`
  serves both the button and the API, so there is no "API version" to drift from
  what a human gets. Six browser tests, 30 assertions, **no key, no network, no
  spend** — and verified beyond the suite against the real `sg-tool-api` bytes in
  a headless browser, down to the captured download. The page's bootstrap is a
  **file**, not an inline module, because CI's cache-buster cannot stamp an
  import written inline in HTML — the trap issue 026 recorded and issue 050 found
  again. The publishing half of issue 062 (a `## Spoken` script in the markdown,
  MP3, the RSS enclosure, a player on the post) is still open, but it now has an
  authoring tool an agent can drive.

- **Go live honestly: the claims pass (issue 060)** — Claude Design's audit found
  thirteen claims on the site that were not true. All thirteen are fixed, and the
  three that mattered most were fixed by deleting something rather than rewording
  it. **The privacy chips are gone**: two of the three modes had never been built,
  and a privacy *selector* promises a control we do not have. In their place is a
  plain statement — your audio and its transcript go to OpenRouter, which passes
  them to a model provider we neither choose nor know — placed where a file could
  still leave the device, and deliberately not styled as a warning, because framing
  integrity as a hazard invites the reader to dismiss it. **The pricing claims are
  gone**: no plan, no credit, no card; we add no margin and we do not set the price.
  **The phantom "analysis" artefact is gone** from the hero, the pipeline diagram
  and the cards, along with "it works every time", "in seconds", "browser or app"
  and "your credits stay with you". An LLM caveat now appears *with* the transcript,
  never before the thing it qualifies exists, and BETA is persistent chrome beside
  the name instead of hero copy that scrolls away.

- **You are no longer asked for a key before you have seen anything** — the app's
  first screen was a password field for an account most visitors did not have. Now
  a stranger can load a recording, choose a translation and an infographic, and read
  the quoted maximum without meeting one; pressing Transcribe asks for the key, and
  the pass carries on by itself once it is saved. **`/openrouter-key/`** is the page
  that gets someone from nothing to a working key in five steps, with *set a spend
  limit* called out as the one that matters — reachable from the key panel itself,
  the nav, the home page and the footer.

- **VoiceDebrief** — the rename is complete on every page the site serves. WhatsApp
  is one of several ways audio arrives here, so the home page now names six of them
  (chat voice messages, iPhone Voice Memos, Android recorders, meeting exports,
  dictaphones, anything else) with the Meta non-affiliation line beside them.

- **Two gates that were not running now run.** `demo.test.mjs` — the test that
  proves the keyless demo touches no network — had been written and never added to
  a workflow. And the locale gate only walked `website/app`, so a `data-i18n` key
  added to a component template was unchecked, even though components localise
  their own shadow DOM through the same call.
- The concept scheme lost its privacy-mode scheme (11 concepts, 2 schemes). The
  English pass had marked two of those chips `decide`; the sign-off deleted the
  control rather than relabelling it, and `_resolved` in `concepts.json` records
  that a review reached a verdict which was then overtaken by a better answer.

- **See it work without a key, and a setup step that finishes (issue 064, Dinis)** —
  a **demo path**: one button runs a full pass with no OpenRouter key, no account
  and no request. The decision that makes it worth trusting is that it does **not
  simulate the product — it runs it**: the declared workflow, the executor shape,
  the wa:* stream, the trace, the budget accounting and every card are the
  production ones, and only the model answers are substituted. A demo that drifts
  from the product would lie first about the thing it exists to show. Its test sets
  no key and **aborts** any OpenRouter request rather than mocking it, so reaching
  the network fails the build instead of quietly costing somebody money. The
  infographic is deliberately not faked — a canned picture of someone else's data
  would be the most misleading thing on the page — so that step degrades with a
  reason, which demonstrates the product's real degrade behaviour.

  And `wa-key-panel` v0.1.3 **collapses once a key is saved**: one quiet line with a
  *change* control, instead of a full labelled form with an empty input greeting
  everybody who had already done it. A rejected key reopens the form, because
  collapsing on failure hides the problem behind a tick saying everything is fine.

  Three bugs came from one cause and are worth recording: the demo button borrowed
  the `.sample-chip` class for its styling, and three separate things selected on
  that class — the sample loader (which fetched `undefined` and painted *"that
  doesn't look like an audio file"* over the demo), a test count, and a screenshot
  journey. All now qualify on `[data-sample]` — what a sample chip *is* rather than
  how it looks. A styling class had quietly become an API.

## [v0.1.25](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.24...v0.1.25) — 12 Aug 2026

- **The Updates can read themselves aloud (issue 062, Dinis's steer)** — a 🎙
  side pane on `/updates/`, in the family of the chat, debug and flow panes:
  pick a post, edit the news-style script it pre-fills, pick a voice, hear it,
  download the `.wav`. Starting with a panel rather than the pipeline the brief
  described **dissolved three of its four blockers**: no CI secret (the key is
  already in the browser under the same name the app uses), no committed audio
  and no ffmpeg (you download only what is worth keeping, so WAV's 2.9 MB/min
  never has to be solved), and no vendoring — Node cannot import an https URL
  but a browser can, so the TTS module loads straight from the engine origin.
  It also answers what a pipeline could not: whether the voice sounds right.
  The pane reports the **real** cost by looking the generation up rather than
  repeating "a fraction of a penny"; it is dependency-free and imports the TTS
  module only on first synthesis, so a reader who never opens it fetches
  nothing. Four browser tests, 16 assertions, **no key, no network and no
  spend** — `panel.synthesize` is an injectable seam, the same shape as the
  module's own `fetchImpl`. Publishing (scripts in the markdown, MP3, an RSS
  enclosure) is still open.

- **Brief: the Updates, read aloud (issue 062, Dinis)** — a tool that turns voice
  notes into writing, publishing its own news as voice notes. The brief is
  grounded against the **real** TTS module rather than its capabilities doc, and
  three findings change the implementation: the module **403s** at
  `tools.sgraph.ai` and serves 200 from `dev.tools.sgraph.ai` (the origin we
  already pin); **Node cannot import from an https URL**, so the doc's headless
  example fails as written and the module must be vendored rather than eval'd
  from the network into a process holding an API key; and there is **no ffmpeg**
  here, while WAV runs ~2.9 MB/min — so the encode step has to be explicit and
  fail loudly. Proposes the **Journalist writing a `## Spoken` script** in the
  post (the news style comes from the script, and words a synthetic voice says in
  our name should be reviewed in the diff), a **deliberate** generator with a
  declared USD ceiling and a hash-skip so nothing is re-synthesised or re-spent,
  an RSS `<enclosure>` that turns the feed into a podcast, a plain statement that
  the voice is synthetic, and a scripted-`fetchImpl` test that proves the pipeline
  with **no key and no spend**. Nothing built; four decisions are Dinis's.

- **The pass reads the note before deciding what to do with it (issue 061, Dinis)** —
  a **classify** step between transcribe and translate, on every pass. It returns
  typed metadata — detected language, topics, register, mood, urgency and safety
  signals — shown in a new card above the transcript, and it earns its place by
  deciding whether translation needs to happen at all. An English note for an
  English reader now **spends $0.0015 against a $0.11 quote** instead of paying to
  translate itself.

  **The state machine gains a `facts` namespace, and the quote stays honest.**
  `when` accepted `options.<flag>` only, because the price on screen must be
  knowable before the run — and a detected language is not. A transition may now
  declare `when: "facts.x"` alongside `quoteWhen: "options.y"`: the ceiling assumes
  every discoverable branch is taken, and the run then declines work that turns out
  unnecessary. A pass may spend **less** than quoted, never more. Two invariants sit
  in the runner rather than in convention — **a fact may never add a step**, and **a
  degrading step may still declare facts** (classify attaches
  `needsTranslation: true` to its own failure, because `undefined` reads as false
  and that is the dangerous direction).

  **The classifier is a trust boundary and is written as one.** It reads whatever a
  stranger said into their phone, so every value resolves to an allowlist key,
  nothing it returns is ever put back into a prompt — interpolating a topic would let
  a voice note write our instructions — and *unsure means do the work*. The safety
  signals include prompt injection, credentials spoken aloud, and the
  financial-request-plus-urgency-pressure pairing that is the shape of most
  voice-note fraud. The card labels them **observations, not a security check**,
  because the classifier reads the same untrusted text as everything else and can be
  talked out of reporting.

## [v0.1.24](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.23...v0.1.24) — 10 Aug 2026

- **Two briefs were in the repo and invisible on the site (Dinis, 404)** — the
  go-live design brief and the semantic-graphs pack were both added to
  `library/` and to the repo's own index, and neither reached
  `website/library/index.html`, which is the page a visitor actually sees. Both
  now have cards there. The rule already existed in CLAUDE.md — the Library page
  is the doc front door — and it failed twice in one day, so it is now a test:
  every folder under `library/briefs/` must be linked from the public page and
  from the repo index, and every link must name a branch that publishes (`dev`
  or `qa` — a `tree/dev` link 404s from the QA estate until the branch merges,
  which live-QA caught once already). It found a third gap on its first run: the
  naming brief had never been added to the repo index either.

- **The design candidates are live and clickable (issue 059, Dinis)** — `/design/`
  is an A/B hub linking **seven runnable pages**: three themes (Studio, Console,
  Card) and four culture packs (en-gb, en-us, pt-pt, pt-br, plus a side-by-side
  comparison matrix). Every one runs the real flow with **no key needed** —
  scripted fixtures at realistic speed — and the identical code path once a key
  is saved. The hand-off `.dc.html` files are published **byte-identical**, on a
  small runtime that lives only under `/design/`; the product itself stays
  framework-free, and an arm that wins gets ported properly. Building it found
  two real bugs: the culture pack's comparison matrix — the best idea in the
  pack — was **invisible**, because `<sc-for>` inside a `<table>` is ejected by
  the HTML parser's foster-parenting rules (the runtime now parses the template
  as XML); and the hub's "compare all four" link named a state key that does not
  exist, which fails silently. `tests/design/render-check.mjs` drives every
  prototype through a real demo pass and checks every hub link, in both
  pipelines. Every variant also carries a top banner back to the hub (plus
  quick links to the other candidates) — injected by the runtime, in a shadow
  root so no theme's global link styling repaints it. **Findable from the site**
  (Dinis: "is there a link and explanation?" — there was not, only in `llms.txt`):
  the nav gains *Engineering ▾ → Design candidates* (`wa-site-nav` v0.1.7), the
  Engineering hub explains both families and what each is testing, the Library page
  links the briefs to the running thing, and live-QA fetches the hub every deploy.

- **Go-live design brief: VoiceDebrief for WhatsApp (issue 060)** —
  `library/briefs/go-live/`: a brief for Claude Design covering the home page
  rebuild. Five requirements — put **the workflow on the home page** (the tool's
  virtue is having no setup, and a "Try the beta →" button currently hides that);
  **delete the three privacy chips** and replace them with a plain statement that
  audio and transcripts go to OpenRouter, which routes them to a provider we cannot
  name and do not control (two of the three chips do not exist, and shipping a
  privacy *selector* implies a control we do not have); a **Gmail-style beta mark**
  and an **LLM caveat** placed where it is honest rather than decorative; a page
  explaining **how to get an OpenRouter key**, reachable from the key field itself;
  and the **rename**. It also asks the designer for the thing we are worst placed to
  produce: a list of every claim on the current site that is not true today.

- **The debrief was written in English however the reader had asked (issue 055)** —
  a pt-PT reader got a correct Portuguese translation card and then an English
  summary and infographic built out of it. The plumbing was right and the
  instruction was wrong: `summary-prompt.md` ended with the words *"British
  English"*, so the translated text was handed over correctly and the model was then
  told to answer in English anyway. Both prompts now declare `{{language}}` and
  `{{tone}}` from the reader's culture, exactly as the translate step already did,
  and `runPass` keeps its options so an infographic **redraw** — which has no step
  context — is in the right language too. The test that should have caught this
  asserted the *reply* was Portuguese and passed, because the mock answers in
  Portuguese whenever the request mentions Portuguese; it now asserts the outgoing
  **prompt** names the reader's language and no longer says "British English".
  A reply can be produced by a helpful mock; an instruction cannot.

- **The App link was blue, and purple once visited** — `wa-site-nav` v0.1.6.
  Wrapping it in `.i18n-link` to carry the locale flag took it out of the
  `nav.main > a` selector, so it fell back to the browser's default link colour on a
  navy bar. New browser test compares the computed colour of the wrapped link
  against its siblings; proven to fail with the selector reverted.

- **The language panel was never actually closed (Dinis, screenshot)** — the whole
  culture list rendered on **every page load, on every viewport, since v0.1.1**.
  `toggle()` sets `panel.hidden`, and the `hidden` attribute closes an element only
  through the browser's own `[hidden]{display:none}` rule — which the component's
  `.panel{display:grid}` overrides, because an author stylesheet beats the user-agent
  one. The attribute was set, the property read back `true`, and 612×328 pixels of
  panel sat on the page. `wa-locale-picker` v0.1.4 adds the one line that fixes it,
  with the reasoning inline so nobody deletes it as redundant.

  **The verification failure is the part worth keeping.** Every check asked
  `panel.hidden` — a property that faithfully reports what the code assigned to it and
  has no relationship to what a browser paints. So the probes, the assertions and the
  report all agreed with each other while describing something nobody could see. Worse,
  it produced a confidently wrong answer: when the first iPhone screenshot showed the
  panel open, it was diagnosed as "not auto-open — that was a tap". It was not a tap.
  The rule now applied: **visibility is asserted from computed style or a box, never
  from the attribute that was supposed to cause it.** Three new browser tests do exactly
  that, and removing the one-line fix fails two of them.

- **Briefing pack for semantic graphs over transcripts (issue 058)** —
  `library/briefs/semantic-graphs/`: a self-contained, zippable pack (12 files) so an
  interactive session with no repository access can produce a markdown **simulation** of
  concept graphs over a realistic voice-note corpus — which then becomes the spec for
  the visualisation. Building the visualisation from a schema would be guessing; it can
  only be designed from data, and nobody has seen the data yet. The pack carries both of
  Dinis's 6 Aug briefs verbatim, what issue 057 actually built, the constraints that are
  not negotiable, the real `concepts.json` / prompts / workflow as data, and an ask with
  acceptance criteria. **Nothing of the extraction or mapping is built**, deliberately.

  The engineering review in the pack records three corrections. **Windowing is not
  sweeping**: the measured "five concepts at a time" is the adjudication batch over
  *retrieved candidates*, not a sweep of the scheme — read as a sweep it costs 100 model
  calls per recording on a 500-concept ontology and cannot be quoted before it runs,
  which would disqualify it as a workflow variant against our $0.30 ceiling. **Embedding
  retrieval is unavailable** with no backend, so lexical retrieval over label + altLabel
  + definition + scopeNote substitutes — and the brief's own "definitions improve
  matching" finding helps that *more* than it would embeddings. **Format symmetry means
  one core schema with two profiles**, since a customer ontology needs provenance and
  has no use for review verdicts. Plus one thing the brief under-weights: a voice note
  yields 3–8 concepts where the cited research indexes documents yielding dozens, so
  bootstrapping a scheme likely needs 20–50 recordings rather than three — which is the
  main thing the simulation is asked to measure.

- **Concepts, not words: a concept scheme and the English pass over it
  (issue 057, from Dinis's brief)** — a new `/engineering/concepts/` surface where
  meaning lives in a **definition** and each culture attaches a **label** to it,
  so translation stops being word-to-word. Fifteen concepts in three schemes
  (locale & culture, privacy modes, what a pass produces), each carrying a scope
  note, the label shipping today in all four cultures, a verdict and — where the
  English is wrong — a proposal. Rendered three ways because deciding *how to look
  at this* was half the ask: cards for deciding, a matrix for spotting divergence,
  and a relations graph.

  **The pass found the brief's own example was wrong, and wrong in a way that
  proves its thesis harder.** The brief supposed `draft` meant *incomplete
  coverage*. The data says otherwise: all four locales ship 53 of 53 keys, and
  `locales/index.json` gates the flag on *review*, not on completeness. So the
  concept is a state of **verification** — `draft` names authoring, `incomplete`
  names coverage, and both point at the wrong axis. `rascunho` was never a bad
  translation; it faithfully carried a word that was already wrong. Proposed:
  **unreviewed** / *por rever* (pt-PT) / *não revisado* (pt-BR). Second finding:
  `soon` → **planned**, because `en-gb/culture.json` declares the register as
  *"no marketing register"* and *soon* is a promise nothing backs. Third: the two
  privacy chips (`Routed — cheapest`, `Restricted*`) name a *mechanism* inside a
  group asking where the audio goes, and the first smuggles price into a privacy
  control — marked **decide**, not changed, because they are claims made to users.

  Deliberately **not wired to the product**: the app reads nothing from it, and
  the shipped strings are untouched. The price of that separation is drift, so a
  CI test asserts every recorded label against the real locale files and fails the
  build when a string moves without its concept being revisited — proven to bite.
  Three departures from the brief, each recorded with its reason: terms not
  strings; SKOS *vocabulary* without the RDF stack; and the held-out generation
  check demoted to a report and left unbuilt, because it is model-judged and
  cannot tell a defect from a lexical gap — the same conclusion issue 053 reached
  about screenshots. `wa-site-nav` v0.1.5 adds the section; `llms.txt`, the
  sitemap and live-QA updated in the same commit.

- **The picker was broken on a phone (Dinis, iPhone screenshots)** — the
  language panel opened **131px off the left edge of the screen**, with a third
  of the names unreadable and 60px of the list below the fold. Two faults
  compounding: the header is a `space-between` row, so on a narrow screen it
  wrapped and threw the picker to the far *left* of the second line with the
  hamburger at the far right — two controls at opposite ends of an empty row,
  reading as two unrelated things — and the panel was anchored `right:0` to the
  trigger, which is only ever correct while the trigger is itself at the right
  edge. Fixed structurally rather than by nudging numbers: `wa-site-nav` v0.1.4
  makes the picker and the hamburger **one cluster** that stays adjacent and hard
  right whichever row it lands on (the brand shrinks, then ellipses, before they
  do), and `wa-locale-picker` v0.1.3 stops being a dropdown on phones — below
  620px the panel is pinned to the *screen*, inset from both edges, capped in
  height and scrollable, with its top measured from the trigger at open time and
  re-measured on rotation. Both buttons go flag-only below 560px, the locale code
  moving into the accessible name rather than being lost. Verified fully on
  screen with no sideways scroll at 320px, 390px and 1280px. Two notes: the panel
  does **not** auto-open (the screenshot made that ambiguous — it was a tap), and
  the BETA badge deliberately **stays**, even though hiding it would buy a
  single-row header on an iPhone.

- **The language picker moves to the top right, and keeps a door open
  (Dinis, four corrections)** — `wa-locale-picker` v0.1.2 now rides in
  `wa-site-nav` v0.1.3 via `<slot name="locale">`, where sgraph.ai puts it and
  where people look for it; the culture list is **closed until you click the
  caret** rather than sitting open on the page. The change that matters most:
  once you are in a non-default locale, a plain 🇬🇧 **EN-GB** button appears
  *beside* the dropdown — one click back to English, no menu. Someone who lands
  on Portuguese from a shared link or a mis-tap should not have to operate a
  dropdown in a language they cannot read to undo it, so the two controls answer
  two different questions: *where am I* and *get me out*. The nav also stops
  pretending the whole site is translated: `/app/` is listed first carrying the
  **active locale's flag**, and the English-only pages sit behind a single 🇬🇧
  marker — as pages localise they move across it. Trigger shows the locale code
  (🇵🇹 PT-PT), not the native name, which wrapped the control onto a second row
  and dragged the panel off the left edge. Two things fell out of the work: the
  nav had no `render()` at all, so the redraw hook I added for
  `wa:locale-changed` was a silent no-op (the flag would have frozen at
  page-load locale), and `defaultLocale()` now comes from the allowlist instead
  of a hardcoded `'en-gb'`. 19 references repointed; the browser suite pins the
  flag behaviour; six qa-to-docs shots moved and are logged for review.

- **Two design responses received and filed (Dinis, 8 Aug)** —
  `library/briefs/ux-experiments/responses/`: the four-culture pack (en-gb,
  en-us, pt-pt, pt-br — switchable prototype with a per-culture explanation
  layer, token sets, strings and culture data mapping 1:1 onto the shipped
  locales/themes layout) and the three A/B themes for the core flow (Studio /
  Console / Card, fixture-or-live via a shared engine seam whose key name and
  wa:* vocabulary match the real app). Reviewed: grounding verified, five
  integration flags recorded in the responses README — the main one being
  theme-per-locale vs the shipped independent theme/locale axes.

- **The nav grows a second level and stops abandoning phones (issue 054,
  Dinis with screenshots)** — `wa-site-nav` v0.1.1: ten flat links become six
  primary plus **News ▾** and **Engineering ▾** dropdowns (CSS-only, keyboard
  included; group parents are real links), and small screens get a hamburger
  panel with every page grouped and reachable — v0.1.0's mobile treatment was
  `display:none`, the menu was simply lost. Mid-width wrapping tidied. All 17
  references flipped to the new immutable version; the browser suite grows to
  12 tests pinning the structure and exercising the toggle. The header
  screenshots will move — the record-not-block baseline policy (issue 053)
  gets its first real customer. Amended same day (Dinis): further to five
  top-level items — **App · Pricing · Library ▾ · News ▾ · Engineering ▾** —
  with How it works, Privacy and User guide grouped under Library.

- **Product name analysis written (Dinis's request; decision his)** —
  `library/briefs/naming/`: all five "WhatsApp …" candidates fail the same two
  tests (Meta's mark can't lead a product name; the SERP head is owned by
  WhatsApp's own built-in transcripts). Proposal: name the OUTPUT —
  **VoiceBrief** ("WhatsApp voice notes, debriefed"), keep the descriptive
  subdomain, keep WhatsApp in titles/copy as nominative use like every
  competitor does. Linked from the Library page. Same day, two more rounds:
  the "for WhatsApp" edition pattern agreed; then Dinis's domain check found
  an active namesake at voicebrief.io (the search worked as a name-collision
  detector) — VoiceBrief withdrawn, and the working name is now
  **VoiceDebrief for WhatsApp** (clean .com/.ai/.io field; adjacency to
  voicebrief.io accepted, different focus). Registrar + trademark checks
  pending; no renaming done.

- **The theme gate was missing every page's header (issue 050)** — merging the
  new `wa-site-nav` revealed it sat on every page of the site with 26 hardcoded
  colours and no tokens, while `check_themes.py` reported "themes ok". The check
  only scanned components `app.js` imports, and the nav loads from a page
  `<script>`; a gate that only looks where you remembered to point it is not a
  gate. It now scans both routes, and reads inline styles in `.js` as well as
  sibling `.css`. The nav is tokenised at v0.1.2, each colour keeping its literal
  as a `var()` fallback because the nav also ships on pages that do not load the
  theme sheet and must look identical there. Verified invisible.

- **Every language now has its own URL (issue 056, Dinis)** — `/app/pt-pt/`,
  `/app/pt-br/`, `/app/en-us/`, `/app/en-gb/` are real directories generated
  from the locale allowlist, so a translated page can be linked, shared,
  bookmarked and indexed. Real files rather than client-side routing because
  GitHub Pages cannot rewrite: a path that only works once JavaScript rescues
  it is a 404 with good intentions. Each page carries `<base href="../">`, a
  BCP-47 `lang`, a self-canonical and the full hreflang set. The URL beats a
  stored preference — otherwise shared links would work for everyone except
  the people most likely to be sent them — and switching in the page rewrites
  the address bar without reloading, so an in-flight pass survives. The path
  becomes an allowlist KEY, never a fetched URL, which is the whole distinction
  from the `?origin=` problem. One real bug caught in testing: `replaceState`
  moves the document URL, and relative fetches resolve against it, so changing
  language on the un-based page silently broke every relative fetch from that
  moment on. Both pages now pin a base, and a gate asserts a relative fetch
  still resolves after the URL moves.

- **The debrief now comes back in YOUR language (issue 055, Dinis)** — a
  `translate` step joins the declared workflow between transcribe and summary,
  on by default. The transcript stays in the language spoken — it is the record
  of what was actually said — while the translation becomes its own material
  with its own card, and **the summary and infographic are both built from it**.
  Localising the interface but not the output was the half that looked finished
  and wasn't: the summary is the product. Declared budget of 0.03 keeps the
  ceiling quotable before anything runs, and a failed translation degrades
  rather than aborting, so it can never cost the user their transcript. The
  prompt is a site file with `{{language}}`/`{{tone}}` from the locale's culture
  data, editable in the debug pane like the others. Three bugs surfaced in
  testing and are recorded on the issue — including one where the step was
  skipped silently because the new options never reached the declaration's
  `when` clauses, so the run looked correct while doing nothing. Not built:
  language detection, so a note already in the reader's language still costs
  one call.

- **The locale picker follows the sgraph.ai pattern (Dinis)** — a compact
  trigger showing the current culture, opening a two-column panel of every
  culture with flags. Flags are correct here where they usually are not: the
  unit is a culture (language + country), so every entry genuinely names one
  country — 🇵🇹 and 🇧🇷 are exactly the distinction being drawn. Cultures we do
  not ship yet are listed dimmed and inert as SOON, so the list reads as a
  roadmap rather than a promise.

- **The app speaks four languages (issue 050, M2 first pass)** — `en-gb`,
  `en-us`, `pt-pt`, `pt-br`, each a folder of per-domain files, plus
  `wa-locale-picker`: native-script names, no flags (a flag is a country and a
  language is not one), draft locales visible and honestly marked rather than
  hidden. pt-PT and pt-BR are written as different **cultures**, not spellings —
  *ficheiro/arquivo*, *ecrã/tela*, and the one that matters commercially, a
  Brazilian says **áudio** where a Portuguese user says *nota de voz*, which is
  what each will actually search for. Testing caught a real bug: automatic
  detection matched the browser's language against every locale including
  drafts, so an en-US browser was silently served an unreviewed translation.
  Drafts are now picked, never assigned. (`en-uk` was requested; the valid tag
  is `en-gb`, which already existed.)

- **Strings and culture are now data (issue 050, M1b foundation + M1c)** —
  `website/app/i18n.js` is the entire runtime: key lookup, one-hop fallback to
  en-gb, `data-i18n` rendering, and `setLocale()` that re-renders in place so a
  pass in flight and the chat thread survive a language switch. No i18n
  framework, and none planned. Each locale is a FOLDER of per-domain files
  rather than one blob — the unit of work becomes "translate chat.json for
  pt-br", and the files a locale ships are exactly the support it has, with
  missing keys falling back one at a time. `t()` returns the key itself on a
  miss, because a visible `core.go` is a bug report where a blank is a hole
  nobody notices. Locale selection may only name a key from the allowlist,
  never a URL — the issue-041 rule applied before anyone asks for `?locale=`.
  The app page is wired: 28 elements, 31 keys, text and attributes alike.
  Money went with it: `fmtGbp` now delegates to `fmtMoney`, which reads
  currency, symbol and rate from the active locale's `culture.json` (GBP
  everywhere for now, so switching is a data change rather than a refactor).
  The rendered format is byte-identical — `Intl.NumberFormat` was deliberately
  avoided because it renders `£0.79` where the app renders `£0.790`, and this
  refactor may not change a single price. `scripts/check_locales.py` joins the
  gates in both pipelines and was negative-tested in both directions: a LIVE
  locale with holes fails, the same locale marked draft passes, a key en-gb
  does not have always fails. Verified visually identical, including the
  options screen whose chip labels were re-wrapped to make them translatable.
  Still to come in M1b: the eight components' own strings (~160 literals across
  the chat, flow, debug and errors domains).

- **The app's design is now one swappable sheet (issue 050, M1a)** — every
  colour, overlay and font stack the app uses is declared as a `--wa-*` token on
  `:root` in `website/app/themes/default.css`; `app.css` and all eight live
  component stylesheets read them and declare no colour of their own. Before
  this, only three of eight components read a token at all, so a theme sheet
  would have restyled less than half the UI. Custom properties inherit through
  shadow DOM, so a design candidate — an A/B arm — is now one file, not a fork
  of eight components; verified by overriding `--wa-green` on `:root` alone and
  watching the computed value change inside every component's shadow root.
  The refactor promised no visible change and that was **measured, not asserted**:
  all eight qa-to-docs shots captured before and after and compared directly,
  0.0000% difference on every one. `scripts/check_themes.py` now runs in both
  pipelines and guards both directions — a token the app reads but no theme
  declares is a hole where a component silently keeps its old colour, and a
  candidate missing a token ships half-styled, which would make an A/B result
  unreadable. Radius, spacing and type scale are deliberately left alone:
  collapsing the app's 7/8/9/10/12/14px radii into a scale moves pixels, which
  makes it a design decision with a visible diff rather than a mechanical lift.
  Seven components were bumped rather than edited in place: their CSS is fetched
  at runtime unstamped, so a cached published version would have kept its
  hardcoded colours and ignored the theme — the exact failure this refactor
  exists to prevent, arriving through the cache instead of the code.

- **llms.txt gets a public explanation, fresh links, and a rulebook clause
  (Dinis)** — `/engineering/docs/` now explains and links `/llms.txt` (nothing
  on the site referenced it before); the file itself caught up with the newest
  surfaces (user guide + `guide.json`, the browser test runner, versions and
  videos pages, the screenshot change log); `record_baseline_changes.py` now
  initialises empty logs on its first quiet run so those links never 404; and
  `.claude/CLAUDE.md` gains the discipline: any change to the public surface
  updates `llms.txt` in the same commit, and every URL it lists must resolve.
  Follow-up fix caught on the first live run: the commit step gated on
  `git diff --quiet`, which is blind to untracked files — precisely what a
  newly-armed shot or the first-run change log is — so new files were never
  committed; it now checks `git status --porcelain`.

- **Fixed: a fully-healthy QA build could not deploy (runs #28–#29, found by
  Dinis)** — once every screenshot baseline is armed and matching, the
  qa-to-docs run produces no candidates, so no `qa-to-docs` artifact is
  uploaded (`if-no-files-found: ignore`); `commit-baselines` then hard-failed
  on the artifact download and the deploy — gated on that job — never ran. The
  8 Aug Updates posts sat undeployed behind it. The download is now
  `continue-on-error`: a missing artifact means "nothing to arm", the healthy
  steady state, and the deploy proceeds.

- **Strategy: the app in many languages, cultures and designs (issue 050,
  requested by Dinis)** — a dev pack
  (`library/dev_packs/v0.1.22__app-i18n-culture-themes/`) grounding the refactor
  in the SG/Send record: culture = language+country as the unit, flat per-locale
  key files with one-hop en-gb fallback, `:root` design tokens piercing the
  components' shadow DOM, language riding the workflow declaration into the
  prompts so the *artefacts* localise, committed-allowlist selection only
  (issue-041 rule), per-locale LIVE gating instead of a global SOON, and
  qa-to-docs screenshots per locale×theme as the review surface. Strategy only —
  implementation is issue 050, starting with extraction (M1), which is what
  unblocks the Claude Design A/B token sheets. Revised same day per Dinis's
  voice memo: a folder per locale holding per-domain files (Send's
  one-file-per-locale rejected on its own evidence — token explosion), first
  locales pt-PT + pt-BR together, and GBP everywhere for now — declared in each
  locale's culture data, never hardcoded.

- **Live-QA made honest about networks, part two (run #33)** — the outbound
  LINK checks got retries yesterday, but the site's own `get()` helper had no
  handling at all: one `ECONNRESET` (common just after a deploy while the CDN
  settles) crashed the whole script from inside the helper, marking a
  successful deploy red with most checks never run. Same treatment one layer
  deeper: page/asset fetches retry three times with backoff; a site that truly
  cannot answer is a failing check, never an unhandled TypeError.

- **Screenshot baselines now record UI change instead of blocking it (issue 053, renumbered from 050 on merge — that number was taken by the i18n strategy)** —
  the pixel gate armed by M-qtd-2 would have failed the build on the first
  legitimate UI change, with no CI path back to green (`UPDATE_BASELINES=1` existed
  only as a local env var, which the baseline policy forbids). Arming a gate before
  building its refresh path was the sequencing error. Now a changed shot updates its
  baseline, passes the run, and is written to
  `website/user-guide/baseline-changes.md` — every shot that moved, by how much,
  against the **commit and CI run that moved it**, so the diff explaining it is one
  click away. Append-only: git history holds the old pixels, the log holds the
  narrative. A threshold can only say that something moved; whether the movement is
  the feature or the regression needs a reader who knows what the commit intended,
  so CI records and an agent reviews (issue 051 — **not yet built**, and until it is,
  nobody is required to read the log).

## [v0.1.23](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.22...v0.1.23) — 7 Aug 2026

- **Live-QA link check made honest about networks**: the recurring
  `status ERR` failures ("on every other build", Dinis) were dropped
  connections, not dead links — the check bursts sequential requests at
  github.com from a shared runner and GitHub throttles some of them, and one
  thrown fetch failed the job. Link fetches now retry three times with
  backoff and pace themselves; a link that still never answers is a loud
  warning, while an actual HTTP 404 stays exactly as fatal as before.

- **Browser unit tests (issue 049, requested by Dinis)** — the app's JS modules
  re-tested under REAL browser semantics with QUnit (vendored 2.24.1, MIT):
  genuine `File`/`Blob` for the audio sniffer, genuine localStorage for the
  debug store, genuine custom-element upgrade for `wa-site-nav`, and the
  declared workflow machine end to end with stub executors — 11 tests / 35
  assertions. The visual runner SHIPS with the site at `/tests/browser/`
  (linked from `/engineering/testing/`), so anyone can watch the suite pass
  against the deployed modules; CI runs the identical page headless in both
  pipelines and reports it as the `browser-unit` layer on the engineering hub.
- Live-QA fix: the stamped-asset check assumed every asset on the app page was
  relative to `/app/` and built `/app//components/...` for the new site-absolute
  `wa-site-nav` ref — a 404 in the check, not on the site (the file served 200
  all along). Site-absolute refs now resolve from the root; verified green
  against the deployed QA estate.

- **One menu, one source (issue 048)** — the site header is now `wa-site-nav`,
  a single dependency-free web component on every page and template. The five
  drifted variants are gone (the app page never linked Videos or Engineering;
  only Versions linked the App; the templates differed from the landing page).
  Active link derived from the path, engineering pages get their section row,
  the app page its BETA badge; dead header CSS stripped from every stylesheet.
  Render-verified on all pages; live-QA checks the component resolves.

- **Fixed: a finished run could be invisible (issue 046, found live by Dinis)**
  — "do another voice note" and remove-file reset the page but did not cancel
  an in-flight pass, which then completed headless into hidden sections (the
  flow panel truthfully showed a completed run the page never displayed). Both
  reset paths now cancel the active pass, and a completing pass re-shows its
  results if the page lost them — a finished run the user paid for can no
  longer be invisible.

- **LLM-friendly + SEO (issue 047)** — `/llms.txt` indexes the site's
  agent-facing surfaces (the `window.__tool` skills docs, action manifest, the
  declared workflow, and every CI-emitted JSON manifest); `build_content.py`
  now also generates `/sitemap.xml` (lastmod from content dates);
  canonical tags on every page point at production; JSON-LD on the landing
  (SoftwareApplication) and Updates (Blog) pages; the QA estate is noindexed
  at deploy so the preview never competes with production in search; live-QA
  checks the new surfaces on every deploy.

- **The user guide now writes itself from the tests (issue 038, M-qtd-2)** — a new
  `/user-guide/` page, generated by `scripts/build_user_guide.py` from the QA-to-docs
  manifest and the committed screenshots. Every picture on it was taken by a journey
  that was, in that same run, asserting the product works, so the guide cannot quietly
  drift from the product. Three sections, captions from the manifest, and an honest
  "not captured yet" placeholder for any shot without a baseline.
  - **CI now arms the baselines** (`commit-baselines`, qa only). Previously the
    captures were uploaded as an artifact and died with the container, and the
    harness's own "commit it to arm the gate" instruction had no mechanism behind
    it — the gate could never arm and the guide had no pictures. The job commits
    **only shots with no existing baseline**; a shot whose baseline exists and
    differs is the gate firing, so the test job is already red and nothing
    overwrites the evidence. Auto-blessing a diff would turn the gate into a
    recorder that files every regression as the new truth.
  - **No CI loop**: the push uses `GITHUB_TOKEN`, whose pushes do not trigger
    workflows — the same property the version bump on `dev`/`main` already relies
    on — with `paths-ignore` on the screenshots path as a second guard. The deploy
    job pulls the new commit so the shots ship in the same run.
  - **Shots are now framed** (`clip` in `journeys.json`): the first screen, a
    section, or a panel inside the shadow DOM, instead of a full-page capture that
    buried the subject under the hero and made the whole page the diff surface.
    Done before any baseline was armed, so nothing needed re-arming.

## [v0.1.22](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.21...v0.1.22) — 7 Aug 2026

- **Each estate's derived links now point at itself** — `build_content.py` gains
  `--ref`: the qa build links `blob/qa/...`, the dev build `blob/dev/...`. The
  live-QA link check caught the gap (its first real save): three 7-Aug posts
  linked issues 041/042/043 at `blob/dev/` while those files existed only on
  the qa branch — three honest 404s on the QA estate.
- **Every CI job now carries an explicit `timeout-minutes`** (test 10, deploys
  10, tag 5, live-QA 15 — sized from healthy runs) so a genuine hang fails fast
  with an honest "timed out" instead of running toward GitHub's 6-hour default.
  Investigated after two qa runs died at exactly ~15m: those never executed a
  step at all — the jobs sat queued with no runner assigned (runner_id 0, empty
  logs) and GitHub cancelled them at its own queue limit; a hosted-runner
  capacity blip, not a test hang, and not something a job timeout governs.
- **The workflow is now a declared state machine (issues 042–043, human brief
  v0.33.56)** — the one-pass executes from `website/app/workflows/standard.json`:
  each step declares what it requires and produces, its pinned model, its
  **spending ceiling**, its permitted transitions and its failure behaviour.
  A validator refuses declarations that lie (unknown transitions, unreachable
  steps, missing failure paths); the runner enforces the budget at every step
  boundary — a run that overruns is stopped, and the overrun itself is recorded,
  never absorbed. The maximum cost is quoted on the options screen before
  anything runs ("max cost for this run ≈ £0.21" — the sum of the declared
  ceilings for the chosen options). A new **🧭 flow panel** (third right-edge
  tab) renders the declaration before a run and the live execution trace during
  and after — per-step status, actual cost against ceiling, durations, the
  skipped branch dimmed — the "what actually happened" provenance record, which
  also rides on `results.trace`. Deleting the declaration breaks the tool: there
  is deliberately no code fallback. One declared-behaviour fix: infographic
  failures now genuinely degrade (the code claimed they did, but aborted).
  Consensus transcription (two models, disagreement marked not resolved) is
  issue 044, blocked on a second audio-model family (D2 amendment); named
  purchasable workflows are issue 045. Dev pack:
  `library/dev_packs/v0.1.21__workflow-state-machine/`.

- **The qa branch merged in** (two same-day workstreams converged): the qa side's
  issues 036/037/038 were minted in parallel with dev's and collided — renumbered
  on merge to **039** (content architecture), **040** (videos page) and **041**
  (`?origin=`; both branches independently allow-listed the same vulnerability
  the same day, then Dinis called the better fix — remove the parameter entirely,
  see the 041 bullet). The qa bullets below appear under their new numbers.
- **The record caught up (review-pack group A)**: the changelog's Unreleased block
  split into its real tag headings (v0.1.12–v0.1.21 below), `versions.json` caught up,
  the Updates page's dead/moving links fixed and pinned to tags, reality-doc and
  issue-README contradictions resolved, open-issue status notes re-dated, and the
  landing page copy corrected (privacy-mode step removed, pricing labelled
  PROPOSED, beta tense fixed). Outbound link-checking of the site's Updates and
  Library links added to the live-QA job so dead links cannot recur silently.
- **Security hardening, first slice (issue 037, items 1–2)** — the `?origin=`
  query parameter was validated against an allowlist, closing the review pack's
  highest-priority finding (S1, key-exfiltration via a crafted link) — later the
  same day superseded by 041's removal of the parameter altogether; and the app
  page carries a meta Content-Security-Policy pinning `script-src` and
  `connect-src` to the origins the app actually uses (S2) — verified against
  the full real decode chain (WASM opus decoder included) and both integration
  gates. New `scripts/mirror_engine.mjs` builds a local engine mirror for the
  integration tests' `MIRROR_DIR` mode (review E4).
- **The open engineering hub (issue 036, M-hub-1 + M-hub-2)** — `/engineering/`
  and five section pages (pipeline, testing, docs, security, team), each
  principle → live view → receipts, rendered client-side from JSON CI emits at
  deploy (`scripts/emit_engineering_json.py`: status, issue queue, doc
  inventory; per-layer test results travel from the test job by artifact). The
  security page carries the S1–S5 hardening state honestly and the
  ciphertext-rule table, doubling as the interim trust page. Landing nav gains
  Engineering; live-QA checks all six pages + the three JSON files. Plus the
  story-travel slice of M-hub-3: OG/Twitter tags on the share targets and an
  RSS feed of Updates (superseded on merge by `build_content.py`'s generated
  feed); the chat post's stale "live-key run pending" tag corrected.
- **QA-to-docs, first slice (issue 038, M-qtd-1)** — `tests/qa-to-docs/`: the
  key user journeys (the one pass; the chat) replayed deterministically against
  the scripted OpenRouter and screenshotted at 7 manifest-named story moments
  (masks over the version chip, costs and latencies), with a pixelmatch
  image-diff gate against committed baselines — pixel noise ignored, real UI
  change fails the run with side-by-side diff reports, and the same screenshots
  become the user docs' images. Verified in-session: 0.000% self-diff across
  all shots on rerun; a perturbed baseline caught at 0.954%. Both workflows
  gate on it and upload candidates/diffs as an artifact; baselines arm on the
  first CI run per the CI-only baseline policy. The hub's testing page shows
  the journey layer.
- **Issue 007 closed as superseded (Dinis)** — the seven strategy-level
  infographics from 28 Jul never landed (the source files' whereabouts are
  unknown) and the three 31-Jul product infographics cover the library's
  visual needs. The queue's only blocked issue; `issues/blocked/` is now empty.
- **Security: `?origin=` is gone (issue 041)**. The parameter chose which server the
  transcription engine was imported from — so a URL parameter decided which JavaScript
  ran inside the page, beside the user's OpenRouter key in localStorage. A link on our
  own trusted domain (`…/app/?origin=https://somewhere-else`) was enough to run someone
  else's code and take the key. It was first fixed with an allow-list (independently on
  the review-pack branch too, as its issue 037); the version that shipped **removes the
  parameter entirely** — Dinis's call, and the better one, since it existed only for
  development and development never needed it (the tests reach a local engine by
  intercepting requests to the real origin, not by rewriting it). `ORIGIN` is now a
  constant, and a test asserts `config.js` never reads the query string at all, because
  an allow-list can be widened by a later edit while deleted code cannot. Briefing:
  `library/guides/v0.1.20__guide__the-origin-parameter.md`.

- **Publishing is now adding one file (issue 039)**. The Updates page was being edited
  as raw HTML — a fragile job for a person and a worse one for the 5am Journalist
  routine, which had to splice an `<article>` into a 145-line file and perform surgery
  on another to drop a stale caveat. Now `content/updates|versions|videos/*.md` are the
  source of truth and `scripts/build_content.py` generates the pages,
  `updates.json`, `videos.json`, `feed.xml` and `versions.json` (all gitignored build
  output). Links are **derived** — `version:` gives the diff against the previous
  released tag, `issues: 035` finds the issue file wherever it now lives — which retires
  the whole class of stale-link bugs the routine had to fix by hand. The build validates
  and refuses (bad date, duplicate slug, missing issue, dead video id…), gating both CI
  workflows before the tag and the deploy. 11 posts and 21 versions migrated with no
  content loss.
- **A Videos page (issue 040)**: `/videos/`, grouped into demos, explainers and shorts,
  fed by `content/videos/*.md`. Cards, not embeds — **nothing is requested from YouTube
  until you press play**, and playback uses `youtube-nocookie.com`; a test asserts the
  served HTML contains no iframe, because on a product that promises not to track you an
  auto-loading third-party player would be a quiet lie. Three of Dinis's videos are live on it —
  the chat feature, the QA site tour and the first MVP demo, each tied to the release it
  shows — with a fourth held as a draft until its id arrives. Mapping for what comes next (landing-page card,
  videos inside release posts, local posters, transcripts of our own videos made with our
  own tool) in `library/dev_packs/v0.1.20__video-on-the-site/`.

- **Updates + Versions caught up through v0.1.20 (Journalist)**: a new post on
  `website/updates/` for issue 035 (the chat rewriting the transcript/summary with the
  original one click away, seeing the finished infographic as a real image, and the
  suggestion-chip tidy); the M3 chat post's "live-key run pending" caveat resolved
  (Dinis validated it live) and its issue link repointed to `issues/done/`; the Versions
  post now links to the released `v0.1.18...v0.1.19` diff instead of the QA branch; and
  `website/versions/versions.json` gains the v0.1.19 and v0.1.20 entries so the public
  per-version list matches the tags CI has minted (now `content/versions/*.md`;
  v0.1.21 added on merge).

## [v0.1.21](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.20...v0.1.21) — 6 Aug 2026

- **The four review-pack decisions, decided and landed (Dinis, 6 Aug)** — D1: the
  OpenRouter account is personal for now (issues 010/014 unblocked). D2: the model
  allowlist is the five models the app actually calls, verified in code and recorded
  in the first AppSec review (`team/roles/appsec/reviews/08/06/`), with key
  guardrails to restrict to it. D3: licences settled — code **Apache 2.0** (LICENSE
  canonical), written material **CC BY 4.0**; README, CLAUDE.md and the tech-stack
  guide updated, closing the contract draft's licence open point. D4: `dev` and
  `main` go to the same place for now and `dev` is treated as production (it
  publishes the live domain) — the rulebook, README and guide now say so.
- **Review pack v0.1.20 (`library/review-packs/v0.1.20__project-review/`)** — a full
  project review commissioned by Dinis: state of the project, code + security
  findings, testing/CI assessment, documentation-estate audit, live-site review, and
  the **open engineering hub proposal** (public `/engineering/` pages rendering the
  CI/testing/docs/security/team estate from CI-emitted JSON — the NFRs made visible,
  aimed at collaborators and at GenAI entrepreneurs growing up a vibe-coded service).
  A second proposal (doc 08, pattern briefed by Dinis): **QA-to-docs** — Playwright
  journeys in CI that QA the key user workflows AND capture the screenshots that
  maintain the user docs, with an image-diff gate telling pixel noise from real
  UI/UX change. Issues opened from the pack: **036** (the hub), **037** (app
  security hardening — urgent: `?origin=` allowlist, CSP, chat prompt-tool gating)
  and **038** (QA-to-docs). The pack also
  documents that this changelog's tag-heading discipline is behind since v0.1.11 and
  `versions.json` is two tags stale — the record fixes are its group-A
  recommendation.

## [v0.1.20](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.19...v0.1.20) — 6 Aug 2026

- **The chat can now EDIT the materials and SEE the infographic (issue 035)** — built
  from a developer brief the chat itself wrote during Dinis's live session.
  `update_transcript` / `update_summary` / `restore_original` tools rewrite the page
  (clean-ups, translations) with the original always one click away ("✎ edited by
  the assistant · restore the original" under the card); the finished infographic
  travels as a real picture — a "The infographic image" composer row and a
  `view_infographic` tool whose result attaches the image, so "describe my
  infographic" genuinely works. Suggestion chips now only show on a blank thread
  (`wa-chat-panel` v0.1.1). Registry: 13 tools. All covered by the scripted CI loop
  (Spanish-translation edit → page updates → restore verified).
- **M3: chat with your materials, and drive the tool from the chat (issue 034)** —
  the 💬 pane. A context composer whose checkboxes ARE the request rows (transcript,
  summary, infographic status, session costs, prior turns — each with a token
  estimate); the model can act through fenced ` ```tool ` blocks against a typed
  9-tool registry that only delegates to existing `window.__tool` actions (redraw
  the infographic, run a sample, change prompts, read costs/exchanges/generations);
  three budgets per exchange (8 steps, 2 money-spending calls, $0.25) told to the
  model on every turn; every tool call visible in the thread AND audited in the
  debug pane's exchange log; per-reply model/latency/cost, running GBP spend meter,
  choice of three chat models, suggestions, and the chat system prompt as the fifth
  editable template. Built to the study of the reference vault app
  (`library/dev_packs/v0.1.18__chat-with-materials/`). Verified by a new
  deterministic CI test that scripts OpenRouter through the whole loop — including
  the tool call REALLY redrawing the infographic; live-validated by Dinis in the
  browser ("it worked perfectly").
- **Updates page caught up (Journalist)**: five new posts on `website/updates/`
  covering everything since the 5 Aug "product is live" post — the debug pane,
  sample notes and the stale-JavaScript/re-run fixes (v0.1.16–v0.1.17); the
  infographic becoming a finished image, on by default, with model picker, redraw
  and a progress heartbeat (v0.1.18); the disabled-key diagnosis (issue 032); the
  Versions page and the site-wide version chip, including what the `-qa` suffix
  means to a reader on the QA estate (issue 033); and the M3 chat panel (issue 034
  — its "live keyed run pending" caveat has since been resolved: Dinis validated
  the chat live).
## [v0.1.19](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.18...v0.1.19) — 5 Aug 2026

- **The Versions page (issue 033)**: `website/versions/` lists every CI tag with
  its date, headline and changes, each linking to its full GitHub diff — the
  changelog stays the complete record, the page is the per-version site view
  (data: `versions.json`, maintained in the same commit as this file). The version
  chip now sits on **every** page footer (linking to the page), both CI workflows
  stamp all HTML files, and QA builds are stamped with the **next** version number
  read from the tags (`v0.1.19-qa.<sha>` while dev is at v0.1.18).
- **Fixed: a disabled OpenRouter key read as a network error (issue 032)** — the
  browser gets no CORS headers on that rejection, so the app saw "Failed to fetch"
  and blamed the model side. Network-shaped LLM failures now trigger a key check
  (`GET /api/v1/key`): a rejected key is named in the error card AND flagged on the
  key panel; a healthy key gets an honest "OpenRouter could not be reached". Found
  live by Dinis via the debug pane's exchange log — its first real save.
- The "also make me an infographic" option is now ticked by default (Dinis, 5 Aug —
  "for now"), so a plain run produces the full set: transcript, summary, infographic.
- M3 design brief filed (`library/dev_packs/v0.1.18__chat-with-materials/`) — the
  study of the reference vault app that issue 034's build was made to.

## [v0.1.18](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.17...v0.1.18) — 5 Aug 2026

- **The infographic is now a finished image (issue 031)**: the default model is
  `google/gemini-3.1-flash-image-preview` — the one the proven Infographic Generator
  tool uses — returning a publication-quality picture instead of a drawn SVG (that
  was the answer to "why did we get an SVG": the old default was a text model). The
  card gains a **model picker** (two image models + the drawn-SVG option) and a
  **redraw** button that regenerates just the infographic over the finished pass
  (API: `redrawInfographic`); a pass without an infographic offers "draw
  infographic" afterwards; the system prompt is the debug pane's fourth editable
  template. Long generations get a heartbeat — spinner + live elapsed counter on
  the card, and live `⏳ Ns` tickers on in-flight calls in the debug pane (v0.1.1).
- **Fixed: sample chips skipped the options screen** (issue 031) — they auto-ran
  the pass, making the infographic toggle unreachable. A sample now loads into the
  same options screen as a dropped file.
- Issue 030 closed: the QA Netlify estate verified live end to end; the QA live
  check moved inside the deploy job (the secret-derived URL is dropped from
  cross-job outputs), and the QA CORS check now sends an `Origin` header like a
  browser would — it had failed on a green site (dev run #20).

## [v0.1.17](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.16...v0.1.17) — 5 Aug 2026

- **QA estate live: the `qa` branch auto-deploys to Netlify (issue 030)**. GitHub
  Pages is the dev estate (one Pages site per repo), so `.github/workflows/qa-deploy.yml`
  gives `qa` its own: push → the same unit+integration test gate → Netlify publish
  (build stamped `<version>-qa.<short-sha>`, cache-busted; the `version` file stays
  owned by the dev/main pipeline) → the live-site QA check against the Netlify URL.
  Verified end to end (all 16 live checks) — now at
  https://qa.whatsapp-voice-transcription.sgraph.ai; the live-check wiring
  fixes followed in v0.1.18.
- **The advanced/debug pane (issue 027)**: a "⚙ debug" tab on the right edge opens a
  resizable side pane with three views — **LLM calls** (every request and response the
  page makes, verbatim, audio bytes summarised by size; each row can fetch its billed
  OpenRouter generation record), **OpenRouter** (key status, full catalogue detail for
  the models used, generation lookup by id), and **Prompts** (the transcription,
  summary and infographic templates — editable, overrides persisted in the browser and
  applied from the next pass; the engine-hardcoded transcription prompt is overridden
  at our transport layer). Everything flows through eight new `window.__tool` actions
  (`getExchanges`/`clearExchanges`/`getPrompts`/`setPrompt`/`resetPrompt`/
  `fetchGeneration`/`getKeyStatus`/`getModelDetails`) — the pane is just another API
  consumer. New capture layer `website/app/debug-store.js`; component
  `wa-debug-panel` v0.1.0.
- **Sample voice notes on the app page (issue 027)**: three genuine fixtures served
  from `website/app/samples/`, clickable chips under the drop zone — load the file
  into the normal flow and auto-run the pass when a key is saved.
- **CI now tests every release (issue 028)**: a `test` job (22 unit tests + an
  11-check Playwright integration boot of the real app) gates the tag and the deploy;
  a `qa-live` job checks the live site after the deploy (version stamp, cache-busted
  assets resolve, samples/prompts reachable, engine origin + CORS). Test failure ⇒
  no tag, no publish.
- **Fixed (issue 029): re-running the same voice note failed** with "That doesn't look
  like an audio file". The engine silently dedupes an identical name+size (neither
  added nor rejected); the pipeline now reuses the existing queue item — the engine's
  own re-transcribe path. Found by the new e2e; reported upstream alongside the `.ogg`
  MIME report.

## [v0.1.16](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.15...v0.1.16) — 5 Aug 2026

- **Fixed: after a deploy the browser could run the previous release's JavaScript**
  (issue 026 — reported as "the infographic checkbox did nothing"). GitHub Pages serves
  our modules with `max-age=600`, and the app's own modules were the one part of the
  site not versioned by path, so fresh HTML could pair with ten-minute-old JS. CI now
  stamps `?v=<version>` onto every same-origin import, script and stylesheet in the
  published artifact (`scripts/stamp_cache_busters.py`); upstream tools-origin URLs are
  left alone. The footer version is now fetched with `no-store`, so it always names the
  code actually running — ask for it first when triaging.
- Infographic failures are no longer silent: the card explains what happened (and says
  so when a reply contains no drawable SVG) instead of only turning a rail step red.

## [v0.1.15](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.14...v0.1.15) — 5 Aug 2026

- **Fixed a silent data-integrity bug (issue 025, urgent)**: a `.ogg` voice note whose
  OS MIME is `application/ogg` or `video/ogg` reached the model undecodable and came
  back as a *hallucinated* transcript — fluent, confident, and about audio the user
  never recorded (different fabrication per run; reproduced 4/4 with a real key). Cause:
  the shared engine picks its decode path from the filename extension before the MIME,
  so `.ogg` skipped the decoder that identical `.opus` bytes always take. Fix:
  `website/app/audio-normalise.js` sniffs the leading bytes and hands the engine a File
  whose name and type tell the truth — the 27 Jul arch brief's "detect by content, not
  by extension" rule enforced where it matters. All six variants now transcribe
  correctly; regression test `tests/playwright/ogg-variant-matrix.mjs`; reported
  upstream so the live tools.sgraph.ai tool and other embedders can fix it too.

- **The one-pass is complete (M2)**: the infographic stage ships — one streamed LLM
  call rendered live by the reused `sg-llm-infographic` component (the SVG drawing
  itself is the progress), behind the "also make me an infographic" toggle, with
  save-.svg. Verified end-to-end (real key, real note): transcript 5.3s → summary
  14.7s → infographic 53s, £0.003. Issues 008 and 024 closed.
- `sg-llm-infographic` capabilities guide (v0.1.93-style, code-verified) in
  `library/tools/infographic-generator/` — answers M2-a: one call, component as
  renderer + style-prompt supplier.
- Component updates (IFD: new versions, old immutable): `wa-progress-rail` v0.1.1
  (fourth rail step), `wa-result-card` v0.1.1 (proper heading/bullet rendering —
  fixes the inline-bold summary glitch).

## [v0.1.14](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.13...v0.1.14) — 5 Aug 2026

- **M1 shipped: the product app** — drop a voice note → transcript (about five
  seconds) → structured summary, streaming in arrival order; bring-your-own
  OpenRouter key, stored only in your browser; costs shown in GBP. Built by
  importing the proven audio-transcribe engine cross-origin onto our own
  `whatsapp-transcribe` API (the M1-a spike's Attempt-2 verdict). Issue 008.
- Repo debrief covering the 29 Jul – 5 Aug contributions; the 5 Aug build decisions
  captured; review + spike branches merged; issue 024 opened.
- M1-a spike harness: `website/m1-spike-test.html` runs the two candidate import cuts from
  [dev brief §2](library/dev_packs/v0.1.1__audio-transcribe-integration/03__dev__implementation-brief.md)
  — Attempt 1 (the `audio-transcribe-api.js` entry module) against Attempt 2 (the method-group
  builders registered on our own `SgToolApi`) — each in its own throwaway iframe, and reports
  which one publishes a `window.__tool` carrying the full contract surface. A developer harness,
  `noindex`, not part of the product; the spike's own deliverable (the note recording which
  attempt won) is still outstanding.
## [v0.1.13](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.12...v0.1.13) — 1 Aug 2026

- The three product infographics are documented rather than merely present:
  `library/infographics/README.md` gains a section describing each one, the library
  contents table no longer reads "images pending", the reality doc gains a row for
  them, and `Technical-architecture.jpg.png` is renamed to
  `Technical-architecture.png` (it is a PNG). Dinis's seven from 28 July remain
  pending under issue 007.
- The infographics labelled as early-stage visions rather than current architecture.

## [v0.1.12](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.11...v0.1.12) — 1 Aug 2026

- CHANGELOG brought up to date through v0.1.11.

## [v0.1.11](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.10...v0.1.11) — 31 Jul 2026

- Product overview infographic settled at `library/infographics/Product-overview.png`.
- v0.1.7–v0.1.11 are the product infographics landing one file per push; CI tags every
  push to `dev`. Subsequent image work goes on a branch and merges once.

## [v0.1.10](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.9...v0.1.10) — 31 Jul 2026

- `User-journey.png` renamed to the product overview infographic (the file added in
  v0.1.8 was labelled user-journey in error).

## [v0.1.9](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.8...v0.1.9) — 31 Jul 2026

- User journey infographic added (`User-journey.jpeg`).

## [v0.1.8](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.7...v0.1.8) — 31 Jul 2026

- Infographic added as `User-journey.png` — superseded by the v0.1.10 rename.

## [v0.1.7](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.6...v0.1.7) — 31 Jul 2026

- Technical architecture infographic added (`Technical-architecture.jpg.png`).

## [v0.1.6](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.5...v0.1.6) — 29 Jul 2026

- Navigation sweep: brief-pack README table and cross-refs are now relative links;
  library folder table linked; docs the Library page targets carry an absolute
  back-link to it; changelog headings and Updates version chips link to GitHub
  compare views (delta per version).

## [v0.1.5](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.4...v0.1.5) — 29 Jul 2026

- Journalist role joins the active roster — owns the site's **Updates** section;
  first three updates published (`website/updates/`).
- Public **Library** page (`website/library/`) — Librarian-maintained front door to
  the repo's docs, by audience (start-here / dev / defining briefs / agentic team).
- This `CHANGELOG.md` + the Librarian–Journalist per-version capture discipline.
- Landing page nav gains Library and Updates links.
- Issue 021 closed: custom domain fully live (HTTPS enforced, verified from session).

## [v0.1.4](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.3...v0.1.4) — 29 Jul 2026

- Dev pack brief 05: Web Components (SgComponent base) + full SgToolApi/manifest/SKILL
  compliance from day one.
- ASCII screen mockups (Designer brief) and system/sequence/key-flow diagrams
  (Architect brief).
- GitHub Pages + Route 53 DNS guide; custom domain verified working; issue 021 opened
  for the HTTPS finish.

## [v0.1.3](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.2...v0.1.3) — 29 Jul 2026

- Dev pack navigation: `00__README.md` → `README.md`, full relative cross-linking
  between the briefs, issues, guides and workflows.

## [v0.1.2](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.1...v0.1.2) — 29 Jul 2026

- Dev pack `v0.1.1__audio-transcribe-integration` (Conductor / Architect / Dev /
  Designer briefs): import the proven audio-transcribe engine cross-origin, build the
  branded one-pass experience on top. Briefs only — implementation is issue 008.
- Reality index table fix.

## [v0.1.1](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/compare/v0.1.0...v0.1.1) — 29 Jul 2026

First successfully tagged release; includes the bootstrap merge (PR #1) whose own tag
run had failed on the missing `pyproject.toml`:

- **Bootstrap (28 Jul)**: brief pack (understanding / architecture / commercial model /
  task plan / source map / completion report), agentic team wiring (rulebook + ten
  roles + reality discipline), issues-fs-lite queue, curated library with imported
  source docs, MVP site + Pages deploy, session debrief.
- Brief v0.33.53 filed and actioned (streaming milestone, guardrails finding,
  ciphertext rule, issues 013–016).
- CI reordered: Pages publish **after** auto-tag, version stamped into the site
  footer + `version.txt`; increment-tag fixed via minimal `pyproject.toml`.
- Issue-view READMEs, root README with release badge, tech stack & workflow guide.

## v0.1.0 — 28 Jul 2026

- Repo scaffold (README, LICENSE, .gitignore); tag created by the first CI run on
  the newly created `dev` branch.
