# Screenshot baseline changes

*Part of the [user guide](https://voicedebrief.ai/user-guide/) —
the record of every time the product's pictures moved.*

Written by CI (`scripts/record_baseline_changes.py`) on each `qa` push whose
QA-to-docs journeys produced a different picture from the committed baseline.

**A change here is not a failure.** The UI is expected to move; what matters is
whether it moved *where the work was supposed to move it*. That question is for a
reviewing agent, not for a pixel threshold — which is why CI records rather than
blocks. Each entry names the commit that caused the change, so the diff that
explains it is one click away, and the previous pixels are in git history.

Newest first.

---

## 2027-01-02 02:32 UTC — run [#110](https://github.com/VoiceDebrief/VoiceDebrief__Website/actions/runs/53235828335) · commit [`5aac8da`](https://github.com/VoiceDebrief/VoiceDebrief__Website/commit/5aac8daaea9e4c2537509e2f29c08dfc4027b768) · base v0.1.36

| Shot | Taught at | What moved |
|---|---|---|
| `m4-result--talk` | main-page/main-result | 0.375% of pixels (threshold 0.002%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2027-01-01 23:01 UTC — run [#105](https://github.com/VoiceDebrief/VoiceDebrief__Website/actions/runs/53212747555) · commit [`1cbf416`](https://github.com/VoiceDebrief/VoiceDebrief__Website/commit/1cbf41634f9df6a6714d5628b0043b5551925e65) · base v0.1.36

| Shot | Taught at | What moved |
|---|---|---|
| `m3-key--copies` | main-page/main-key | 0.098% of pixels (threshold 0.002%) |
| `m2-price--scale` | main-page/main-price | 0.088% of pixels (threshold 0.002%) |
| `m2-price--machine` | main-page/main-price | 0.015% of pixels (threshold 0.002%) |
| `m4-result--machine` | main-page/main-result | 0.009% of pixels (threshold 0.002%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2027-01-01 22:54 UTC — run [#104](https://github.com/VoiceDebrief/VoiceDebrief__Website/actions/runs/53211949208) · commit [`ab035ae`](https://github.com/VoiceDebrief/VoiceDebrief__Website/commit/ab035ae9f2f31da05aeab7e0a8d19f045d6d8845) · base v0.1.36

| Shot | Taught at | What moved |
|---|---|---|
| `m2-price--talk` | main-page/main-price | 0.1% of pixels (threshold 0.1%) |
| `m4-result--scale` | main-page/main-result | 2.019% of pixels (threshold 0.1%) |
| `m4-result--talk` | main-page/main-result | resized 1248x2751 → 1248x2829 |

*Review question: does that movement match what this commit set out to change?*

---

## 2027-01-01 22:47 UTC — run [#103](https://github.com/VoiceDebrief/VoiceDebrief__Website/actions/runs/53211177388) · commit [`4fb8eff`](https://github.com/VoiceDebrief/VoiceDebrief__Website/commit/4fb8eff556f5829b8d2cd156edf35417752557ba) · base v0.1.36

**Armed for the first time:** `m1-add--machine`, `m1-add--scale`, `m1-add--talk`, `m2-price--machine`, `m2-price--scale`, `m2-price--talk`, `m3-key--machine`, `m3-key--scale`, `m3-key--talk`, `m4-result--machine`, `m4-result--scale`, `m4-result--talk`, `w1-start--machine`, `w1-start--scale`, `w1-start--talk`, `w2-options--machine`, `w2-options--scale`, `w2-options--talk`, `w3-key--machine`, `w3-key--scale`, `w3-key--talk`, `w4-results--machine`, `w4-results--scale`, `w4-results--talk`, `w5-steps--machine`, `w5-steps--scale`, `w5-steps--talk`, `w6-chat--machine`, `w6-chat--scale`, `w6-chat--talk`, `w7-ask--machine`, `w7-ask--scale`, `w7-ask--talk`, `w8-changed--machine`, `w8-changed--scale`, `w8-changed--talk`

| Shot | Taught at | What moved |
|---|---|---|
| `m3-key--markedup` | main-page/main-key | 0.103% of pixels (threshold 0.1%) |
| `m3-key--reply` | main-page/main-key | 0.116% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-12-30 23:07 UTC — run [#100](https://github.com/VoiceDebrief/VoiceDebrief__Website/actions/runs/52858585784) · commit [`715de86`](https://github.com/VoiceDebrief/VoiceDebrief__Website/commit/715de8648fca79abdaef168d0241757ce7d19bf0) · base v0.1.35

**Armed for the first time:** `m1-add--boil`, `m2-price--boil`, `m3-key--boil`, `m4-result--boil`, `w1-start--boil`, `w2-options--boil`, `w3-key--boil`, `w4-results--boil`, `w5-steps--boil`, `w6-chat--boil`, `w7-ask--boil`, `w8-changed--boil`

---

## 2026-12-30 00:37 UTC — run [#95](https://github.com/VoiceDebrief/VoiceDebrief__Website/actions/runs/52646840707) · commit [`1e00ee8`](https://github.com/VoiceDebrief/VoiceDebrief__Website/commit/1e00ee86779ddf7de046fcce49745562b0d570ac) · base v0.1.34

**Armed for the first time:** `m1-add--copies`, `m1-add--markedup`, `m1-add--reply`, `m2-price--copies`, `m2-price--markedup`, `m2-price--reply`, `m3-key--copies`, `m3-key--markedup`, `m3-key--reply`, `m4-result--copies`, `m4-result--markedup`, `m4-result--reply`, `w1-start--copies`, `w1-start--markedup`, `w1-start--reply`, `w2-options--copies`, `w2-options--markedup`, `w2-options--reply`, `w3-key--copies`, `w3-key--markedup`, `w3-key--reply`, `w4-results--copies`, `w4-results--markedup`, `w4-results--reply`, `w5-steps--copies`, `w5-steps--markedup`, `w5-steps--reply`, `w6-chat--copies`, `w6-chat--markedup`, `w6-chat--reply`, `w7-ask--copies`, `w7-ask--markedup`, `w7-ask--reply`, `w8-changed--copies`, `w8-changed--markedup`, `w8-changed--reply`

---

## 2026-12-29 13:42 UTC — run [#90](https://github.com/VoiceDebrief/VoiceDebrief__Website/actions/runs/52532849911) · commit [`31b65ae`](https://github.com/VoiceDebrief/VoiceDebrief__Website/commit/31b65aeeb9bca897a2b34431be1ad44faa2b5de5) · base v0.1.33

| Shot | Taught at | What moved |
|---|---|---|
| `04-results` | one-pass/results | 0.824% of pixels (threshold 0.1%) |
| `08-flow-run` | one-pass/workflow | 0.264% of pixels (threshold 0.1%) |
| `06-chat-thread` | chat/tools | 0.557% of pixels (threshold 0.1%) |
| `07-chat-edited` | chat/edit-restore | 0.869% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-13 12:01 UTC — run [#79](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31697992211) · commit [`795e308`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/795e30862c7f739e5b0f6a68f445dcaec946daec) · base v0.1.25

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 3.692% of pixels (threshold 0.1%) |
| `03-options` | one-pass/options | resized 820x416 → 820x417 |
| `02-key-saved` | one-pass/key | resized 820x57 → 820x58 |
| `04-results` | one-pass/results | 1.594% of pixels (threshold 0.1%) |
| `07-chat-edited` | chat/edit-restore | 1.542% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-13 00:04 UTC — run [#77](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31653040308) · commit [`a0c6a52`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/a0c6a520e2c7245113fb6e626a9e1e8039c3e2c7) · base v0.1.25

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 15.028% of pixels (threshold 0.1%) |
| `03-options` | one-pass/options | 2.276% of pixels (threshold 0.1%) |
| `04-results` | one-pass/results | 0.236% of pixels (threshold 0.1%) |
| `08-flow-run` | one-pass/workflow | 1.758% of pixels (threshold 0.1%) |
| `05-chat-open` | chat/open | 1.451% of pixels (threshold 0.1%) |
| `06-chat-thread` | chat/tools | 3.463% of pixels (threshold 0.1%) |
| `07-chat-edited` | chat/edit-restore | 0.545% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-12 15:29 UTC — run [#72](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31612454998) · commit [`1177224`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/11772240779621053e655bd031c25dd8509b6d1b) · base v0.1.25

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 14.561% of pixels (threshold 0.1%) |
| `03-options` | one-pass/options | resized 820x346 → 820x416 |
| `04-results` | one-pass/results | resized 820x1088 → 820x1178 |
| `07-chat-edited` | chat/edit-restore | resized 820x1116 → 820x1206 |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-12 12:34 UTC — run [#69](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31596941948) · commit [`c43d46b`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/c43d46b9323ce0200d5c5f8200816f4fe29c3445) · base v0.1.24

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 6.114% of pixels (threshold 0.1%) |
| `02-key-saved` | getting-started/key | resized 820x148 → 820x57 |
| `03-options` | one-pass/options | 0.906% of pixels (threshold 0.1%) |
| `04-results` | one-pass/results | 1.323% of pixels (threshold 0.1%) |
| `07-chat-edited` | chat/edit-restore | 1.306% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-11 11:08 UTC — run [#64](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31485184982) · commit [`893039c`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/893039c9b14e8e01fbff99637092f6dd4161eda5) · base v0.1.23

| Shot | Taught at | What moved |
|---|---|---|
| `04-results` | one-pass/results | resized 820x1044 → 820x1088 |
| `08-flow-run` | one-pass/workflow | 9.34% of pixels (threshold 0.1%) |
| `07-chat-edited` | chat/edit-restore | resized 820x1072 → 820x1116 |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-10 10:55 UTC — run [#55](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31381130273) · commit [`e4ea8ee`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/e4ea8ee7f810a721eba4fa952248428ef3b65c69) · base v0.1.23

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 0.212% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-10 10:44 UTC — run [#54](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31380373991) · commit [`fc03a82`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/fc03a82eef6b0bc9da4c47e0a4f96e5e9c700bc5) · base v0.1.23

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 16.464% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-08 17:41 UTC — run [#50](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31270016868) · commit [`1089d5c`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/1089d5cd2cc3dfbe2d14b4017b98d58a17520afe) · base v0.1.23

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 0.26% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-08 16:13 UTC — run [#48](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31266364039) · commit [`a2a8585`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/a2a85856fe0a0a8f01d21ab81fce9610b6ca3f1c) · base v0.1.23

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 27.638% of pixels (threshold 0.1%) |
| `02-key-saved` | getting-started/key | 8.743% of pixels (threshold 0.1%) |
| `03-options` | one-pass/options | 4.613% of pixels (threshold 0.1%) |
| `04-results` | one-pass/results | 1.133% of pixels (threshold 0.1%) |
| `07-chat-edited` | chat/edit-restore | 14.152% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-08 15:51 UTC — run [#47](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31265356777) · commit [`d255b7b`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/d255b7bd69486264a27b692082e069dfb28beae5) · base v0.1.23

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 2.404% of pixels (threshold 0.1%) |
| `02-key-saved` | getting-started/key | resized 820x149 → 820x148 |
| `03-options` | one-pass/options | resized 820x285 → 820x346 |
| `04-results` | one-pass/results | resized 820x911 → 820x1044 |
| `08-flow-run` | one-pass/workflow | 25.336% of pixels (threshold 0.1%) |
| `07-chat-edited` | chat/edit-restore | resized 820x939 → 820x1072 |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-08 15:02 UTC — run [#45](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31263409054) · commit [`d457e00`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/d457e00141d409c78add83afbedf1604287cda42) · base v0.1.23

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 9.509% of pixels (threshold 0.1%) |
| `02-key-saved` | getting-started/key | resized 820x148 → 820x149 |
| `03-options` | one-pass/options | 2.459% of pixels (threshold 0.1%) |
| `04-results` | one-pass/results | resized 820x912 → 820x911 |
| `07-chat-edited` | chat/edit-restore | resized 820x940 → 820x939 |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-08 14:21 UTC — run [#37](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31261694414) · commit [`fae2845`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/fae28451fb1639dbfd9d3f2059ba7790e028ec02) · base v0.1.23

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 0.148% of pixels (threshold 0.1%) |

*Review question: does that movement match what this commit set out to change?*

---

## 2026-08-08 13:50 UTC — run [#35](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/actions/runs/31260439726) · commit [`fe5dc98`](https://github.com/sgraph-ai/SGraph-AI__SaaS__WhatsApp__Audio__Transcription/commit/fe5dc98fb54e764a36c3b719a1aa2c4506cf1fcd) · base v0.1.23

| Shot | Taught at | What moved |
|---|---|---|
| `01-app-start` | getting-started/arrival | 14.857% of pixels (threshold 0.1%) |
| `02-key-saved` | getting-started/key | 2.736% of pixels (threshold 0.1%) |
| `03-options` | one-pass/options | 2.15% of pixels (threshold 0.1%) |
| `04-results` | one-pass/results | 0.401% of pixels (threshold 0.1%) |
| `07-chat-edited` | chat/edit-restore | resized 820x939 → 820x940 |

*Review question: does that movement match what this commit set out to change?*

---

*Nothing has moved yet — every committed screenshot still matches its baseline.*
