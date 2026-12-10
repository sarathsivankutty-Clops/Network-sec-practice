# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

FortiGate Troubleshooting Lab: an offline, single-user practice simulator for FortiOS 7.4 troubleshooting. Plain HTML/CSS/JS. The app has no runtime dependencies and no build step. `package.json` exists only for the Playwright dev dependency used by `e2e/` and the `start`/`test` scripts. No linter. A local git repository (no remote).

The Network Lab (`core/`, `server/`, `content/`) is the exception to the offline rule: it needs `npm start` (Node 26, no third-party packages). See `docs/adr/0003-local-server-and-sqlite.md`.

It is used for NSE 4 (FortiOS 8.0) exam practice: troubleshooting tickets, configuration labs and an exam simulator. Read `docs/nse4-fos80-context.md` (exam blueprint, 8.0 CLI reference, source locations, content gaps) before planning or writing exam content. TKT-001 to TKT-004 and the command dataset still target 7.4; everything else targets 8.0.

## Commands

- Run the app: open `index.html` in a browser (`file://`). Minimum window width 1024px.
- Run the server: `npm start`, then http://127.0.0.1:4173/ (`PORT` changes the port).
- Command catalogs: `python build_catalogs.py` regenerates `data/catalogs/*.json` from the lists in `docs/research/`. Never edit the JSON by hand.
- Run unit tests: `node tests/run-all.cjs` (or `npm test`). The `FILES` list in that script is what runs, so add new test files there. Each file also runs alone. `ONLY=<substring>` runs only tests whose name contains it (shared `tests/harness.cjs`), e.g. `ONLY=conserve node tests/verify-engine.cjs`. They cover the engines, storage, quiz modules and `index.html` consistency (every script tag exists, every file has a tag, order rules, `QUIZ_FOR_SCENARIO` and the `LABS` list match the files).
- Run browser tests: `npx playwright test` (specs in `e2e/`, opened over `file://`; first time `npm install` and `npx playwright install chromium`). They cover the UI: every view, a ticket CLI command, a lab, the exam, quiz, reference search, progress export. Each test fails on any console or page error.
- Run one browser test: `npx playwright test -g "<title substring>"`.
- QA explorer: `node e2e/explore-tickets.cjs [ticket-id ...]` drives tickets through the real UI and writes findings to `docs/qa/`. It is not part of `playwright test`.
- Command tree: `python build_cli_tree.py` regenerates `data/fortios-tree.js` from `docs/research/fortios-{diagnose,execute,config}.md`.
- Dataset: `python build_dataset.py` writes only `fortigate_cli_dataset.json`, and its output currently differs from the committed JSON (the ARP, proute and ippool entries were hand-edited in the JSON and are not in the script), so do not run it without diffing first. After any change to the JSON run `python build_wrapper.py`. It regenerates `data/reference-data.js` (the JSON wrapped as `window.FGT_DATASET` / `module.exports`).

## Constraints

- Must keep working from `file://`: no ES modules, no CDN assets, and `fetch()` only in code that first checks `location.protocol !== 'file:'` (Network Lab and `js/app-backup.js`).
- Every module in `data/`, `scenarios/`, `labs/` and `exam/`, and every engine module in `js/`, is an IIFE that attaches to `window` and also sets `module.exports` for the Node tests. Keep both. The UI files (`js/app*.js`) attach to `window` only.
- Script order in `index.html` matters: data, scenarios (`scenarios/helpers.js` before the tickets that use it), `cli-tree`, `device-render` (and any renderer files), `cli-engine`, `storage`, `topology`, `quiz-engine`, lab scripts, exam scripts, the `app-*.js` view files, then `app`. `tests/verify-index.cjs` enforces this.

## Architecture

`docs/ui-contract.md` is the API contract between the UI and the engine (scenario shape, session methods, debrief shape, Storage and QuizEngine APIs). Read it before touching either side, and update it when an API changes. `docs/lab-ui-ux-plan.md` holds the UX rules (modes, flows, color tokens, accessibility, edge states); code comments and behavior follow it.

- `js/cli-tree.js`: pure parser. Maps raw FortiOS input (abbreviations, `?`, Tab, `| grep`, version-drift errors) to an action id such as `debug.flow.filter.addr` plus args.
- `data/fortios-tree.js` (generated): every command in the FortiOS 8.0.3 CLI Reference. `cli-tree.js` uses the hand-written tree first and this one as a fallback, which yields the action `doc` (accepted, no simulated output). Add real behaviour as a hand-tree node, never in the generated file.
- `js/device-render.js`: renderer registry (`register`, `render`, `ids`). Generates `synthetic` output from `scenario.device` for commands a ticket has no hand output for; `cli-engine.js` calls it only when `scenario.outputs` lacks the command (hand output always wins). `register` requires a `sourceUrl`, a tier of docs|kb|adapted and a golden file `tests/golden/<actionId>.txt`. Tested by `tests/verify-renderers.cjs`. The first line of a golden file is `SOURCE: <url> | TIER: <tier> | VERSION: <x> | CHECKED80: yes|no`. A renderer returns `null` when no source covers the case; record unsourced or partial formats in `docs/qa/unsourced-commands.md`. Renderers live in `js/device-renderers/<area>.js`; `system.js` covers status, performance, interface, global, hardware sysinfo/nic, sys top and crashlog (tests: `tests/verify-renderers-system.cjs`); `routing.js` covers routing tables and policy routes; `l2.js` covers ARP, interface addresses and `netlink interface list <if>` (tests: `tests/verify-renderers-l2.cjs`).
- `js/cli-engine.js`: stateful session per run. Interprets action ids against a scenario (outputs, traffic, sniffer captures, sessions, filters, debug flags), applies mode rules, grades the diagnosis and builds the debrief.
- `scenarios/*.js`: one ticket each, pure data pushed onto `window.FGT_SCENARIOS`. Output lines carry a `semanticKey` that links to `rootCause.semanticKeys`, `keyLineSemanticKeys` and `decodes`.
- `data/device-models.js`: `window.FGT_DEVICES[scenarioId]`, per-ticket device state for renderers. `createSession` copies it to `scenario.device` when absent. `tests/verify-devices.cjs` checks it against each ticket's outputs.
- `js/storage.js`: `localStorage` persistence (key `fgt_lab_state_v1`), progress rollups, quiz Leitner boxes. `createStorage(backingStore)` allows an in-memory store in tests.
- `js/quiz-engine.js`: recall questions, including ones built from the user's missed commands.
- `js/topology.js`: pure SVG renderer for ticket and lab diagrams. Ticket diagrams come from `scenario.topology`; lab diagrams are in `data/lab-diagrams.js`.
- `js/app.js`: UI shell, routing, home, scenarios, ticket workspace and terminal. Builds DOM with the `h()` helper into `index.html`'s shell. Views in their own files, each `window.FGT<Name>View(ui)` returning its entry points: `app-quiz.js`, `app-progress.js`, `app-reference.js`, plus `app-labs.js` and `app-exam.js`. The `ui` object (built at the end of `app.js`) carries shared helpers and state (`app`, `h`, `$`, `render`, ...). A new view file must list every `app.js` helper it uses in its `ui` destructuring; a missing one only fails at run time, so add an e2e test for it.

Configure-and-verify labs (`docs/adr/0001-configure-and-verify-labs.md`):

- `data/config-schema.js`: the only config tables and fields the CLI accepts.
- `js/config-engine.js`: `config`/`edit`/`set`/`next`/`end` shell over plain object state.
- `js/lab-sim.js`: behaviour simulator (routing, policy and NAT, SD-WAN, IPsec, HA, DHCP, UTM, authentication, logging) derived from config state.
- `js/lab-engine.js`: lab session and verify commands, built on `lab-sim`; `check()` runs each lab's `test(sim)` functions against the same simulator.
- `labs/*.js`: one lab each, pushed onto `window.FGT_LABS`. The UI (`js/app-labs.js`) must not read `checks` or `solution` directly.

Adding a lab touches: the file in `labs/`, its entry in `data/lab-diagrams.js`, its `<script>` tag in `index.html`, the `LABS` list in `tests/verify-labs.cjs`, and the schema or simulator if it needs new fields.

Exam simulator: `js/exam-engine.js` (pure), `exam/helpers.js` plus one file per blueprint domain, UI in `js/app-exam.js`. Questions are original, each with a `docs.fortinet.com` source.

Adding a scenario touches: the new file in `scenarios/`, its `<script>` tag in `index.html`, `QUIZ_FOR_SCENARIO` in `js/app.js`, and `tests/verify-engine.cjs`. It also needs a device block in `data/device-models.js`. In `tests/verify-devices.cjs`, update the hardcoded scenario count, and add the id to `NO_HAND_STATUS` if the ticket has no `get.system.status` output. `tests/verify-coverage.cjs` requires every ticket to answer the commands in `tests/target-commands.cjs`; list unavoidable failures in its `KNOWN_GAPS`. A new command needs a node in `cli-tree.js` and handling in `cli-engine.js`.

## Network Lab

`core/` and `server/` are CommonJS and server side only; `index.html` does not load them.

- `content/topologies/*.json` describe healthy networks; `content/scenarios/*.json` add faults, questions, a diagnosis, a solution and checks. `core/content.js` rejects unknown keys and names.
- `core/net-sim.js` derives DHCP leases and reachability from configuration. `core/catalog.js` decides whether input is a documented command.
- `core/personas/<os>.js` (ios, windows, linux, fortios) print from the simulator; `core/pipe.js` applies each platform's output filters in `personas/index.js`. The `fortios` persona reuses `js/cli-tree.js`, `js/config-engine.js` and `js/device-renderers/`. Devices with `os: "none"` (provider cloud) have no CLI.
- `tests/net/coverage.cjs` fails when a curated command in `docs/research/{cisco-ios,windows,linux}.md` is neither simulated nor listed in `tests/net/known-gaps.json`; update that file when adding a handler.
- A handler whose layout has no sample in `tests/golden-net/` (first line `SOURCE: <url>`) returns `approximate: true`. Unhandled but documented commands print `(output not simulated)`.
- UI: `js/app-netlab.js` (picker, workspace, `window.FGTApi`), `app-netlab-map.js`, `app-netlab-console.js`; browser tests in `e2e/netlab.spec.cjs`, run against a server that Playwright starts on port 4183.
- `server/store.js` keeps Network Lab runs and one daily backup of browser progress in `progress.db` (`FGT_DB` overrides). `js/app-backup.js` mirrors `localStorage` there and restores only into an empty browser. `file://` and `http://127.0.0.1` have separate browser storage; move progress between them with Export and Import.
- `core/session.js` is the only place that sees answers. `server/server.js` exposes it, serves an allow list of folders and listens on 127.0.0.1 only.
- A new scenario needs only its JSON file: `tests/net/scenarios.cjs` checks that the healthy network passes, the faults break it, the solution fixes it and the view hides the answer.

## Invariants

- **No spoilers before commit.** The UI never reads `scenario.rootCause`, `pipeline`, `decodes` or `interview`; it gets them only through `session.decodeLine()` or the returned debrief. Public lines expose only `{ lineId, text }`. Titles, topology labels, outputs, CSS classes and pre-commit decode text must not hint at the answer.
- **Provenance honesty.** Every output block has a tier (`docs`, `kb`, `adapted`, `synthetic`). Simulator-generated confirmations are always `synthetic`.
- **Dataset sourcing.** `build_dataset.py` holds only commands and output found in the cited Fortinet sources (scraped pages in `.firecrawl/`). Mark gaps `"not found"`; never invent output. Its self-check requires a `source_url` on every entry and samples of at most 15 lines.
- Asking for an unknown IP, policy ID or host must not return another target's data.
