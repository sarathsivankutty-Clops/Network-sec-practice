# FortiGate Troubleshooting Lab — UI-to-Engine Contract

All engine, scenario, dataset, storage, and quiz modules are already built and verified in this folder (`c:\Users\CLOPS_Sarath_S\Documents\Sec-ops`).
They run **100% offline via double-clicking `index.html`** (`file://` compatible, zero build tools). `fetch()` is used only by the Network Lab and `js/app-backup.js`, and only when not on `file://`.

## 1. Script load order in `index.html`

Include these scripts before your UI entry script(s):

```html
<script src="data/reference-data.js"></script>
<script src="data/fortios-tree.js"></script>
<script src="scenarios/implicit-deny.js"></script>
<script src="scenarios/rpf.js"></script>
<script src="scenarios/ipsec-phase2.js"></script>
<script src="scenarios/wrong-nat.js"></script>
<script src="scenarios/helpers.js"></script>
<!-- then the 8.0 tickets listed in index.html -->
<script src="js/cli-tree.js"></script>
<script src="js/device-render.js"></script>
<script src="js/cli-engine.js"></script>
<script src="js/storage.js"></script>
<script src="js/topology.js"></script>
<script src="js/quiz-engine.js"></script>
<!-- Your UI scripts below -->
```

## 2. Global namespaces available on `window`

- `window.FGT_DATASET` — full FortiOS 7.4 reference dataset (`commands` [48], `scenarios` [10], `workflow_debug_flow`, `debug_cleanup` [10], `version_differences` [10]).
- `window.FGT_SCENARIOS` — array of 12 tickets. TKT-001 to TKT-004 are FortiOS 7.4. TKT-005 to TKT-012 are 8.0 and built with `FGT_TICKETS.ticket(spec)` from `scenarios/helpers.js`.
- `window.FGT_FORTIOS_TREE` — documented FortiOS command tree (generated); read only by `CLITree`.
- `window.FGTLab.CLITree` — parser, `?` help, Tab completion, normalizer.
- `window.FGTLab.DeviceRender` — renderer registry (section 4a); loaded before `cli-engine.js`.
- `window.FGTLab.CLIEngine` — stateful session runner + constants.
- `window.FGTLab.Storage` — `localStorage` persistence + progress rollups + export/import/reset.
- `window.FGTLab.QuizEngine` — Recall Quiz sets, due count, MCQ & typed grading, Leitner boxes 1–5.
- `window.FGTLab.Topology` — `fromScenario(topology, compact)` → diagram model; `render(model, { wide, fail, faultOnly })` → `{ width, height, markup, label }`. Pass `fail` only after commit.
- `window.FGT_LAB_DIAGRAMS` — diagram model per lab id (`data/lab-diagrams.js`, loaded before `js/app-labs.js`). The lab view gets `diagramSVG(model, options)` and `hero(props)` in its ui object.

Configuration labs add, after `js/quiz-engine.js`: `data/config-schema.js`, `js/config-engine.js`, `js/lab-sim.js`, `js/lab-engine.js`, `labs/*.js`, `js/app-labs.js`. The exam adds `js/exam-engine.js`, `exam/helpers.js`, `exam/<domain>.js`, `js/app-exam.js`. `js/app.js` is last.

- `FGTLab.LabEngine.createSession(lab)` → `run(raw)`, `traffic(id)`, `setLink(name, up)`, `help(raw)` (each `{ blocks }`), `complete(raw)` → `{ completed, candidates }`, `prompt()`, `verifyCommands()`, `isLinkUp(name)`, `hint()`, `hintsShown()`, `check()` → `{ results: [{ id, label, passed }], passed }`, `reveal()`, `solution()` (null until passed or revealed).
- Safe to read from a lab object: `id, code, title, domain, difficulty, fortiosVersion, hostname, objective, topology, requirements, traffic, links, verify`.
- `Storage.recordLab(labId, passed)`, `Storage.getLabResult(labId)`.

## 3. Scenario object shape (`window.FGT_SCENARIOS[i]`)

Safe to display BEFORE commit:
- `id`, `ticketCode`, `title`, `category`, `difficulty` (1..3), `estimatedMinutes`, `fortiosVersion`, `prompt`, `reportedAt`, `impact`, `symptom`
- `topology`: `{ nodes: [{ id, label, role, ip, sublabel }], links: [{ from, to, label }] }`
- `traffic`: `[{ id, label, packet }]` (render each as a "Generate traffic" button calling `session.generateTraffic(t.id)`)

**NEVER read or render `scenario.rootCause`, `scenario.pipeline`, `scenario.decodes`, or `scenario.interview` directly before commit!** Always read them exclusively from `session.decodeLine()` or the `debrief` object returned on `confirmDiagnosis()` / `revealAndDebrief()`.

## 4. `FGTLab.CLIEngine` API

Constants:
- `CLIEngine.ROOT_CAUSE_CATEGORIES` — `[{ id, label }]` (14 categories for the "My diagnosis" radio/select list)
- `CLIEngine.PROVENANCE_LABELS` — `{ docs, kb, adapted, synthetic }`
- `CLIEngine.MAX_MARKED_LINES` (3), `CLIEngine.MAX_ATTEMPTS` (3), `CLIEngine.MIN_INTERVIEW_WORDS` (20)

Session factory:
```js
const session = FGTLab.CLIEngine.createSession(scenario, mode, { timerSeconds: 600 });
// mode: 'guided' | 'solo' | 'interview'
```

Session methods:
- `session.runCommand(rawInput)` → `{ ok, status, blocks, cleared, action }`
  - Automatically handles trailing `?` help and `clear`.
  - Every item in `blocks` has `{ blockId, command, kind, provenance: { tier, label, sourceUrl, note }, lines: [{ lineId, text }], selectable, timestamp }`.
  - `kind`: `'output' | 'system' | 'error' | 'help' | 'coach' | 'warning'`.
- `session.generateTraffic(trafficId)` → `{ ok, blocks, trafficSent, producedDebug }`
- `session.stopStream()` → `{ ok, blocks }` (for `Ctrl+C`)
- `session.requestHelp(rawInput)` → `{ allowed, options, blocks }` (for `?` key)
- `session.requestTabComplete(rawInput)` → `{ allowed, status, completed, candidates, blocks }` (for `Tab` key)
- `session.toggleMarkLine(lineId)` → `{ ok, markedLineIds, message }` (ignore click if `window.getSelection().toString()` is non-empty so users can copy IPs!)
- `session.clearMarks()` → `{ ok, markedLineIds: [] }`
- `session.useHint(rungNumber)` → `{ ok, hint, hintState, message }` (`rungNumber`: 1, 2, or 3)
- `session.decodeLine(lineId)` → `{ unlocked, reason, found, lineId, text, provenance, explanation, normalLooksLike }`
- `session.canConfirm(category, explanation)` → `{ allowed, reason }`
- `session.confirmDiagnosis({ category, explanation, isTimeoutSubmission })` →
  - If solved / interview ended: `{ ok: true, outcome: 'solved'|'incorrect'|'time-expired', message, debrief }`
  - If wrong (Guided/Solo): `{ ok: true, outcome: 'wrong', attempts, maxAttempts, canReveal, message }`
- `session.revealAndDebrief()` → `{ ok, outcome: 'revealed', debrief }` (enabled after 3 wrong confirms in Guided/Solo)
- `session.abandonRun()` → `{ ok, outcome: 'abandoned', debrief }`
- `session.addPausedSeconds(seconds)` — call when Interview tab was hidden > 30s
- `session.getDebrief()` → `debrief | null` (live-updated after cleanup commands in Guided mode!)
- A command that names an object, host or credentials answers only if the ticket's output covers those values; `show` commands return that `edit` block. A scenario can pin exact arguments with `outputArgs: { actionId: [values] }`.
- `session.getState()` → `{ status, mode, scenarioId, prompt, attempts, maxAttempts, canReveal, markedLineIds, maxMarkedLines, hasDebugLeftOn, cleanupCommandHint, isDebugEnabled, flowTraceRemaining, isIkeDebugEnabled, decodeAccess, sequence, hints, history, outputBlocks }`

`debrief` shape (returned on solve / reveal / interview finish):
- `{ scenarioId, ticketCode, title, mode, status, elapsedSeconds, pausedSeconds, attempts, hintsUsed, hasDebugLeftOn, cleanupCommandHint }`
- `rootCause`: `{ category, summary, fix, provenance }`
- `pipeline`: `{ type, failingHopId, dropStage, stages: [{ id, label, status: 'passed'|'drop'|'fault'|'not-reached', statusLabel?, detail }] }`
  - `type` is `'packet'` or `'control'`. Packet stage order follows the FortiOS packet lifecycle: `Ingress -> DNAT (VIP) -> Routing & RPF -> Forward Policy -> SNAT -> Egress`.
  - Render `'drop'` in `--danger` with `stage.statusLabel || 'DROP'`; render `'fault'` (e.g. wrong SNAT where the packet still leaves FortiGate) in `--warn` with `stage.statusLabel || 'WRONG RESULT'` (never `'DROP'`).
- `rootLineIds`: `string[]` (highlight as "Root cause" in terminal after commit)
- `keyLineIds`: `string[]` (highlight as neutral "Key line" in terminal after commit)
- `userCommands`: `string[]`
- `expectedSequence`: `[{ command, matchPatterns, why, optional }]`
- `missedCommands`: `[{ command, why, category }]`
- `rubric`: `[{ id, label, met, status, reason }]`. `status` is `'met' | 'missed' | 'na'`. `na` (only `filter-order` today, when debug was never enabled) renders as "Not applicable"; `met` stays true for `na` so storage's `filterBeforeEnable` is unchanged.
- `keyDecodes`: `[{ semanticKey, sampleLine, meaning, normalLooksLike, provenance }]`
- `interview`: `{ userExplanation, modelAnswer, selfCheckPoints: string[], followUps: string[] }`

## 4a. `FGTLab.DeviceRender` API (`js/device-render.js`)

- `register(actionId, { sourceUrl, tier: 'docs'|'kb'|'adapted', version, checked80, render(device, args) -> string[] | null }, opts?)`. Throws on empty `sourceUrl`, bad tier, duplicate `actionId`, and (Node only) a missing `tests/golden/<actionId>.txt`. `opts.skipGoldenCheck` is test-only.
- Renderer rule: `render(device, args)` must return `null` for a target (id, IP, host, interface) the device does not define, never another target's data. `DeviceRender.render` also returns `null` if a renderer throws.
- `register` also accepts an optional `note` (string): disclose partial or borrowed fidelity (for example which fields follow the device and which are lab values). `render()` appends it to the block note.
- `meta(actionId)` -> `{ sourceUrl, tier, version, checked80: boolean, note }` or `null`. Tests assert it against the first line of `tests/golden/<actionId>.txt` (`SOURCE: <url> | TIER: <tier> | VERSION: <v> | CHECKED80: yes|no`).
- `render(actionId, device, args)` -> `{ lines: [{ text, semanticKey: null }], provenance: 'synthetic', sourceUrl, note }` or `null` (unknown id, no device, or renderer returned null).
- `ids()` lists registered action ids; `reset()` is test-only.
- Engine hook: `CLIEngine` calls `render(action, scenario.device, args)` only when the ticket has no hand output for the command (generic fallback and the policy-id, routing-detail, ping and named-arg branches). A `null` keeps the "no output simulated" text. Output goes through the normal pipe/grep handling and is tier `synthetic` with the renderer's `sourceUrl` and note.

## 4b. Device models (`window.FGT_DEVICES`, `data/device-models.js`)

`window.FGT_DEVICES[scenarioId]` (also `module.exports`) holds per-ticket device state for renderers. The script loads right after `data/reference-data.js`. Scenario files are not edited: `createSession` copies `FGT_DEVICES[scenario.id]` to `scenario.device` when it is absent (by reference; treat it as read-only). Hand-written `outputs` still win over renderers.

Core `Device` fields: `hostname, version, build, serial, platform, mode ('NAT'|'transparent'), interfaces: {name, ip, mask, status, speed, type, alias, mac}[], routes: {type, prefix, via, dev, ad, metric}[], policies: {id, name, srcintf, dstintf, srcaddr, dstaddr, service, action, nat, status}[]`.

Optional policy field: `groups: string[]` (user groups from `set groups`; absent means no user match required). An interface of `type: 'sdwan'` (name `virtual-wan-link`) stands for the SD-WAN zone.

Ruling R9: in a policy, `srcintf, dstintf, srcaddr, dstaddr, service` are arrays of strings.

CLI note: `get system interface` (action `get.system.interface`) and `get system interface physical [<name>]` (`get.system.interface.physical`) are separate actions with separate goldens; `get hardware nic <if>` and `diagnose hardware deviceinfo nic <if>` are only rendered for `FortiGate-VM64-KVM` devices.

Optional interface fields (system renderers): `allowaccess: string[]` (default lab value `ping https ssh`), `mode: 'static'|'dhcp'` (default `static`), `bus` (PCI address, default derived from the interface order), `counters: { rxPkts, rxBytes, txPkts, txBytes, hostRxPkts, hostRxBytes, hostTxPkts, hostTxBytes }` (default 0).

`resources` (system renderers, every ticket): `{ cpu: {user, system, nice, idle, iowait, irq, softirq, steal} (percent, sum minus steal = 100), mem: {totalK, usedK, freeK, freeableK?} (usedK + freeK + freeableK = totalK), network: [[in, out] x 3] (kbps over 1/10/30 min), sessions: [m1, m10, m30], setupRate: [m1, m10, m30], uptime: {days, hours, minutes}, vmCpus, ramMb, buildDate, systemTime, lastReboot, haMode, conserve: {state: 'on'|'off', extremePct, redPct, greenPct}, processes: {name, pid, state, cpu, mem}[] (order as printed by `diagnose sys top`), crashlog: string[] (entries without the numeric prefix; empty on a clean unit), global: {key: value} (extra `set` lines of `show system global`) }`. Conserve-mode's values equal its hand outputs; every other ticket carries neutral healthy lab values. Percentages of `diagnose hardware sysinfo conserve` are floored from MB (total = floor(totalK/1024)).

Optional routing fields (routing renderers, `js/device-renderers/routing.js`): interface `index` (kernel interface index printed as `dev=<n>(<name>)`; default position + 3), route `tail` (a `[x/y]` field printed after a static route's next hop, e.g. `[1/0]`; absent on every ticket so output matches the hand outputs), and `policyRoutes: {id, iif, oifIndex, oif, gwy, src, dst, hitCount, lastUsed}[]` for `diagnose firewall proute list` (absent on every ticket, kept for the golden fixture; a device with none, or an SD-WAN device, is not rendered). `get router info kernel` and `diagnose ip route list` share the action `router.kernel`. Not rendered, see `docs/qa/unsourced-commands.md`: `diagnose ip rtcache list` (`ip.rtcache.list`), `diagnose ip proute match` (`ip.proute.match`), `get router info ospf status` (`router.ospf.status`), `get router info bgp summary` (`router.bgp.summary`).

Optional L2 field (`js/device-renderers/l2.js`): `arp: {ifname, ip, mac|null, state, use, confirm, update, ref, age?}[]` for `get system arp` (`get.system.arp`, lists only entries with an `age` in minutes) and `diagnose ip arp list` (`ip.arp.list`, shares nothing with the former). State is the numeric kernel state (2 reachable, 4 stale, 32 failed, 64 noarp); the interface index printed is the interface's (`index`, default position + 3), so ARP, `diagnose ip address list` (`ip.address.list`) and `diagnose netlink interface list <if>` (`netlink.interface.list`) agree. Every ticket with a static gateway on a physical interface gets one healthy entry (lab values); ldap-group has none and is not rendered. Not rendered, see `docs/qa/unsourced-commands.md`: bare `netlink interface list`, `netlink device list`, `netlink brctl`, `execute ping`, `execute traceroute`, `execute ping-options`.
Optional sections (`ha, vips, ippools, addresses, services, vpn, sdwan, auth, arp, dns, users`) are added by the later renderer tasks that consume them, each with a validator rule. Values must come from the ticket's own outputs; unstated values are marked `// lab value`. `tests/verify-devices.cjs` checks consistency against the ticket.

## 5. `FGTLab.Storage` API

- `Storage.getStatus()` → `{ status: 'ok'|'unavailable'|'corrupt', hasPersisted, rawCorruptData }`
- `Storage.getSettings()` / `Storage.updateSettings(patch)`
- `Storage.recordRun(debrief)` — call once when a run finishes (solved / revealed / incorrect / time-expired / abandoned)
- `Storage.getScenarioSummary(scenarioId)` → `{ status, bestMode, attempts, bestInterviewSeconds, hintsUsed, cleanupRate, hasSolvedOnce }`
- `Storage.getProgressRollup(window.FGT_SCENARIOS)` → `{ totalRuns, perScenario, categories, habits: { cleanupForgotten, totalRuns, filterOrderErrors, topMissedCommands (grouped: trailing number or IP argument dropped from the command) }, shouldShowExportReminder }`
- `Storage.recordExam(report)` (keeps the last 50) / `Storage.getExamResults()`; setting `examThreshold` (default 70)
- `Storage.exportJSON()` → JSON string
- `Storage.importJSON(rawString)` → `{ ok, message }`
- `Storage.resetAll('RESET')` → `{ ok, message }`

## 6. `FGTLab.QuizEngine` API

- `QuizEngine.QUIZ_SETS` — `[{ id, label }]`
- `QuizEngine.getDueCount()` → number (for Home / nav badge)
- `QuizEngine.getQuestionsForSet(setId)` → array of `{ id, set, type: 'mcq'|'typed', prompt, codeLine?, detail, options?, displayAnswer?, explanation, provenance }` (`detail`: quoted msg or command that tells same-stem questions apart, '' if none)
- `QuizEngine.gradeAnswer(question, userAnswer)` → `{ isCorrect, correctAnswer, explanation, provenance, box }` (auto-saves Leitner box 1–5 to `Storage`)

## 7. `ExamEngine` API (`js/exam-engine.js`)

- `ExamEngine.createExam(bank, { mode: 'mock' | domainId, count, rng, now })` returns `{ mode, durationSeconds, count, question(i), answer(i, value), getAnswer(i), answeredCount(), toggleFlag(i), isFlagged(i), isAnswered(i), remainingSeconds(), isExpired(), isFinished(), finish(threshold) }`.
- `question(i)` carries no answers. Answers, explanations and source URLs appear only in the `finish()` report (`score`, `pct`, `passed`, `byDomain`, `results`).
- Scoring is all or nothing. A mock lasts 6000 seconds; a drill gets 100 seconds per question.
- A matching question with an open row, or a multiple-answer question without exactly `choose` boxes ticked, keeps its value but `isAnswered` is false and `answeredCount` skips it.
- Question ids are a hash of the prompt, so editing a prompt gives it a new id.
- Quiz set `exam-misses` repeats missed single-answer exam questions.

## Network Lab HTTP API

Served by `server/server.js` on 127.0.0.1. POST and PUT need `content-type: application/json`; errors are `{ "error": "..." }` with a 4xx or 500 status. A `localhost` page request is redirected to `127.0.0.1`; the API answers only on `127.0.0.1`.

| Request | Reply |
|---|---|
| `GET /api/scenarios` | `[{ id, title, symptom, level, topology, devices: string[] }]` |
| `POST /api/sessions { scenarioId, mode }` (`guided`, `solo`, `exam`) | `{ sessionId, view }` |
| `POST /api/sessions/:id/command { device, line }` | `{ lines: string[], approximate, prompt }` |
| `.../help { device, line }` | `{ words: string[] }` |
| `.../complete { device, line }` | `{ line }` |
| `.../answer { questionId, value }` | `{ correct: boolean \| null }` (null outside guided mode) |
| `.../check {}` | `{ results: [{ label, passed }], passed }` |
| `.../diagnosis { device, category, evidence }` | `{ correct, attemptsLeft, debrief \| null }`; debrief is `{ device, category, solution, answers }`. `device` and `category` are required (400 otherwise); `evidence` is kept by the browser and not graded. After the debrief, the same reply is returned again |
| `.../reset {}` | `{ view }` |
| `GET /api/runs` | `[{ scenarioId, mode, solved, attempts, seconds, at }]`, newest first |
| `DELETE /api/runs` | `{}` (Reset progress) |
| `GET /api/backup` | `{ data: string \| null }` |
| `PUT /api/backup { data }` | `{}` |

`view` is `{ id, title, symptom, level, devices: [{ name, os, kind, x, y, addresses: [{ iface, ip }], prompt }], links: [[port, port]], questions: [{ id, type, text }], categories: [{ id, label }] }`. It never carries answers, faults or device configuration.

Scenario content: a fault is `{ device, interface, key, value }`, or `{ device, key, value }` for a device setting such as `policies`, `routes` or `services`. A check is `{ type, device, expect }` with `type` `dhcp` (optional `subnet`), `ping` (`to`), `dns` (`name`) or `service` (`name`).

A device with `os: "none"` has `prompt: null` and no terminal; commands for it return 404. A `line` of `"\u0003"` is Ctrl+C (it ends a FortiGate sniffer), and an empty line returns any debug or sniffer output waiting on that device.
