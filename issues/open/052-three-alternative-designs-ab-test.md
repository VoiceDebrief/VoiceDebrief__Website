# 052 — Three alternative designs, shipped alongside the current one, for A/B testing

**State:** open · **Priority:** high · **Effort:** large
**Opened:** 2026-08-08
**Brief:** [`library/briefs/ux-experiments/v0.1.22__design-brief__three-alternative-designs-for-ab-testing.md`](../../library/briefs/ux-experiments/v0.1.22__design-brief__three-alternative-designs-for-ab-testing.md)

## Why

The product works. We do not know whether the shape we happened to build first is
anywhere near the best one available, and scaling acquisition against an
unvalidated design is expensive. Three serious alternatives, built well enough to
put in front of users, is the cheapest way to find out.

Dinis, 8 Aug: *"we can change everything here, what matters is to be able to find
the best UX, layout, flow and experience for the users"*.

## Scope

Four variants live side by side (current + three). Each new one is a genuinely
different bet, not a re-skin; each ships a working prototype under
`website/design/<variant>/` against the real `window.__tool` API, at desktop and
phone widths, and gets its own QA-to-docs journeys so its screenshots and guide
pages generate like the current one's.

Fixed: no backend, BYOK, privacy honesty, the engine API, vanilla JS + Web
Components with no build step, the CSP. Everything else is on the table.

## The blocking open question

**How do we measure an A/B test on a site that promises "nothing tracked, nothing
stored server-side"?** The brief sets out three options — local-only telemetry,
opt-in anonymous beacon, or qualitative-only — with their real costs. This is
Dinis's call, not the designer's. Designs must work under any of the three and
must not bake measurement hooks into the core flow before it is decided.

Until it is answered, we can build and look at the variants but cannot honestly
claim one "won".

## 29 Dec 2026 — three candidates built, chosen from the header

The three are **Marked up**, **Three copies** and **The reply**. They are not the
three themes at `/design/` (issue 059), which stay where they are.

What differs from the scope above, and why:

- **They are layouts of the real home page, not prototypes under
  `website/design/<variant>/`.** The header menu switches between them, so what is
  compared is the page people get, running the tool they get.
- **The words are the same in every design** (until later that day: see below). A candidate that also changed the
  headline would be a test of the headline. The one addition is a worked example,
  labelled as scripted, because the page had no way to show what comes back.
- **The menu replaces the colour menu while the trial runs.** Four designs in five
  colour schemes would be twenty pages to keep right.
- **No measurement hooks.** The choice is kept in the browser that made it, and
  nothing reports it. Comparing by looking and by asking people is open today;
  counting is not, until the question above is answered.
- **No QA-to-docs journeys of their own** (until step 3: see below). The guide's
  screenshots stay in Signal. The candidates are measured in
  `tests/integration/home-workflow.test.mjs`.

## 29 Dec 2026, later — the three become full versions of the redesign plan

Decided the same day, after seeing them live: Signal stays as it is, repairs
aside, and each of the three carries the whole plan that came out of the audit of
the site. So the trial is no longer between layouts of the same words. It is
between today's page and three complete proposals, and a preference can no longer
be put down to the layout alone.

In three steps, each on the QA estate before anything goes further:

1. **Done:** the top menu, the tool and what happens to a result; and the repairs,
   which reach Signal too.
2. **Done:** the home page: a headline for each design and the plan's sections. The
   two sets of words live in the one page, and Signal's is unchanged.
3. **Done (30 Dec):** the other pages: the shared heading and footer, and what the
   audit found on each. The workbench follows the design too, the user guide has
   pictures taken in each, and there is one new page, About and contact.

Claims that need evidence ("~£0.003", "about two minutes") keep their wording in
every design until somebody has the evidence.

Decided by the owner, 30 Dec: `/about/` gives no legal name, country or address, and
the podcast and YouTube tool's own page carries no note about the service behind it,
as in Signal. The Tools page still says it, in every design.

## 30 Dec 2026, later — a fourth candidate, Boil it down

The three were reviewed once more, side by side, and four new directions were built
as working pages to look at. The owner chose one to go into the menu beside them:
**Boil it down** (`boil`). It went onto the QA estate on 30 December, and onto the live
site with v0.1.36 on 1 January 2027, each time on the owner's word. Signal is still
the design the site opens on.

- **The bet:** the page does what the product does. A friend's rambling voice note
  boils down on the first screen to the few words that matter, and a slider brings
  them all back. Nothing in the note is rewritten, and it says that it is scripted.
- **Two rules make the look.** Size is importance, and nothing else is used to stress
  anything. The more a thing has been boiled down, the stronger its colour.
- **The tool stands beside the note, not under it,** because the statement about
  where a recording goes has to be on the first screen in every design.
- **A visitor's own result is on the same slider, made from what a run already
  gives:** the transcript, the debrief, and for "The point" the sentence the debrief
  ends on with its actions. So it steps between three texts. In the example the words
  shrink one by one. For a real recording that needs the model to mark which words to
  keep: a change to `summary-prompt.md`, and a run with a real key to see whether it
  can be trusted. **PROPOSED, does not exist yet.**

Found on the way, in the three that are live: Marked up, Three copies and The reply
had lost every outline drawn in the pages' line colour, because `page-designs.css`
used the name `--line` for a width. It is repaired here, with a test, and live with
v0.1.36.

Seen and left alone, because Signal was not to change: in Signal's workbench on a
phone, the menu of drawing models runs about 20px past its card, and its arrow is cut
off. It still opens. The four on trial do not have it.

## 1 January 2027 — the other three visions too: To scale, All talk and The machine

The owner had seen four visions as working pages and asked for all of them in the
menu. So there are eight designs to choose from: Signal and seven on trial. The three
new ones were on the QA estate for a day, and are **live with v0.1.37** (2 January 2027,
the owner's decision). Signal is still the one visitors see first.

- **To scale** (`scale`) bets on the time it saves. The page is a tape measure as long
  as one voice note, two minutes and twelve seconds, and the debrief is its first eleven
  seconds. A visitor's own result is drawn to scale as well: a bar for the recording, as
  long as it takes to hear, and one for each part of the result, as long as it takes to
  read. The lengths are worked out from what is on screen. Where a browser cannot say how
  long a recording is, the recording has no bar.
- **All talk** (`talk`) bets on recognising somebody. A mouth goes on and on until you
  shut it, and then what mattered is printed on its teeth.
- **The machine** (`machine`) bets on an object everybody has used. The tool is an
  answering machine: a cassette with the recording's name on it, switches, the most a run
  can cost as a red number, and a red button. Nothing is sent by a button that isn't red.

Each is a whole site, as the four before them are, and each keeps the three rules of the
tool: the statement about where a recording goes stands inside it, word for word, on the
first screen; no key is asked for before Run; the caveat stays with the transcript. They
give them another look, not other words.

**What their numbers rest on.** To scale and All talk say how long a result takes to read.
That is its words at 238 a minute, the average for silent reading in English (Brysbaert,
2019). They say how long the recording is when the browser can. Neither is measured on a
person. None of the three needs a run to return more than it does today: what is on the
bars, the teeth and the paper is the debrief as it comes.

**One repair in all seven on trial.** When the debrief could not be written and the rest
could, the page said "Run it again to have another go" and had no such button. Now it has.

**Where a run leaves the reader.** When the key was asked for on a phone, its field was at
the very edge of the window and "Save key and run" below it. Now both are in the window; The
machine keeps the button on its front, below the paper, and shows its top edge. That button
is most of a phone's window below the top of the tool, so the next step started above the
window: 105 pixels in Marked up, 350 in The machine. Now every step starts with its first
line. Somebody who has gone on to read the rest of the page is left where they are while the
tool above them gets longer or shorter. Chrome and Firefox saw to that, except in All talk.
Safari never did, and moved the page by up to 380 pixels when a result came. All of this is
for the seven on trial. Signal was left as it is: in Safari it moves somebody who has read
on, by 150 pixels at the transcript and 230 at the result. Measured in Chrome, Firefox and
Safari's engine, with a journey in Chrome to keep it so.

**On a big monitor.** To scale used to hang on the left of a window wider than 1,620
pixels. Now its marks grow longer there, and the words start and end where the header
does. In all eight designs a check measures where the words of the first screen start and
end, at 1,920 and at 2,560 pixels.

**Words that need more room.** Until the day they went live nobody had looked for words
that do not fit: in a browser set to very large text, on a phone 320 pixels wide, or on a
page the browser has translated. Words stuck out of their buttons, a price in To scale ran out of its block, half the label of one in The
machine was off the paper, and All talk's headline could run out of the window. On a phone
two lines of the builder's talk ended under the label after them, in English as well. All
of it is repaired, and so are the same buttons in the four trial designs that were live, and
one price in Three copies. At the usual size of letters those look as they did.

The first repair of that headline put it in the middle of a phone in Chrome and on the left
in Safari and Firefox, which do not follow `justify-self` outside a grid. No test saw it,
because they all run in Chrome; a picture taken in Safari's engine did, before anything
went live. `pages.test.mjs` now names whatever is in its place by that rule alone.

**For somebody who listens.** To scale's clock changes every second and a screen reader
would have read it out every time. All talk had every word of the mother's in an element of
its own, and VoiceOver stops at each. The clock is silent now, and her talk is read in one
piece.

Still open:

- Put them in front of people, pick one, make it the default and delete the others.
  The comment above the design blocks in `website/vd-tokens.css` lists where they
  live. A date was suggested to the owner for choosing: 12 January 2027.
- **Nobody has run this with a real OpenRouter key.** Every test talks to a scripted
  one. The new image model and the new text-to-speech model are unproven until
  somebody does. The owner will do one run later (30 Dec). It also gives the worked
  example a real infographic, and the kept prices something to be checked against.
- The engine is still fetched from `dev.tools.sgraph.ai`. The production address,
  `tools.sgraph.ai`, does not serve eight of the files this site needs.
