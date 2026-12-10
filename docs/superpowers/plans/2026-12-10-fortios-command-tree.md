# FortiOS Documented Command Tree Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The ticket CLI accepts every command listed in the FortiOS 8.0.3 CLI Reference, with `?` and Tab.

**Architecture:** A generated data file holds the documented tree. The hand-written tree in `js/cli-tree.js` stays authoritative, and the documented tree is a fallback that yields the action `doc`. The engine already prints "(no output simulated for this command in this ticket)" for an action with no output.

**Tech Stack:** Plain JS IIFE modules, Python 3 for the dev-time generator, Node tests via `tests/harness.cjs`, Playwright.

**Spec:** `docs/adr/0002-multi-device-cli-simulator.md` (action items 1 and 2). Research: `docs/research/`.

This is plan 1 of 2. Plan 2 (network model and scenarios E01, E02, E04, E11, E14, E16) is written after this one is built. `config`/`show`/`get` over real field data (ADR action 3) is not in either.

## Global Constraints

- Offline `file://`: no `fetch()`, no ES modules, no CDN assets, no build step to run the app.
- Data and engine modules are IIFEs that attach to `window` and set `module.exports`.
- Existing renderers and ticket outputs keep priority. No existing command changes its action.
- No invented output. A `doc` command prints only the existing not-simulated text.
- Interview mode keeps `?` and Tab disabled.
- The project is not a git repository. "Verify" steps replace commits.

## Review Focus

- An abbreviation that works today (`get sys stat`, `diag deb flow filter addr 1.1.1.1`) must not become ambiguous or change action because more sibling words now exist.
- A full documented word that is also a prefix of a hand-written word must run the documented command, not the hand-written one.
- Nonsense (`foobar`, `diagnose sys foobar`) must still return a parse error.
- `?` on a large node (`diagnose ?`) must list every group once, with hand descriptions winning.
- A command with a pipe (`diagnose autoupdate versions | grep AV`) must parse; the pipe is ignored on not-simulated output.

---

## File structure

| File | Responsibility |
|---|---|
| `build_cli_tree.py` (new) | Dev-time: research markdown to `data/fortios-tree.js` |
| `docs/research/fortios-config.md` (new) | `config` table paths from the CLI Reference |
| `data/fortios-tree.js` (new, generated) | `window.FGT_FORTIOS_TREE` |
| `js/cli-tree.js` | Fallback parse, merged help and Tab |
| `tests/verify-fortios-tree.cjs` (new) | Data and parser tests |

### Task 1: Generate the documented tree

**Files:**
- Create: `build_cli_tree.py`, `docs/research/fortios-config.md`, `data/fortios-tree.js`, `tests/verify-fortios-tree.cjs`
- Modify: `tests/run-all.cjs` (add `verify-fortios-tree` to `FILES`), `index.html` (script tag after `data/device-models.js`), `tests/verify-index.cjs` (assert `data/fortios-tree.js` loads before `js/cli-tree.js`)

**Interfaces:**
- Consumes: `docs/research/fortios-diagnose.md`, `fortios-execute.md` (table rows `` | `<syntax>` | <description> | ``, with `|` written as `\|`).
- Produces: `FGT_FORTIOS_TREE`, shaped like `COMMAND_TREE`: `{ [word]: { desc: string, children?: {...}, params?: string } }`. `params` is present only on an executable command, and is `''` when it takes no argument.

- [ ] **Step 1: Write `docs/research/fortios-config.md`**

Take the `config ...` entries from the table of contents of `.firecrawl/diag/cli803.txt` (lines 33 to 804). Keep only paths that are not a prefix of a longer path. One line each: ``- `config system interface` ``. Header: source URL (as in `fortios-diagnose.md`) and the count. Join entries that the PDF wrapped onto two lines.

- [ ] **Step 2: Write the failing test in `tests/verify-fortios-tree.cjs`**

```js
const assert = require('assert');
const { test, done } = require('./harness.cjs');
const TREE = require('../data/fortios-tree.js');
const at = (cmd) => cmd.split(' ').reduce((n, w) => n && n.children && n.children[w], { children: TREE });
const count = (n) => Object.values(n.children || {}).reduce((s, c) => s + count(c), n.params !== undefined ? 1 : 0);

test('documented commands are present with their parameters', () => {
  assert.strictEqual(at('diagnose sniffer packet').params, '<interface> <filter> <verbose> <count> <tsformat> <frame size>');
  assert.strictEqual(at('diagnose sys session stat').params, '');
  assert(at('execute ping').params !== undefined);
  ['config', 'show', 'get'].forEach((v) => assert(at(`${v} system interface`).params !== undefined, v));
});

test('tree is complete', () => {
  assert(count(TREE.diagnose) >= 4400, `diagnose ${count(TREE.diagnose)}`);
  assert(count(TREE.execute) >= 650, `execute ${count(TREE.execute)}`);
  assert(count(TREE.config) >= 400, `config ${count(TREE.config)}`);
});

done();
```

- [ ] **Step 3: Run it to verify it fails**

Run: `node tests/verify-fortios-tree.cjs`
Expected: FAIL, `Cannot find module '../data/fortios-tree.js'`

- [ ] **Step 4: Write `build_cli_tree.py`**

For each row, the command words are the tokens before the first token that starts with `<` or `[`; the rest is `params`. Unescape `\|`. Keep the source casing of words. A group node without its own row gets `desc` `''`. For each config path add three verbs: `config` (`params` `''`), `show` and `get` (`params` `[<name>]`), with `desc` `''`. The output follows the wrapper style of `build_wrapper.py`: compact JSON in an IIFE that sets `window.FGT_FORTIOS_TREE` and `module.exports`.

- [ ] **Step 5: Generate and verify**

Run: `python build_cli_tree.py && node tests/run-all.cjs`
Expected: all tests PASS. Report the size of `data/fortios-tree.js` (expected under 600 KB; if over 2 MB, stop and ask).

### Task 2: Parse documented commands

**Files:**
- Modify: `js/cli-tree.js` (`matchChildKey`, `parseCommand`), `tests/verify-fortios-tree.cjs`

**Interfaces:**
- Consumes: `FGT_FORTIOS_TREE` (`root.FGT_FORTIOS_TREE`, else `require('../data/fortios-tree.js')`).
- Produces: `parseCommand(raw, { documented = true } = {})`. A documented match returns `{ status: 'ok', action: 'doc', canonical, resolvedTokens, args: { rest: string[] }, pipe, versionTip: null }`.

- [ ] **Step 1: Write the failing tests**

```js
const CLITree = require('../js/cli-tree.js');
const CLIEngine = require('../js/cli-engine.js');
const TARGETS = require('./target-commands.cjs');
const parse = CLITree.parseCommand;

test('documented commands parse, with abbreviations, args and pipes', () => {
  assert.strictEqual(parse('diagnose autoupdate versions').action, 'doc');
  assert.strictEqual(parse('diag autoupdate vers | grep AV').action, 'doc');
  assert.deepStrictEqual(parse('diagnose npu np7 dvlan-mode 802.1Q 0').args.rest, ['0']);
  assert.strictEqual(parse('show firewall address').action, 'doc');
});

test('hand-written commands keep their action', () => {
  const inputs = TARGETS.map((t) => t.cmd).concat(['get sys stat', 'diag deb flow filter addr 1.1.1.1', 'sh fire pol']);
  inputs.forEach((cmd) => {
    const hand = parse(cmd, { documented: false });
    if (hand.status === 'ok') assert.strictEqual(parse(cmd).action, hand.action, cmd);
  });
});

test('nonsense is still rejected', () => {
  ['foobar', 'diagnose sys foobar', 'diagnose autoupdate versions extra'].forEach((c) => assert.notStrictEqual(parse(c).status, 'ok', c));
});

test('a documented group alone is incomplete', () => {
  assert.strictEqual(parse('diagnose autoupdate').status, 'incomplete');
});

test('a ticket answers a documented command with the not-simulated text', () => {
  const s = CLIEngine.createSession(require('../scenarios/implicit-deny.js'), 'guided');
  const r = s.runCommand('diagnose autoupdate versions');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.blocks[0].lines[0].text, '(no output simulated for this command in this ticket)');
});

test('a full documented word beats a hand-written longer word', () => {
  const find = (node, doc, path) => Object.keys(doc || {}).flatMap((w) => {
    const hand = Object.keys(node || {});
    const known = hand.some((h) => h === w || (node[h].aliases || []).includes(w));
    const clash = !known && hand.some((h) => h.startsWith(w)) && doc[w].params === '';
    return (clash ? [[...path, w].join(' ')] : []).concat(node && node[w] ? find(node[w].children, doc[w].children, [...path, w]) : []);
  });
  find(CLITree.COMMAND_TREE, require('../data/fortios-tree.js'), []).forEach((cmd) => assert.strictEqual(parse(cmd).action, 'doc', cmd));
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `node tests/verify-fortios-tree.cjs`
Expected: the documented-command tests FAIL with status `unknown`.

- [ ] **Step 3: Implement the fallback**

Rename today's body after the drift check to `parseHand(tokens, pipePart)` and add `parseDocumented(tokens, pipePart)`, which also reports `allExact`. `matchChildKey` compares lowercased keys. A documented command accepts extra tokens only when `params` is non-empty (`// shortcut: argument count and type are not checked, add per-command validation when a scenario needs it`). Choose the result as follows; this order is the part the tests do not fully determine:

1. Version-drift error: unchanged.
2. Hand `ok` and every typed word is the full hand key or alias: hand.
3. Hand `ok` through a prefix, documented `ok` and `allExact`: documented.
4. Hand `ok` or `invalid-arg`: hand.
5. Documented `ok`: documented.
6. Hand `unknown` and documented `incomplete`: documented.
7. Otherwise: hand.

- [ ] **Step 4: Verify**

Run: `node tests/run-all.cjs`
Expected: all PASS, including `verify-engine` and `verify-coverage`.

### Task 3: `?`, Tab, browser test and docs

**Files:**
- Modify: `js/cli-tree.js` (`walkForHelp`, `getHelp`, `autocomplete`), `tests/verify-fortios-tree.cjs`, `e2e/smoke.spec.cjs`, `CLAUDE.md`, `docs/ui-contract.md`

**Interfaces:**
- Consumes: Task 1 tree, Task 2 `matchChildKey`.
- Produces: unchanged return shapes of `getHelp` and `autocomplete`; options are the union of both trees.

- [ ] **Step 1: Write the failing tests**

```js
test('help merges both trees without duplicates; hand descriptions win', () => {
  const tokens = CLITree.getHelp('diagnose ?').options.map((o) => o.token);
  assert.strictEqual(new Set(tokens).size, tokens.length);
  ['autoupdate', 'debug', 'sniffer', 'wad'].forEach((t) => assert(tokens.includes(t), t));
  const debug = CLITree.getHelp('diagnose ?').options.find((o) => o.token === 'debug');
  assert.strictEqual(debug.desc, CLITree.COMMAND_TREE.diagnose.children.debug.desc);
});

test('Tab completes a documented word', () => {
  assert.strictEqual(CLITree.autocomplete('diagnose autoupd').completed, 'diagnose autoupdate ');
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `node tests/verify-fortios-tree.cjs`
Expected: both FAIL.

- [ ] **Step 3: Merge the children while walking**

`walkForHelp` tracks the hand node and the documented node for the same path and returns `currentChildren` as `{ ...documented, ...hand }`. A documented leaf with `params` adds one `<params>` option when the hand node has no `arg`.

- [ ] **Step 4: Add the browser test**

In `e2e/smoke.spec.cjs`, following the existing ticket CLI test: open a ticket in guided mode, type `diagnose autoupdate versions` and expect the not-simulated text, then type `diagnose autoupd` plus Tab and expect the input value `diagnose autoupdate `.

- [ ] **Step 5: Update docs**

`CLAUDE.md`: add `python build_cli_tree.py` under Commands and one Architecture bullet (hand tree first, documented tree as fallback, action `doc`). `docs/ui-contract.md`: add the script and `window.FGT_FORTIOS_TREE`.

- [ ] **Step 6: Verify**

Run: `node tests/run-all.cjs && npx playwright test`
Expected: all PASS.
