# Command Coverage and Output Fidelity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every command in the target list works on all 12 tickets with output whose format matches a cited real source, plus flow traces for the 7 tickets without one and the small bugs from `docs/qa/`.

**Architecture:** Each ticket gets a `device` data block (`data/device-models.js`). Pure renderers in `js/device-render.js` turn that block into command output, one cited source each. `cli-engine.js` looks up a ticket's hand-written `outputs[actionId]` first, then a renderer, then the existing "not simulated" or real-error text. Flow traces stay hand-authored per ticket.

**Tech Stack:** Plain JS IIFE modules (window plus `module.exports`), Node assert tests via `tests/harness.cjs`, Playwright specs in `e2e/`. Source research with the Firecrawl tools and `.firecrawl/*.md`.

**Spec:** `docs/superpowers/specs/2026-12-09-command-coverage-design.md`. Findings: `docs/qa/README.md`, `cli-gaps.md`, `tickets.md`, `other-features.md`.

## Global Constraints

- Offline `file://`: no `fetch()`, no ES modules, no CDN assets.
- Engine and data modules are IIFEs that attach to `window` (or `root.FGTLab`) and set `module.exports`. UI `js/app*.js` files attach to `window` only.
- Script order in `index.html` is enforced by `tests/verify-index.cjs`. New files need a tag and must be covered by that test.
- Provenance tiers: `docs` (docs.fortinet.com), `kb` (Fortinet community KB), `adapted` (third-party or reshaped), `synthetic` (simulator generated). Generated output is `synthetic`, its `sourceUrl` points at the format source, and the note names the source tier.
- A renderer ships only with a cited source URL and a golden sample copied from it. No source, no renderer: record the command in `docs/qa/unsourced-commands.md` and stop for the user.
- Hand-written ticket `outputs[...]` always win over renderers. Unknown IP, policy ID or host must not return another target's data.
- No spoilers: generated output must not carry `rootCause` text or `semanticKey`s that mark the answer before a diagnosis is confirmed.
- The project is not a git repository. "Verify" steps replace commits: run `node tests/run-all.cjs` and, from Task 12 on, `npx playwright test`.
- Update `docs/ui-contract.md` and `CLAUDE.md` when an API or file list changes.

## Review Focus

- `get system status` with `| grep -i serial` and abbreviated forms (`get sys stat`) still works on all tickets once rendered.
- A renderer given a target the device model lacks (IP, policy ID, interface) returns the "not simulated" message, never another target's data.
- Interface IPs, policy IDs and routes agree across `get system interface`, routing table, `show firewall policy`, `diagnose ip proute match` and `diagnose firewall iprope lookup` for the same ticket.
- Interview mode: new commands respect the no-help, no-decode rules and add no spoiler lines.
- A command run with debug on or a sniffer armed (leftover state) does not change renderer output.
- Provenance badge on every generated block reads Synthetic and links the format source.

---

## File Structure

| File | Responsibility |
|---|---|
| `tests/target-commands.cjs` (create) | The target command list: `{ cmd, area }[]`. Seeded from `BATTERY` in `e2e/explore-tickets.cjs:37` |
| `tests/verify-coverage.cjs` (create) | Runs every target command on all 12 tickets; ledger `KNOWN_GAPS` shrinks to empty |
| `data/device-models.js` (create) | `window.FGT_DEVICES[ticketId]` device blocks |
| `js/device-render.js` (create) | Renderer registry and `render()` |
| `js/device-renderers/*.js` (create) | One file per area: `system`, `routing`, `firewall`, `ha`, `vpn`, `sdwan`, `misc`. Each registers its commands |
| `tests/golden/<actionId>.txt` (create) | Golden sample per renderer: first line `SOURCE: <url> | TIER: <tier> | VERSION: <v> | CHECKED80: yes/no`, then the sample |
| `tests/verify-renderers.cjs`, `tests/verify-devices.cjs` (create) | Golden, consistency and no-spoiler tests |
| `js/cli-tree.js`, `js/cli-engine.js` (modify) | New nodes, renderer fallback, bug fixes |
| `scenarios/*.js` (modify) | `traffic[].flowOutput` for the 7 tickets, `snifferCaptures` where meaningful |
| `docs/qa/unsourced-commands.md` (create) | Commands with no findable format |

Script order addition in `index.html`: `data/device-models.js` after `data/reference-data.js`; `js/device-render.js` and `js/device-renderers/*.js` after `js/cli-tree.js` and before `js/cli-engine.js`.

---

### Task 1: Coverage test and target list

**Files:**
- Create: `tests/target-commands.cjs`, `tests/verify-coverage.cjs`
- Modify: `tests/run-all.cjs` (add the new test)

**Interfaces:**
- Produces: `module.exports = TARGETS` where `TARGETS: { cmd: string, area: 'system'|'routing'|'firewall'|'ha'|'vpn'|'sdwan'|'misc' }[]`. `tests/verify-coverage.cjs` exports nothing; it defines `KNOWN_GAPS: Set<string>` of `"<ticketCode> <cmd>"`.

- [ ] **Step 1:** Create `tests/target-commands.cjs` from the 73 `BATTERY` entries in `e2e/explore-tickets.cjs:37-52`, adding every command named in ticket `hints`, `rootCause.fix`, and `expectedSequence`, and every command in `window.FGT_DATASET.commands`. Assign each an `area`. Do not invent commands: only commands already present in those sources.
- [ ] **Step 2:** Write test `every target command works on all 12 tickets` in `tests/verify-coverage.cjs`. For each ticket (`CLIEngine.createSession(scenario, 'guided')`) and target, run `session.runCommand(cmd)`. A command fails if parse status is an error or the output block is the "no output simulated" text. Pass only if each failure is in `KNOWN_GAPS`.
- [ ] **Step 3:** Run `node tests/verify-coverage.cjs`. Expected: FAIL, listing every failing pair. Paste that list into `KNOWN_GAPS` so the test passes today. Add a second test `KNOWN_GAPS has no stale entries` that fails if a listed pair now works.
- [ ] **Step 4:** Add the file to `tests/run-all.cjs`. Run `node tests/run-all.cjs`. Expected: all pass.

### Task 2: Rubric "set filter before enabling debug" fix

**Files:**
- Modify: `js/cli-engine.js` (the debrief rubric near line 1228-1380, search for "Set filter before enabling debug")
- Test: `tests/verify-engine.cjs`

**Interfaces:**
- Produces: rubric item `status: 'met'|'missed'|'na'`; `na` when debug was never enabled.

- [ ] **Step 1:** Write test `rubric filter-before-debug is not applicable when debug never enabled`: run TKT-002 (`rpf`) in Interview mode with `get system status` only, confirm a wrong diagnosis, assert the rubric item for "Set filter before enabling debug" is not `met` and equals `na`.
- [ ] **Step 2:** Run `ONLY="filter-before-debug" node tests/verify-engine.cjs`. Expected: FAIL.
- [ ] **Step 3:** Implement the `na` branch where the rubric item is computed. In `js/app.js` render `na` as "Not applicable" in neutral colour (follow the existing met/missed class pattern, no new colour token).
- [ ] **Step 4:** Run the test, then `node tests/run-all.cjs`. Expected: PASS. Update `docs/ui-contract.md` debrief shape.

### Task 3: Quiz result text and most-missed grouping

**Files:**
- Modify: `js/app-quiz.js` (result list), `js/quiz-engine.js` (question `detail` field), `js/storage.js` or `js/app-progress.js` (most-missed key)
- Test: `tests/verify-engine.cjs`, `e2e/smoke.spec.cjs`

**Interfaces:**
- Produces: each question object exposes `detail: string` (the quoted message or command that distinguishes it, empty if none). Most-missed rollup key is the command with its trailing numeric/IP argument removed.

- [ ] **Step 1:** Write test `quiz question exposes distinguishing detail`: for the debug-flow set, all 6 questions have distinct non-empty `detail`. Write test `most-missed groups show firewall policy variants`: record misses of `show firewall policy 4` and `show firewall policy`, assert one row with count 2.
- [ ] **Step 2:** Run both, expected FAIL.
- [ ] **Step 3:** Implement `detail` in `quiz-engine.js` from the question's quoted `msg=` or command text; show it under the stem in the result list. Normalise the most-missed key in the rollup.
- [ ] **Step 4:** Extend the quiz e2e test to assert the result screen shows a `detail` for a missed debug-flow item. Run `node tests/run-all.cjs` and `npx playwright test`. Expected: PASS.

### Task 4: Input validation check and lab `show` error

**Files:**
- Modify: `js/cli-tree.js`, `js/config-engine.js` (bare `show` error)
- Test: `tests/verify-engine.cjs`, `tests/verify-labs.cjs`

- [ ] **Step 1:** Write test `flow filter and sniffer reject undefined as address`: `diagnose debug flow filter addr undefined` and `diagnose sniffer packet any "host undefined" 4 5` both return an error block. Write test `lab bare show names the missing argument`: expect the error to reference the missing table, not `config`.
- [ ] **Step 2:** Run. If the first test already passes, the QA finding was an artifact: record that in `docs/qa/cli-gaps.md` section 4 and keep the test. If it fails, validate the host token in `parseSnifferArgs` (`js/cli-engine.js:137`) with `isValidIp`/hostname regex.
- [ ] **Step 3:** Fix the lab `show` error text in `config-engine.js`.
- [ ] **Step 4:** Run `node tests/run-all.cjs`. Expected: PASS.

### Task 5: Renderer registry and engine fallback

**Files:**
- Create: `js/device-render.js`, `tests/verify-renderers.cjs`
- Modify: `js/cli-engine.js` (before `emitScenarioOutput` at the `let spec = scenario.outputs[a]` branch, ~line 896), `index.html`, `tests/verify-index.cjs`, `CLAUDE.md`, `docs/ui-contract.md`

**Interfaces:**
- Produces:
  - `register(actionId: string, entry: { sourceUrl: string, tier: 'docs'|'kb'|'adapted', version: string, checked80: boolean, render(device: object, args: object): string[] | null }): void`
  - `render(actionId: string, device: object | undefined, args: object): { lines: {text: string, semanticKey: null}[], provenance: 'synthetic', sourceUrl: string, note: string } | null`
  - `ids(): string[]`
  - `register` throws if `sourceUrl` is empty or the golden file `tests/golden/<actionId>.txt` is missing (checked only in Node).
- Consumes: scenario field `device` (Task 6).

- [ ] **Step 1:** Write tests: `register rejects an entry without sourceUrl`; `render returns null when device missing`; `engine uses renderer when ticket has no hand output`; `engine prefers hand output over renderer`. Use a fake action id registered in the test.
- [ ] **Step 2:** Run, expected FAIL (module missing).
- [ ] **Step 3:** Implement `js/device-render.js` as an IIFE exposing `root.FGTLab.DeviceRender` and `module.exports`. In `cli-engine.js`, when `scenario.outputs[a]` is absent, call `DeviceRender.render(a, scenario.device, args)`; a non-null result is emitted with its provenance; null falls through to the existing text.
- [ ] **Step 4:** Add the script tag after `js/cli-tree.js`; extend `verify-index.cjs` to require renderer files before `js/cli-engine.js`. Update docs. Run `node tests/run-all.cjs`. Expected: PASS.

### Task 6: Device model schema and TKT-001 to TKT-004 data

**Files:**
- Create: `data/device-models.js`, `tests/verify-devices.cjs`
- Modify: `scenarios/*.js` of tickets 001-004 only through the loader (see Step 3), `index.html`, `tests/run-all.cjs`

**Interfaces:**
- Produces: `window.FGT_DEVICES: { [scenarioId: string]: Device }` and `module.exports`. `Device` core fields: `hostname, version, build, serial, platform, mode ('NAT'|'transparent'), interfaces: {name, ip, mask, status, speed, type, alias, mac}[], routes: {type, prefix, via, dev, ad, metric}[], policies: {id, name, srcintf, dstintf, srcaddr, dstaddr, service, action, nat, status}[]`. Optional sections (`ha, vips, ippools, addresses, services, resources, vpn, sdwan, auth, arp, dns, users`) are added by the renderer task that consumes them, each with a validator rule.
- Engine: `createSession` copies `FGT_DEVICES[scenario.id]` onto `scenario.device` when absent.

- [ ] **Step 1:** Write `tests/verify-devices.cjs`: `every ticket has a device block`; `serial and version match the ticket's get.system.status output` (parse hand output); `every interface IP appears in the ticket topology text`; `every policy id referenced by a hand show.firewall.policy.<id> output exists in device.policies`; `device block holds no rootCause text` (no string from `rootCause.fix` or `decodes` appears).
- [ ] **Step 2:** Run, expected FAIL.
- [ ] **Step 3:** Fill the device block for tickets 001-004 using only values already present in each ticket's outputs, topology and sessions. Do not add values not implied by the ticket.
- [ ] **Step 4:** Run the tests (restrict tickets with `ONLY=` while others are empty, remove the restriction in Task 7). Expected: PASS for 001-004.

### Task 7: Device data for TKT-005 to TKT-012

**Files:**
- Modify: `data/device-models.js`
- Test: `tests/verify-devices.cjs`

- [ ] **Step 1:** Remove the `ONLY` restriction so the test requires all 12.
- [ ] **Step 2:** Run, expected FAIL for 005-012.
- [ ] **Step 3:** Fill device blocks for 005-012 from each ticket's outputs, topology, hints and decodes. Where the ticket story needs a value the ticket never states (for example a serial), choose a neutral lab value and mark it with a trailing comment `// lab value`.
- [ ] **Step 4:** Run `node tests/run-all.cjs`. Expected: PASS. Fix inconsistencies the consistency test finds by changing the device block, never the hand output.

### Task 8: System renderers (`get system status`, `interface`, `performance`, `hardware`, memory, `tac report`)

**Files:**
- Create: `js/device-renderers/system.js`, `tests/golden/get.system.status.txt` and one golden per renderer
- Modify: `js/cli-tree.js` (missing nodes: `diagnose hardware sysinfo memory`, `get hardware nic <if>`, `execute tac report`), `index.html`, `data/device-models.js` (`resources` section), `tests/verify-renderers.cjs`, `tests/verify-coverage.cjs` (`KNOWN_GAPS` shrinks)

**Interfaces:**
- Consumes: `DeviceRender.register`; `Device.resources: { cpu: {user, system, idle}, mem: {total, used, free, conserve}, sessions: number, uptime: string }`.

- [ ] **Step 1:** For each command, find a real output sample (known starting points: Fortinet community "Explaining 'get system status' command output", docs 8.0.2 "CLI basics" for `get hardware nic`; search for the rest). Save to `tests/golden/<actionId>.txt` with the source header. If no sample is found, add the command to `docs/qa/unsourced-commands.md` and skip it.
- [ ] **Step 2:** Write test per renderer `renderer <actionId> reproduces its golden sample`: build a minimal device whose values equal the sample's, render, assert line-for-line equality. Run, expected FAIL.
- [ ] **Step 3:** Implement each `render(device, args)`; add parser nodes. Respect abbreviations and `| grep`.
- [ ] **Step 4:** Remove the now-working pairs from `KNOWN_GAPS`. Run `node tests/run-all.cjs`. Expected: PASS, and the stale-entry test confirms removal.

### Task 9: Routing renderers (`routing-table all|database|details|static|connected`, `diagnose ip proute match`, `rtcache`, kernel, `get router info ospf|bgp`)

**Files:**
- Create: `js/device-renderers/routing.js`, goldens
- Modify: `js/cli-tree.js` (`diagnose ip proute match <dst> <src> <iif> <proto> <dport> <sport>`, `diagnose ip rtcache list`, `get router info ospf status`, `get router info bgp summary`), `data/device-models.js` (`routes`, optional `ospf`, `bgp`)

**Interfaces:**
- Consumes: `Device.routes`, `Device.interfaces`. `render` for `router.table.details` returns `null` for an IP with no matching route and no default, so the engine's "not simulated" text still applies.

- [ ] **Step 1-4:** Same four-step cycle as Task 8. Known sources: docs.fortinet.com 6.2.0 cookbook "Policy and route checks" and community "Verify the matching policy route" for `proute match` (check against 8.0 and record `CHECKED80`). Add test `routing table details for unknown IP returns not simulated, not another route's data`. Add a consistency test: the next hop in `routing-table all` equals the `proute match` result for the same destination.

### Task 10: Firewall renderers (`iprope lookup`, `show firewall address|service custom|policy|vip`, `ippool list`, `session list|stat`, `auth list`)

**Files:**
- Create: `js/device-renderers/firewall.js`, goldens
- Modify: `js/cli-tree.js` (`diagnose firewall iprope lookup <sip> <sport> <dip> <dport> <proto> <iif> [policy]`, `show firewall address`, `show firewall service custom`), `data/device-models.js` (`addresses, services, vips, ippools`)

**Interfaces:**
- `iprope lookup` renders `matches policy id: N` by evaluating `Device.policies` in order against interface, address and service; returns policy id 0 when none match. Address and service matching uses the device's own objects.

- [ ] **Step 1-4:** Same cycle. Known sources: community "Technical Tip: Firewall policy lookups" and "How to check the policy id of pass-through traffic". The two articles differ (`proto udp` vs `proto 6`): choose the form shown by an 8.0 source, otherwise record both and ask the user. Add test `iprope lookup agrees with the policy that the ticket's hand-written flow trace reports` (for tickets with a trace).

### Task 11: HA, VPN, SD-WAN, auth and misc renderers

**Files:**
- Create: `js/device-renderers/ha.js`, `vpn.js`, `sdwan.js`, `misc.js`, goldens
- Modify: `js/cli-tree.js` (`diagnose sys ha status`, `diagnose sys ha checksum show [vdom]`, `diagnose sys ha checksum recalculate`, `execute ha synchronize start`, `execute ha manage <id>`, `diagnose test application ike 1`, `diagnose debug info`, `show system dns`, `show router policy`, `show user local`), `data/device-models.js` (`ha, vpn, sdwan, auth, dns, users`)

- [ ] **Step 1-4:** Same cycle, one command at a time, grouped by file. For each command that changes state (`checksum recalculate`, `synchronize start`) output is confirmation text and the ticket's own hand output (TKT-006) wins. After this task `KNOWN_GAPS` must hold only entries recorded in `docs/qa/unsourced-commands.md`.
- [ ] **Step 5:** Update the TKT-006 `rootCause.fix` text only if a named command is still unsupported; otherwise leave it.
- [ ] **Step 6:** Run `node tests/run-all.cjs`. Expected: PASS.

### Task 12: Flow traces and sniffer captures for the 7 tickets

**Files:**
- Modify: `scenarios/conserve-mode.js`, `ha-out-of-sync.js`, `sdwan-member.js`, `ipsec-phase1.js`, `ldap-group.js`, `https-warning.js`, `webfilter-block.js` (add `traffic[0].flowOutput`, `snifferCaptures` where useful)
- Test: `tests/verify-engine.cjs`, `e2e/smoke.spec.cjs`

**Interfaces:**
- `flowOutput: { provenance: 'adapted', sourceUrl, note, lines: { text, semanticKey }[] }` as in `scenarios/implicit-deny.js`. Lines use the format from `.firecrawl/debugflow.md`. Only the line that shows the real cause gets a root-cause `semanticKey`; add matching `decodes` entries.

- [ ] **Step 1:** Write per ticket tests `TKT-0xx flow trace prints after filter, trace start and enable` and `TKT-0xx trace has no spoiler before commit` (public lines expose only `{lineId, text}`).
- [ ] **Step 2:** Run, expected FAIL.
- [ ] **Step 3:** Author each trace from a cited debug-flow sample with the ticket's IPs. For tickets whose cause is outside the packet path (TKT-005, TKT-006) author a normal-path trace and leave `rootCause.semanticKeys` unchanged; confirm the ticket is still solvable without relying on the trace.
- [ ] **Step 4:** Run `node tests/run-all.cjs`. Then `npx playwright test`; add one e2e that runs filter, trace, enable, Generate traffic on TKT-008 and sees flow lines.

### Task 13: Close-out

**Files:**
- Modify: `tests/verify-coverage.cjs`, `docs/qa/README.md`, `CLAUDE.md`, `docs/ui-contract.md`

- [ ] **Step 1:** Change `KNOWN_GAPS` to the entries in `docs/qa/unsourced-commands.md` only; the test now fails on any other gap.
- [ ] **Step 2:** Re-run the exploration in the plugin browser: type three target commands per ticket, check provenance badges, check the fixed bugs. Record results in `docs/qa/README.md` ("Re-run, <date>").
- [ ] **Step 3:** Update `CLAUDE.md` (new files, test command, renderer rule) and `docs/ui-contract.md`.
- [ ] **Step 4:** Run `node tests/run-all.cjs` and `npx playwright test`. Expected: all pass, no console errors.
- [ ] **Step 5:** Show `docs/qa/unsourced-commands.md` to the user for decisions.

---

## Self-review notes

- Spec coverage: device model (Tasks 6-7), renderers and fidelity rule (5, 8-11), parser nodes (8-11), traces (12), small fixes (2-4, 11 step 5), coverage test (1, 13), open-call handling (`unsourced-commands.md`, 13). Lab CLI is out of scope by the spec.
- Finding 8 (`undefined` accepted) was unconfirmed in QA, so Task 4 tests it first and only fixes it if it fails.
- Risk: Tasks 8-11 depend on research results. A renderer cannot be specified more tightly than its source; the golden file is the contract.

---

## Amendment 2026-12-09 (after Task 7): Tasks 8-11 split into 8a-8h

Task 1's coverage test originally missed "no output simulated" blocks. Fixed in commit 08dc4c2. The true gap is 961 ticket/command pairs: 86 of 113 target commands fail on at least one ticket. Tasks 8-11 are replaced by eight area tasks. Each follows the Task 8 cycle (research source, golden file, failing golden test, renderer, parser node if missing, shrink `KNOWN_GAPS`, run `node tests/run-all.cjs`) and the rules in Global Constraints. Renderers return `null` for a target the device does not define (ruling R8). Renderers read `args.rest` for named-arg commands. A command with no findable real format goes to `docs/qa/unsourced-commands.md` and is skipped. `diagnose debug application <daemon> -1` style commands print nothing in real FortiOS until traffic arrives: an empty `string[]` result counts as working.

| Task | Area | Commands (target-list forms) |
|---|---|---|
| 8a | system | get system status, get system interface, show system interface [port1], show system global, get system performance status, diagnose hardware sysinfo memory, diagnose hardware sysinfo conserve, get hardware nic, diagnose hardware deviceinfo nic, diagnose sys top, diagnose debug crashlog read |
| 8b | routing | get router info routing-table all/database/details/static/connected, show router static, get router info kernel, diagnose ip route list, diagnose ip rtcache list, diagnose firewall proute list, diagnose ip proute match, get router info ospf status, get router info bgp summary |
| 8c | L2 and reachability | diagnose ip arp list, get system arp, diagnose ip address list, diagnose netlink interface list, diagnose netlink device list, diagnose netlink brctl name host, execute ping, execute traceroute, execute ping-options |
| 8d | firewall policy | diagnose firewall iprope lookup, diagnose firewall iprope list, show firewall policy [id], show firewall vip, show firewall ippool, diagnose firewall ippool list, diagnose sys session stat, diagnose firewall shaper traffic-shaper list |
| 8e | UTM, auth, logging | show firewall ssl-ssh-profile, show webfilter profile, show webfilter urlfilter, show user group, diagnose firewall auth list, diagnose test authserver ldap, diagnose debug rating, execute log display, execute log filter |
| 8f | HA | diagnose sys ha status, diagnose sys ha checksum show/cluster/recalculate, get system ha status, execute ha manage, execute ha synchronize start |
| 8g | VPN | diagnose vpn ike gateway list/status, diagnose vpn tunnel list, diagnose vpn ipsec status, get vpn ipsec tunnel summary/details, show vpn ipsec phase1-interface, diagnose test application ike, get vpn ssl monitor, diagnose vpn ssl debug-filter, diagnose debug application sslvpn |
| 8h | SD-WAN and misc | diagnose sys sdwan service/service4/health-check/member, show system sdwan, execute tac report, diagnose debug info, diagnose debug application fnbamd/urlfilter/dnsproxy/miglogd/update, diagnose ips debug enable, diagnose ips filter, diagnose test application dnsproxy |

Task 12 (traces) and Task 13 (close-out) are unchanged. Task 13's final `KNOWN_GAPS` must equal the commands recorded in `docs/qa/unsourced-commands.md`.
