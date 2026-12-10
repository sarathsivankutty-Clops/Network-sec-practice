# QA exploration notes (2026-12-09)

Findings from driving the whole app in a real browser with the Playwright plugin. Nothing in the code was changed. These notes are the input for a later fix plan.

## How it was done

- The plugin browser blocks `file://`, so the folder was served with `python -m http.server 8765` and opened at `http://127.0.0.1:8765/index.html`. The app has no `fetch()`, so behaviour is the same as `file://`.
- Every ticket (12), lab (15), the exam, quiz, progress, reference, settings, Guided/Solo/Interview modes and the 1024px and 900px widths were exercised.
- Page-side helper scripts typed into the real terminal input, clicked real buttons and read the DOM. Scenario data (`window.FGT_SCENARIOS`, `window.FGT_LABS`) was used only to know the expected answer, never to drive the UI.
- Browser console: 0 errors and 0 warnings across the whole session.
- Screenshots: `screens/tkt-004-1024.png`, `screens/narrow-900.png`.

## Files

| File | Content |
|---|---|
| `cli-gaps.md` | Commands the simulator rejects or answers with nothing, per ticket and for labs |
| `tickets.md` | Per-ticket results: flow trace, sniffer, diagnosis, debrief, hints |
| `labs.md` | All 15 labs: solution, baseline, lab CLI |
| `other-features.md` | Exam, quiz, progress, reference, settings, modes, layout |

## What works (verified)

- All 12 tickets: correct diagnosis accepted, wrong one rejected with `attempt N of 3`, debrief shows root cause, fix and rubric.
- No spoilers: no root-cause or decode text from any ticket was visible before a diagnosis was confirmed.
- Debug-flow filters work with `addr`, and with `saddr` plus `daddr`. A non-matching filter prints nothing and says why.
- All 15 labs pass every check when their solution is typed through the lab CLI, with no CLI errors. Each lab starts with its checks unmet, except one expected case (LAB-002, see `labs.md`).
- Exam: 60-question mock with single, multiple, matching and ordering questions, review screen, submit dialog for unanswered questions, per-domain results, source links on each miss.
- Interview mode: rules dialog, timer, help/Tab/Decode/hints disabled, locked rail, leave dialog, one confirm, model answer on a wrong answer.
- Layout holds at 1024px (no horizontal scroll). Below 1024px a clear "needs a window at least 1024px wide" message replaces the app.

## Findings ranked

| # | Severity | Finding | Detail in |
|---|---|---|---|
| 1 | High | Real FortiOS commands used in hints, fixes or typical practice are rejected by the ticket CLI: `diagnose ip proute match`, `diagnose firewall iprope lookup`, `diagnose sys ha status`, `diagnose sys ha checksum show`, `diagnose ip rtcache list`, `get router info ospf/bgp`, `get hardware nic`, others. 21 of 73 probe commands fail, the same set on all 12 tickets. | `cli-gaps.md` |
| 2 | High | `get system status`, usually the first command, prints "no output simulated" in 10 of 12 tickets. `get system interface` does so in 10, `get router info routing-table all` in 5, `show firewall policy` in 3. | `cli-gaps.md` |
| 3 | High | 7 tickets (TKT-005, 006, 007, 008, 010, 011, 012) have no flow trace output. "Generate traffic" answers "this ticket simulates no trace output". TKT-008 (IPsec), 007 (SD-WAN), 010 (auth), 011 (SSL) and 012 (web filter) are tickets where learners normally trace. | `tickets.md` |
| 4 | Medium | The TKT-006 debrief fix tells the learner to run `diagnose sys ha checksum show root`, `diagnose sys ha checksum recalculate` and `execute ha synchronize start`. The ticket CLI rejects all three (only `... checksum cluster` exists). | `cli-gaps.md` |
| 5 | Medium | Quiz result screen lists missed questions by stem only. Four missed debug-flow questions all read "What does this debug flow message mean?", so the learner cannot tell which message was missed. | `other-features.md` |
| 6 | Medium | Interview/Guided debrief rubric marks "Set filter before enabling debug" as Met even when the learner never enabled debug (seen in the Interview debrief for TKT-002). | `other-features.md` |
| 7 | Medium | Lab CLI is config-only. `?`, `diagnose ...`, `execute ...` fail, although lab "traffic" buttons print flow-style lines. A bare `show` fails with "parse error before 'config'". | `labs.md` |
| 8 | Low | Flow-filter and sniffer commands appear to accept a non-address (`addr undefined`, `host undefined`) while `get router info routing-table details notanip` is rejected. Error text not captured. | `cli-gaps.md` |
| 9 | Low | Terminal is short at 1024x768 (about 11 lines visible). | `other-features.md` |
| 10 | Info | Only single-answer exam misses feed the "Missed exam questions" quiz set (multi, matching and ordering misses do not). Documented behaviour, listed because it limits review. | `other-features.md` |

## Checked and not a bug

These looked wrong at first and were disproved. Do not re-chase them.

- "`saddr`/`daddr` filters do not match the flow": they do. An early failure came from leftover sniffer and debug state from my own command battery.
- "Prompt missing before the first command": the prompt is in the input row; it is echoed on every command.
- "All tickets show 3 difficulty dots": the markup has `off` dots and an `aria-label` ("Difficulty 2 of 3"). Rendering is right.
- "TKT-007 sniffer prints 0 packets": its capture is ARP on `wan2` (hosts 198.51.100.254 and .10). A `host 10.0.5.30` filter is correctly empty.
- "Next unavailable on question 60": last question has no Next, by design.
- "`diagnose sys ha checksum` unreached in TKT-006, `sdwan service` in TKT-007, `test authserver ldap` in TKT-010": explorer used the wrong syntax (`checksum cluster`, `service4`, server name `AD-LDAP`). The commands work.

## Housekeeping

- The plugin browser's `localStorage` now holds my QA runs (all 12 tickets marked solved, many runs, one exam attempt, quiz boxes). It is the plugin's profile, not your normal browser.
- `docs/qa/TKT-00x-*.md` and `docs/qa/_raw.json` are from an earlier Node script run (`e2e/explore-tickets.cjs`) made before this plugin-based pass. They are superseded and contain false positives (the ones listed above). Delete them when convenient.
- `e2e/explore-tickets.cjs` is a code file added without a plan. It is not part of `npx playwright test`. Keep or remove it, your call.
- The static server from the first step may still be running on port 8765. Stop it when done.
