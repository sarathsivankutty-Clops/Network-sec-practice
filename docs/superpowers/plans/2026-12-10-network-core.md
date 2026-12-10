# Network Lab Core Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A tested server-side core in which scenario E04 (HR PCs get no DHCP address) can be diagnosed and fixed through real CLI input, over a JSON API.

**Architecture:** JSON topologies and scenarios feed one network simulator. Per-OS personas parse input against generated command catalogs and print from the simulator. A `node:http` server exposes sessions.

**Tech Stack:** Node 26, CommonJS, no third-party packages, Python 3 for the catalog generator, `tests/harness.cjs`.

**Spec:** `docs/adr/0002-multi-device-cli-simulator.md`, `docs/adr/0003-local-server-and-sqlite.md` (rules 1 to 7), `docs/superpowers/specs/2026-12-10-network-lab-ui-design.md`.

Plan 1 of 3 (`2026-12-10-roadmap.md`). Existing tickets, labs and exam are not touched.

## Global Constraints

- No third-party runtime packages.
- Server listens on `127.0.0.1` only and rejects any other `Host` header.
- Scenario answers, faults and solutions never appear in an API response before the diagnosis is confirmed.
- No invented output presented as real: a handler without a golden sample returns `approximate: true`.
- New code lives in `core/`, `server/`, `content/`; new tests in `tests/net/`.

## Review Focus

- A typo in a scenario file (device, interface or key) must fail loading with the file and field named.
- A fix by a different valid command order, or with abbreviations (`conf t`, `int vl20`), must pass the checks.
- A command typed in the wrong mode (`ip helper-address` outside an interface) must error and change nothing.
- Two sessions of the same scenario must not share state.
- A request with a bad JSON body, unknown session or unknown device returns a 4xx and leaves the server running.

---

### Task 1: Git baseline

**Files:** Create: `.gitignore`

- [ ] **Step 1:** Write `.gitignore` with `node_modules/`, `.firecrawl/`, `test-results/`, `.playwright-mcp/`, `*.db`.
- [ ] **Step 2:** Run `git init`, `git add -A`, then `git status --short | head -50`. Expected: no file from the ignored folders, no secrets.
- [ ] **Step 3:** `git commit -m "chore: baseline"`

### Task 2: Command catalogs

**Files:**
- Create: `build_catalogs.py`, `data/catalogs/{ios,windows}.json` (generated), `core/catalog.js`, `tests/net/catalog.cjs`
- Modify: `tests/run-all.cjs` (run `net/catalog`)

**Interfaces:**
- Consumes: `docs/research/{cisco-router-all,cisco-switch-all,windows-all}.md`; the table rows are `` | `<command>` | <description> | ``.
- Produces: `loadCatalog(platform: 'ios'|'windows')` returning `{ resolve(line), help(line), complete(line) }`.
  `resolve(line)` returns `{ status: 'known', command: string, args: string[] } | { status: 'ambiguous' | 'unknown' | 'incomplete', at: number }`, where `at` is the character index of the failing word.

- [ ] **Step 1: Failing tests**

```js
const ios = loadCatalog('ios');
assert.strictEqual(ios.resolve('sh ip int br').command, 'show ip interface brief');
assert.strictEqual(ios.resolve('conf t').command, 'configure terminal');
assert.strictEqual(ios.resolve('show ip foobar').status, 'unknown');
assert(ios.help('show ip ?').includes('route'));
const win = loadCatalog('windows');
assert.strictEqual(win.resolve('IPCONFIG /all').command, 'ipconfig');
assert.strictEqual(win.resolve('ipconf').status, 'unknown');   // cmd does not abbreviate
assert.strictEqual(win.resolve('Get-NetIPAddress').status, 'known');
```

- [ ] **Step 2:** Run `node tests/net/catalog.cjs`. Expected: FAIL, module not found.
- [ ] **Step 3:** Write the generator (strip trailing `(qualifier)` from IOS names; union router and switch lists; add `show ip interface brief` style entries the lists lack from an explicit `EXTRA` list in the script, each with its source URL) and `core/catalog.js` (IOS: unique-prefix match per word; Windows: whole first word, case-insensitive).
- [ ] **Step 4:** Run the generator and tests. Expected: PASS. Commit.

### Task 3: Content format and validator

**Files:**
- Create: `core/content.js`, `content/topologies/t1.json`, `content/scenarios/e04.json`, `tests/net/content.cjs`

**Interfaces:**
- Produces: `loadTopology(id)`, `loadScenario(id)`, `listScenarios(): string[]`; each load validates and throws `Error('<file>: <json path>: <problem>')`.

Every device also has `kind` (`pc|server|switch|router|firewall|cloud`) and `x`, `y` map positions (0 to 900, 0 to 270); the validator requires them. The sample omits them for length.

Topology (healthy):

```json
{ "id": "t1",
  "devices": {
    "PC-HR":    { "os": "windows", "interfaces": { "eth0": { "dhcp": true } } },
    "PC-FIN":   { "os": "windows", "interfaces": { "eth0": { "dhcp": true } } },
    "ACC-SW2":  { "os": "ios", "interfaces": {
        "Gi0/5": { "mode": "access", "vlan": 20 }, "Gi0/6": { "mode": "access", "vlan": 10 },
        "Gi0/24": { "mode": "trunk", "allowed": [10, 20, 50] } } },
    "CORE-SW1": { "os": "ios", "interfaces": {
        "Gi0/1": { "mode": "trunk", "allowed": [10, 20, 50] }, "Gi0/10": { "mode": "access", "vlan": 50 },
        "Vlan10": { "ip": "10.1.10.1/24", "helpers": ["10.1.50.10"] },
        "Vlan20": { "ip": "10.1.20.1/24", "helpers": ["10.1.50.10"] },
        "Vlan50": { "ip": "10.1.50.1/24", "helpers": [] } } },
    "DC01":     { "os": "windows", "interfaces": { "eth0": { "ip": "10.1.50.10/24", "gateway": "10.1.50.1" } },
                  "dhcpScopes": [
                    { "subnet": "10.1.10.0/24", "start": "10.1.10.50", "gateway": "10.1.10.1" },
                    { "subnet": "10.1.20.0/24", "start": "10.1.20.50", "gateway": "10.1.20.1" } ] }
  },
  "links": [["PC-HR:eth0", "ACC-SW2:Gi0/5"], ["PC-FIN:eth0", "ACC-SW2:Gi0/6"],
            ["ACC-SW2:Gi0/24", "CORE-SW1:Gi0/1"], ["DC01:eth0", "CORE-SW1:Gi0/10"]] }
```

Scenario:

```json
{ "id": "e04", "topology": "t1", "level": 2,
  "title": "HR PCs get no address; static addresses work",
  "symptom": "Since this morning nobody in HR can connect. Finance is fine.",
  "faults": [{ "device": "CORE-SW1", "interface": "Vlan20", "key": "helpers", "value": [] }],
  "questions": [
    { "id": "q1", "type": "device", "text": "Which device should relay the DHCP request?", "answer": "CORE-SW1" },
    { "id": "q2", "type": "text", "text": "Which VLAN is PC-HR in?", "answer": "20" } ],
  "diagnosis": { "device": "CORE-SW1", "category": "dhcp" },
  "solution": [{ "device": "CORE-SW1", "commands": ["configure terminal", "interface vlan 20", "ip helper-address 10.1.50.10", "end"] }],
  "checks": [
    { "type": "dhcp", "device": "PC-HR", "expect": true },
    { "type": "dhcp", "device": "PC-FIN", "expect": true },
    { "type": "ping", "device": "PC-HR", "to": "10.1.50.10", "expect": true } ] }
```

- [ ] **Step 1: Failing tests:** `loadScenario('e04').topology === 't1'`; and, from temporary fixture objects passed to an exported `validateScenario(object, topology)`: an unknown device, unknown interface, unknown top-level key, and a link to a missing port each throw with the offending name in the message.
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement with a hand-written key list per object type. **Step 4:** Run, expect PASS. Commit.

### Task 4: Network simulator

**Files:** Create: `core/net-sim.js`, `tests/net/net-sim.cjs`

**Interfaces:**
- Produces: `createNetwork(topology, faults)` returning `{ config(device), set(device, iface, key, value), dhcp(device), ping(device, ip), check(check) }`.
  `dhcp` returns `{ ok: true, ip, mask, gateway } | { ok: false, ip: '169.254.x.y' }`; `ping` returns `{ ok: boolean }`; `check` returns `boolean`.

- [ ] **Step 1: Failing tests**

```js
const healthy = createNetwork(t1, []);
assert.strictEqual(healthy.dhcp('PC-HR').ip, '10.1.20.50');
assert(healthy.ping('PC-HR', '10.1.50.10').ok);
const broken = createNetwork(t1, e04.faults);
assert(!broken.dhcp('PC-HR').ok);
assert(broken.dhcp('PC-FIN').ok);
healthy.set('ACC-SW2', 'Gi0/24', 'allowed', [10, 50]);
assert(!healthy.dhcp('PC-HR').ok);
assert(createNetwork(t1, []).dhcp('PC-HR').ok, 'networks do not share state');
```

- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement: broadcast domain = ports reachable over links where the VLAN matches the access VLAN or is in the trunk list; DHCP succeeds when the domain holds a server with a matching scope, or an SVI whose helper is routable to such a server; ping needs an address, a gateway in the domain and a route (connected SVIs). Deep-copy the topology. **Step 4:** PASS. Commit.

### Task 5: IOS and Windows personas

**Files:** Create: `core/personas/{ios,windows}.js`, `tests/net/personas.cjs`, `tests/golden-net/*.txt`

**Interfaces:**
- Consumes: `loadCatalog`, `createNetwork`.
- Produces: `createPersona(network, device)` returning `{ prompt(), run(line) -> { lines: string[], approximate: boolean }, help(line) -> string[], complete(line) -> string }`.

Handlers in this plan: IOS `show vlan brief`, `show interfaces trunk`, `show ip interface brief`, `show running-config interface <if>`, `configure terminal`, `interface <if>`, `ip helper-address <ip>`, `no ip helper-address <ip>`, `switchport access vlan <n>`, `switchport trunk allowed vlan <list>`, `end`, `exit`, `ping <ip>`. Windows `ipconfig`, `ipconfig /all`, `ipconfig /release`, `ipconfig /renew`, `ping <ip>`.

- [ ] **Step 1:** Search Cisco and Microsoft documentation for a sample of each output. Save each as `tests/golden-net/<handler>.txt`, first line `SOURCE: <url>`. A handler with no sample stays `approximate: true`.
- [ ] **Step 2: Failing tests:** each sourced handler reproduces its sample layout from a fixture network; `known but unhandled` prints `(output not simulated)`; unknown IOS input prints `% Invalid input detected at '^' marker.` with the caret under the failing word; unknown Windows input prints `'x' is not recognized as an internal or external command,`; `ip helper-address 10.1.50.10` at the `#` prompt changes nothing; `conf t`, `int vl20` move the prompt to `CORE-SW1(config-if)#`.
- [ ] **Step 3:** Implement. **Step 4:** PASS. Commit.

### Task 6: Scenario self-test and session API

**Files:**
- Create: `core/session.js`, `server/server.js`, `tests/net/scenarios.cjs`, `tests/net/server.cjs`
- Modify: `package.json` (`"start": "node server/server.js"`), `CLAUDE.md`

**Interfaces:**
- Produces: `createSession(scenarioId, mode = 'guided')` (`'guided'|'solo'|'exam'`) returning `{ view(), run(device, line), help(device, line), complete(device, line), answer(questionId, value), check(), diagnose({ device, category, evidence }), reset() }`. `view()` returns only `id, title, symptom, level, devices, links, questions` (without answers); `devices` is `[{ name, os, kind, x, y, addresses, prompt }]`.
  `run` returns `{ lines, approximate, prompt }`. `answer` returns `{ correct: boolean | null }` (`null` outside guided mode). `diagnose` returns `{ correct, attemptsLeft, debrief }`; `debrief` is `{ device, category, solution, answers }` when correct or after 3 wrong attempts, else `null`. `reset` restores the faulted network.
  `check()` returns `{ results: [{ label: string, passed: boolean }], passed: boolean }`.
  HTTP: `GET /api/scenarios` -> `[{id, title, level, topology}]`; `POST /api/sessions {scenarioId, mode}` -> `{sessionId, view}`; `POST /api/sessions/:id/{command|help|complete|answer|check|diagnosis|reset}`; `GET /` serves the static files; port from `PORT`, default 4173.

- [ ] **Step 1: Failing tests.** `scenarios.cjs` loops over `listScenarios()`, so new files are covered automatically:

```js
for (const id of listScenarios()) {
  const s = loadScenario(id);
  const t = loadTopology(s.topology);
  test(`${id}: healthy topology passes`, () => s.checks.forEach((c) => assert(createNetwork(t, []).check(c))));
  test(`${id}: faults break something`, () => assert(!createSession(id).check().passed));
  test(`${id}: the solution fixes it`, () => {
    const session = createSession(id);
    s.solution.forEach((step) => step.commands.forEach((c) => session.run(step.device, c)));
    assert(session.check().passed);
  });
  test(`${id}: nothing reveals the answer`, () => {
    const view = JSON.stringify(createSession(id).view());
    ['"answer"', '"faults"', '"solution"', '"diagnosis"', '"checks"'].forEach((k) => assert(!view.includes(k), k));
  });
}
```

`server.cjs` starts the server on port 0 and asserts: a session can be created and `ipconfig` on `PC-HR` returns a `169.254.` line; bad JSON gives 400; unknown session 404; `Host: evil.example` 403; `GET /..%2f..%2fpackage.json` does not leave the web root; the server still answers afterwards.

- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. Static files are served from an allow list of folders (`index.html`, `styles.css`, `js/`, `data/`, `scenarios/`, `labs/`, `exam/`, `docs/mockups/`); `content/` and `core/` are not served. **Step 4:** `npm test`, expect all PASS. Commit.
