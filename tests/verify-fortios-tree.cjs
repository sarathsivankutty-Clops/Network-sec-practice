'use strict';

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

test('no documented word is shadowed by a longer hand-written word', () => {
  const find = (node, doc, path) => Object.keys(doc || {}).flatMap((w) => {
    const hand = Object.keys(node || {});
    const known = hand.some((h) => h === w || (node[h].aliases || []).includes(w));
    const clash = !known && hand.some((h) => h.startsWith(w)) && doc[w].params !== undefined;
    return (clash ? [[...path, w].join(' ')] : []).concat(node && node[w] ? find(node[w].children, doc[w].children, [...path, w]) : []);
  });
  const clashes = find(CLITree.COMMAND_TREE, require('../data/fortios-tree.js'), []);
  assert.deepStrictEqual(clashes, []);
});

test('a required parameter must be typed', () => {
  ['execute ping', 'execute traceroute', 'diagnose npu np7 dvlan-mode 802.1Q'].forEach((c) => assert.strictEqual(parse(c).status, 'incomplete', c));
  assert.strictEqual(parse('show firewall address').status, 'ok');
});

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

test('help shows the parameters of a documented command', () => {
  assert(CLITree.getHelp('diagnose sniffer migsock ?').options.length > 0);
  assert(CLITree.getHelp('diagnose npu np7 dvlan-mode 802.1Q ?').options.some((o) => o.token === '<dev-id>'));
});

test('abbreviating a hand word under a documented table keeps the hand action', () => {
  assert.strictEqual(parse('get system ha stat').action, 'get.system.ha');
  assert.strictEqual(parse('get system interface phy').action, 'get.system.interface.physical');
});

test('Tab still completes a word that only the hand tree made unique before', () => {
  [['diagnose debug flow trace sta', 'diagnose debug flow trace start '],
    ['diagnose debug flow filt', 'diagnose debug flow filter '],
    ['diagnose ip rou', 'diagnose ip route ']].forEach(([typed, want]) => assert.strictEqual(CLITree.autocomplete(typed).completed, want, typed));
});

test('a documented command earns no troubleshooting-step credit', () => {
  const s = CLIEngine.createSession(require('../scenarios/implicit-deny.js'), 'guided');
  s.runCommand('diagnose debug flow trace start6 10');
  const { debrief } = s.abandonRun();
  assert(debrief.userCommands.includes('diagnose debug flow trace start6 10'), 'the command stays in the history');
  const missed = debrief.missedCommands.map((m) => m.command);
  assert(missed.some((c) => c.includes('trace start')), missed.join('; '));
});

test('phase1 and phase2 are short forms of the interface-mode tables in tickets', () => {
  ['show vpn ipsec phase1', 'sh vpn ipsec phase1'].forEach((c) => assert.strictEqual(parse(c).action, 'show.vpn.phase1', c));
  assert.strictEqual(parse('show vpn ipsec phase2').action, 'show.vpn.phase2');
});

test('too many arguments and wrong types are rejected', () => {
  assert.strictEqual(parse('diagnose sys kill 11 1234').status, 'ok');
  assert.strictEqual(parse('diagnose sys kill 11 1234 5').status, 'unknown');
  const wrong = Object.entries({ '<Integer>': 'abc', '<xxx.xxx.xxx.xxx>': '999.1.1.1' }).map(([slot, value]) => {
    const find = (node, path) => (node.params === slot ? path : Object.entries(node.children || {}).map(([k, c]) => find(c, [...path, k])).find(Boolean));
    return `${find(require('../data/fortios-tree.js').diagnose, ['diagnose']).join(' ')} ${value}`;
  });
  wrong.forEach((c) => assert.strictEqual(parse(c).status, 'invalid-arg', c));
});

test('<Enter> in the reference is not an argument', () => {
  assert(!JSON.stringify(require('../data/fortios-tree.js')).includes('<Enter>'));
});

test('? shows the parameter expected at each position', () => {
  const tokens = (c) => CLITree.getHelp(c).options.map((o) => o.token);
  assert.deepStrictEqual(tokens('diagnose sys kill ?'), ['<signal>']);
  assert.deepStrictEqual(tokens('diagnose sys kill 11 ?'), ['<pid>']);
  assert.deepStrictEqual(tokens('diagnose sys kill 11 1234 ?'), []);
});

test('a hand-written command keeps its own error for bad arguments', () => {
  assert.strictEqual(parse('diagnose sys sdwan service4 1').status, 'unknown');
  assert.strictEqual(parse('diagnose hardware deviceinfo nic').status, 'incomplete');
});

test('config mode words explain that tickets do not simulate it', () => {
  const s = CLIEngine.createSession(require('../scenarios/implicit-deny.js'), 'guided');
  ['config system interface', 'edit port1', 'set alias lan', 'next', 'end'].forEach((c) => {
    const r = s.runCommand(c);
    assert(r.ok && r.blocks[0].lines[0].text.includes('Config mode is not simulated'), c);
  });
  assert.strictEqual(s.runCommand('edit port1').ok, false, 'after end, edit is an error again');
});

test('every top-level word has a description in ?', () => {
  CLITree.getHelp('?').options.forEach((o) => assert(o.desc, o.token));
});

done();
