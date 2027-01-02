# Tests

Three layers, wired into CI (`.github/workflows/ci-pipeline.yml`): **unit + integration
gate the release** (a failure means no tag and no deploy); **QA** checks the live site
after each deploy.

## Fixtures (`fixtures/`)
Genuine WhatsApp voice notes (Opus in Ogg, mono, 48 kHz), recorded by Dinis on
5 Aug 2026 — the "laptop download" and Android-export cases. Also served to users as
the app's clickable samples (`website/app/samples/`).

## Unit (`unit/`) — `node --test --test-concurrency=1 tests/unit/*.test.mjs`
Pure-module tests, no browser, no network: `audio-normalise` (the issue-025 sniffing
matrix against real fixture bytes), `config` (GBP formatting, `?origin=` override),
`debug-store` (exchange capture, pending→done folding, prompt overrides, the
transport-level transcription-prompt override). Node 20+ (File/Blob globals).

One file at a time, because `i18n` and `baseline-changes` break the real site files on
purpose, to see a check fail, and put them back; `models`, `designs`, `csp` and
`home-anchors` read the whole site. Side by side, one of them now and then met a folder
that was gone a moment later (the QA run for 20ba9a0). For the same reason, don't edit
the site while these run.

While the design trial runs, a page holds two sets of words in one file: today's,
and in `<template>`s those of the designs on trial. A test that reads a page asks
`unit/page-versions.mjs` for it as each design shows it, and for the footer they
share. `designs` checks what they say against the workflow, the tool and the scripted
demo, that no rule of theirs can reach Signal, and that no design gives one of the
pages' own names (`--line`, `--ink`) a value that is not a colour; what a page counts
or measures out loud it also counts (seconds, people, things said). `home-anchors` that
every published address is there in each; `user-guide` that each design shows one
whole guide, with its own pictures.

## Integration (`integration/app-boot.test.mjs`) — `node tests/integration/app-boot.test.mjs`
Boots the real app headless (Playwright) and exercises everything that works without
an OpenRouter key: engine import, the full `window.__tool` action contract from the
manifest, real-fixture ingest, sample chips, the debug pane's three views, prompt
override round-trip, and the workbench used from a keyboard: the drop zone opens
with Enter and Space, a closed pane is out of the way, Escape closes an open one. Env knobs: `TOOLS_ORIGIN` (default dev.tools.sgraph.ai),
`MIRROR_DIR` (serve the origin from a local mirror in sandboxed environments),
`CHROMIUM_PATH`, `SITE_DIR`.

`integration/home-workflow.test.mjs` holds the home page to its promises: no key
before Run, the statement and the caveat where they belong, a labelled demo that sends
nothing. It then measures every design at ten window sizes, laptops and phones with
their browser's own bars included. The designs on trial are measured twice, the second
time in slightly wider letters, because another system draws the same words wider and a
first screen that fits to the pixel on one is cut off on the next. On two big monitors
the words of the first screen have to stand in the middle, as the header does.

`integration/home-journeys.test.mjs` walks the home page's tool from arrival to a
saved file, in Signal and in the designs on trial, on the days when something goes
wrong. Every button is pressed by the name it has in that design, and a design that
promises something of its own has a journey for it: To scale's bars, All talk's mouths,
the red button of The machine. On a phone it also measures where each step of a run leaves
the reader, and that somebody who has read on is not moved. Two journeys look for words
that do not fit: on the smallest phone and in large letters, and on a page the browser has
translated. One listens: what moves by itself may not be read out. `integration/scripted-openrouter.mjs` answers,
misbehaves on request, and keeps a list of everything it was sent. One journey at a
time: `node tests/integration/home-journeys.test.mjs "copies: stopped"`.

`integration/pages.test.mjs` opens every page it finds, in every design: it has to
fit a phone, raise no error and let a keyboard past the header. It reads the contrast
of every line of text against what is painted behind it, a component's own drawing
included. It holds scripts and
typefaces back for a moment, as a network does, and measures whether anything already
on screen moves. It names what is in its place by a rule that Safari and Firefox do not
follow. With `SITE_DIR` set to a full build it covers the pages a build
writes as well. One page at a time: `node tests/integration/pages.test.mjs /about/`.

## QA (`qa/live-site-check.mjs`) — `node tests/qa/live-site-check.mjs`
Plain fetches against the LIVE site (`LIVE_URL` overridable): pages, `version.txt`
(waits for CDN propagation when CI passes `EXPECT_VERSION`), every `?v=`-stamped asset
resolves (the issue-026 class), manifest/prompts/samples reachable, engine origin up
with CORS `*`.

## Keyed end-to-end (in-session, not CI)
LLM round-trips cost real money, so they run in-session with a spend-capped key: the
full pass (transcript → summary → infographic), debug capture of all three exchange
kinds, OpenRouter generation/key/model lookups, and the prompt override verified on
the wire. `playwright/` keeps the earlier smoke + ogg-variant scripts.
