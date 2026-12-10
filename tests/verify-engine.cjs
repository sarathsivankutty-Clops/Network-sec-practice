'use strict';

const assert = require('assert');
const dataset = require('../data/reference-data.js');
const CLITree = require('../js/cli-tree.js');
const CLIEngine = require('../js/cli-engine.js');
const { createStorage } = require('../js/storage.js');
const QuizEngine = require('../js/quiz-engine.js');

const scImplicit = require('../scenarios/implicit-deny.js');
const scRpf = require('../scenarios/rpf.js');
const scIpsec = require('../scenarios/ipsec-phase2.js');
const scNat = require('../scenarios/wrong-nat.js');

const SCENARIOS = [scImplicit, scRpf, scIpsec, scNat];

const { test, done } = require('./harness.cjs');

function makeMemoryStore() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); }
  };
}

console.log('Running FortiGate Lab Engine Tests...\n');

test('Dataset loaded with 48 commands and 10 scenarios', () => {
  assert.strictEqual(dataset.commands.length, 48);
  assert.strictEqual(dataset.scenarios.length, 10);
});

test('All 4 scenarios follow FortiOS packet lifecycle order and wrong-nat uses fault status', () => {
  const expectedOrder = ['ingress', 'dnat', 'route-rpf', 'policy', 'snat', 'egress'];
  SCENARIOS.forEach((sc) => {
    assert.deepStrictEqual(sc.pipeline.stages.map((s) => s.id), expectedOrder);
  });
  const natStage = scNat.pipeline.stages.find((s) => s.id === 'snat');
  assert.strictEqual(natStage.status, 'fault');
  assert.strictEqual(natStage.statusLabel, 'WRONG RESULT');
});

test('CLITree prefix matching, ? help, Tab autocomplete, and pipe grep', () => {
  const parsed = CLITree.parseCommand('diag deb flow fil addr 10.10.20.15');
  assert.strictEqual(parsed.status, 'ok');
  assert.strictEqual(parsed.action, 'debug.flow.filter.addr');
  assert.strictEqual(parsed.args.ip, '10.10.20.15');

  const amb = CLITree.parseCommand('diag sys s');
  assert.strictEqual(amb.status, 'ambiguous');
  assert(amb.candidates.includes('session'));
  assert(amb.candidates.includes('sdwan'));

  const help = CLITree.getHelp('diagnose debug flow ?');
  assert.strictEqual(help.status, 'ok');
  assert(help.options.some((o) => o.token === 'filter'));
  assert(help.options.some((o) => o.token === 'trace'));

  const tab = CLITree.autocomplete('diag deb fl');
  assert.strictEqual(tab.status, 'completed');
  assert.strictEqual(tab.completed, 'diagnose debug flow ');

  const piped = CLITree.parseCommand('show firewall policy | grep dmz -f');
  assert.strictEqual(piped.status, 'ok');
  assert.strictEqual(piped.pipe.term, 'dmz');
  assert.strictEqual(piped.pipe.contextBlock, true);
});

test('CLITree rejects FortiOS 7.2 IKE log-filter with 7.4.1+ syntax error', () => {
  const parsed = CLITree.parseCommand('diagnose vpn ike log-filter dst-addr4 203.0.113.2');
  assert.strictEqual(parsed.status, 'version-error');
  assert(parsed.message.includes('7.4.1+'));
  assert(parsed.message.includes('rem-addr4'));
});

test('Scenario 1 (implicit-deny): full Guided workflow + zero spoiler leakage + cleanup check', () => {
  const session = CLIEngine.createSession(scImplicit, 'guided');

  // Generate traffic before debug enabled produces coach note, no trace output
  const earlyTraffic = session.generateTraffic('dmz-to-app-443');
  assert.strictEqual(earlyTraffic.producedDebug, false);
  assert.strictEqual(earlyTraffic.blocks[0].kind, 'coach');

  // Proper sequence: filter -> trace -> enable -> traffic
  assert.strictEqual(session.runCommand('diag deb flow fil addr 10.10.20.15').ok, true);
  assert.strictEqual(session.runCommand('diag deb flow trace start 10').ok, true);
  assert.strictEqual(session.runCommand('diag deb enable').ok, true);
  const tr = session.generateTraffic('dmz-to-app-443');
  assert.strictEqual(tr.producedDebug, true);

  const traceBlock = tr.blocks[0];
  // Anti-spoiler check: no isRootCause or dropStage in public lines
  traceBlock.lines.forEach((line) => {
    assert.strictEqual('isRootCause' in line, false);
    assert.strictEqual('semanticKey' in line, false);
  });

  // Pre-commit decode explains fields without saying ROOT CAUSE
  const dropLine = traceBlock.lines.find((l) => l.text.includes('Denied by forward policy check'));
  assert(dropLine);
  const preDecode = session.decodeLine(dropLine.lineId);
  assert.strictEqual(preDecode.unlocked, true);
  assert(!preDecode.explanation.includes('ROOT CAUSE'));

  // Wrong attempt on session allocation line gives helpful feedback without revealing
  const sessionLine = traceBlock.lines.find((l) => l.text.includes('allocate a new session'));
  session.toggleMarkLine(sessionLine.lineId);
  const wrongRes = session.confirmDiagnosis({ category: 'policy', explanation: '' });
  assert.strictEqual(wrongRes.outcome, 'wrong');
  assert.strictEqual(wrongRes.attempts, 1);

  // Correct confirm
  session.clearMarks();
  session.toggleMarkLine(dropLine.lineId);
  const solvedRes = session.confirmDiagnosis({ category: 'policy', explanation: 'No policy from dmz to port2' });
  assert.strictEqual(solvedRes.outcome, 'solved');
  assert.strictEqual(solvedRes.debrief.hasDebugLeftOn, true);
  assert.strictEqual(solvedRes.debrief.pipeline.dropStage, 'policy');

  // Cleanup ticks sequence and clears hasDebugLeftOn
  session.runCommand('diagnose debug disable');
  session.runCommand('diagnose debug reset');
  assert.strictEqual(session.getState().hasDebugLeftOn, false);
  const cleanStep = session.getState().sequence.steps.find((s) => s.id === 'cleanup');
  assert.strictEqual(cleanStep.status, 'done');
});

test('Scenario 2 (rpf): sniffer + routing table + debug flow RPF drop', () => {
  const session = CLIEngine.createSession(scRpf, 'solo');

  // Solo mode locks Decode until first Confirm
  assert.strictEqual(session.getState().decodeAccess.unlocked, false);

  const sniffArm = session.runCommand("diagnose sniffer packet any 'host 192.168.11.20 and icmp' 4 2 l");
  assert(sniffArm.blocks[0].lines.some((l) => l.text.includes('interfaces=[any]')));
  assert(!sniffArm.blocks[0].lines.some((l) => l.text.includes('port2 in')));
  const sniffTr = session.generateTraffic('branch-to-hq-icmp');
  assert(sniffTr.blocks[0].lines.some((l) => l.text.includes('port2 in')));
  session.stopStream();

  const route = session.runCommand('get router info routing-table all');
  assert(route.blocks[0].lines.some((l) => l.text.includes('172.16.1.0/24') && l.text.includes('port1')));

  session.runCommand('diag deb flow fil saddr 172.16.1.10');
  session.runCommand('diag deb flow trace start 5');
  session.runCommand('diag deb enable');
  const tr = session.generateTraffic('branch-to-hq-icmp');
  const rpfLine = tr.blocks[0].lines.find((l) => l.text.includes('reverse path check fail, drop'));
  assert(rpfLine);

  // Cleanup before confirm
  session.runCommand('diag deb disable');
  session.runCommand('diag deb reset');

  session.toggleMarkLine(rpfLine.lineId);
  const res = session.confirmDiagnosis({ category: 'rpf', explanation: 'Stale static route on port1' });
  assert.strictEqual(res.outcome, 'solved');
  assert.strictEqual(res.debrief.hasDebugLeftOn, false);
  assert.strictEqual(res.debrief.rubric.find((r) => r.id === 'cleanup').met, true);
});

test('rubric filter-before-debug is not applicable when debug never enabled', () => {
  const session = CLIEngine.createSession(scRpf, 'interview');
  const out = session.runCommand('get system status');
  session.toggleMarkLine(out.blocks[0].lines[0].lineId);
  const explanation = 'I think the problem is a wrong NAT setting on the policy because the output of the system status command looks fine to me overall.';
  const res = session.confirmDiagnosis({ category: 'nat', explanation });
  assert(res.debrief, 'interview wrong diagnosis ends run with debrief');
  const item = res.debrief.rubric.find((r) => r.id === 'filter-order');
  assert.notStrictEqual(item.status, 'met');
  assert.strictEqual(item.status, 'na');
  assert.strictEqual(res.debrief.rubric.find((r) => r.id === 'cleanup').status, 'met');
});

test('Scenario 3 (ipsec-phase2): Interview mode locks ?/Tab, enforces 20 words, and catches IKE/flow selectors', () => {
  const session = CLIEngine.createSession(scIpsec, 'interview');

  // Assists disabled in interview
  assert.strictEqual(session.requestHelp('diagnose vpn ?').allowed, false);
  assert.strictEqual(session.requestTabComplete('diag vp').allowed, false);
  assert.strictEqual(session.useHint(1).ok, false);

  const gw = session.runCommand('diagnose vpn ike gateway list');
  assert(gw.blocks[0].lines.some((l) => l.text.includes('IKE SA: created 1/1')));
  const tun = session.runCommand('diagnose vpn tunnel list');
  assert(tun.blocks[0].lines.some((l) => l.text.includes('sa=0')));

  session.runCommand('diagnose vpn ike log filter rem-addr4 203.0.113.2');
  session.runCommand('diagnose debug application ike -1');
  session.runCommand('diagnose debug enable');
  const tr = session.generateTraffic('hq-to-branch-vpn');
  const nopropLine = tr.blocks[0].lines.find((l) => l.text.includes('no proposal chosen'));
  assert(nopropLine);

  session.toggleMarkLine(nopropLine.lineId);
  // Too short explanation blocked
  const shortCheck = session.canConfirm('ipsec-p2', 'Phase 2 selector mismatch.');
  assert.strictEqual(shortCheck.allowed, false);

  const goodExplanation = 'I checked diagnose vpn ike gateway list and saw Phase 1 established while IPsec SA was zero. Tunnel list showed sa=0 and wrong dst selector 10.20.2.0/24 instead of 10.20.5.0/24, confirmed by no proposal chosen in IKE debug. Fix Phase 2 dst-subnet.';
  session.runCommand('diagnose debug disable');
  session.runCommand('diagnose debug reset');
  const res = session.confirmDiagnosis({ category: 'ipsec-p2', explanation: goodExplanation });
  assert.strictEqual(res.outcome, 'solved');
  assert.strictEqual(res.debrief.interview.userExplanation, goodExplanation);
});

test('Scenario 4 (wrong-nat): session filter/list + unfiltered session clear warning + SNAT diagnosis', () => {
  const session = CLIEngine.createSession(scNat, 'guided');

  // Unfiltered session clear triggers production safety warning
  const danger = session.runCommand('diagnose sys session clear');
  assert.strictEqual(danger.blocks[0].kind, 'warning');

  session.runCommand('diagnose sys session filter src 10.10.1.40');
  const list = session.runCommand('diagnose sys session list');
  const snatLine = list.blocks[0].lines.find((l) => l.text.includes('act=snat'));
  assert(snatLine);
  assert(snatLine.text.includes('203.0.113.10'));

  session.toggleMarkLine(snatLine.lineId);
  const res = session.confirmDiagnosis({ category: 'nat', explanation: 'Using wan1 IP instead of Partner-SNAT-Pool' });
  assert.strictEqual(res.outcome, 'solved');
  // Cleanup rubric reflects the earlier unsafe unfiltered session clear!
  assert.strictEqual(res.debrief.rubric.find((r) => r.id === 'cleanup').met, false);
});

test('Hint ladder enforces 1-command guard and max 3 marked lines', () => {
  const session = CLIEngine.createSession(scImplicit, 'guided');
  assert.strictEqual(session.useHint(1).ok, true);
  // Hint 2 locked until a command runs
  assert.strictEqual(session.useHint(2).ok, false);
  session.runCommand('show firewall policy');
  assert.strictEqual(session.useHint(2).ok, true);

  // Max 3 marked lines
  const lines = session.getState().outputBlocks[0].lines;
  assert.strictEqual(session.toggleMarkLine(lines[0].lineId).ok, true);
  assert.strictEqual(session.toggleMarkLine(lines[1].lineId).ok, true);
  assert.strictEqual(session.toggleMarkLine(lines[2].lineId).ok, true);
  assert.strictEqual(session.toggleMarkLine(lines[3].lineId).ok, false);
});

test('Storage persists runs, tracks missed commands, handles corrupt JSON, and resets only on RESET', () => {
  const mem = makeMemoryStore();
  const storage = createStorage(mem);
  const session = CLIEngine.createSession(scImplicit, 'guided');
  session.runCommand('diag deb flow fil addr 10.10.20.15');
  session.runCommand('diag deb flow trace start 10');
  session.runCommand('diag deb enable');
  const tr = session.generateTraffic('dmz-to-app-443');
  const dropLine = tr.blocks[0].lines.find((l) => l.text.includes('Denied by forward policy check'));
  session.toggleMarkLine(dropLine.lineId);
  const res = session.confirmDiagnosis({ category: 'policy', explanation: '' });

  storage.recordRun(res.debrief);
  const rollup = storage.getProgressRollup(SCENARIOS);
  assert.strictEqual(rollup.totalRuns, 1);
  assert.strictEqual(rollup.habits.cleanupForgotten, 1);
  assert(storage.getMissedCommands().length >= 1);

  assert.strictEqual(storage.resetAll('WRONG').ok, false);
  assert.strictEqual(storage.resetAll('RESET').ok, true);
  assert.strictEqual(storage.getRuns().length, 0);

  // Corrupt storage check
  mem.setItem('fgt_lab_state_v1', '{not valid json');
  const corruptStore = createStorage(mem);
  assert.strictEqual(corruptStore.getStatus().status, 'corrupt');
  assert.strictEqual(corruptStore.getStatus().rawCorruptData, '{not valid json');
});

test('Recall Quiz grades MCQ and abbreviated typed FortiOS commands + updates Leitner boxes', () => {
  const storage = createStorage(makeMemoryStore());
  const qs = QuizEngine.getQuestionsForSet('debug-flow', storage);
  const rpfQ = qs.find((q) => q.id === 'df-rpf');
  const mcqRes = QuizEngine.gradeAnswer(rpfQ, 1, storage);
  assert.strictEqual(mcqRes.isCorrect, true);
  assert.strictEqual(mcqRes.box, 2);

  const filterQ = qs.find((q) => q.id === 'df-cmd-filter');
  const typedRes = QuizEngine.gradeAnswer(filterQ, 'diag deb flow fil addr 10.10.20.15', storage);
  assert.strictEqual(typedRes.isCorrect, true);
  assert.strictEqual(typedRes.box, 2);

  const wrongRes = QuizEngine.gradeAnswer(filterQ, 'get system status', storage);
  assert.strictEqual(wrongRes.isCorrect, false);
  assert.strictEqual(wrongRes.box, 1);
});

test('quiz question exposes distinguishing detail', () => {
  const qs = QuizEngine.getQuestionsForSet('debug-flow', createStorage(makeMemoryStore()));
  assert.strictEqual(qs.length, 6);
  qs.forEach((q) => assert(q.detail, `${q.id} has no detail`));
  assert.strictEqual(new Set(qs.map((q) => q.detail)).size, 6);
  assert.strictEqual(qs.find((q) => q.id === 'df-rpf').detail, 'reverse path check fail, drop');
});

test('most-missed groups show firewall policy variants', () => {
  const storage = createStorage(makeMemoryStore());
  ['show firewall policy 4', 'show firewall policy'].forEach((command) => {
    storage.recordRun({ scenarioId: 'implicit-deny', status: 'solved', missedCommands: [{ command, why: 'w', category: 'c' }] });
  });
  const top = storage.getProgressRollup(SCENARIOS).habits.topMissedCommands;
  assert.strictEqual(top.length, 1);
  assert.strictEqual(top[0].command, 'show firewall policy');
  assert.strictEqual(top[0].missCount, 2);
});

test('missed-command quiz keeps the full command including its argument', () => {
  const storage = createStorage(makeMemoryStore());
  const cmd = 'diagnose debug flow trace start 10';
  storage.recordRun({ scenarioId: 'implicit-deny', status: 'solved', missedCommands: [{ command: cmd, why: 'start a trace', category: 'c' }] });
  const q = QuizEngine.getQuestionsForSet('mixed', storage).find((x) => x.id.startsWith('missed-'));
  assert.strictEqual(q.displayAnswer, cmd);
  assert.strictEqual(QuizEngine.gradeAnswer(q, cmd, storage).isCorrect, true);
});

test('M1: route_details_unknown_ip & policy_id_not_in_scenario & unknown ping do not leak another target', () => {
  const session = CLIEngine.createSession(scImplicit, 'guided');
  const rt = session.runCommand('get router info routing-table details 8.8.8.8');
  assert(!rt.blocks[0].lines.some((l) => l.text.includes('172.16.50.0')));

  const pol = session.runCommand('show firewall policy 99');
  assert(!pol.blocks[0].lines.some((l) => l.text.includes('edit ')));

  const ping = session.runCommand('execute ping 8.8.8.8');
  assert(!ping.blocks[0].lines.some((l) => l.text.includes('172.16.50.10')));

  const validRt = session.runCommand('get router info routing-table details 172.16.50.10');
  assert(validRt.blocks[0].lines.some((l) => l.text.includes('172.16.50.0/24')));
});

test('M2: sniffer_before_traffic_empty & sniffer_host_not_in_packets', () => {
  const session = CLIEngine.createSession(scNat, 'guided');
  const arm = session.runCommand("diagnose sniffer packet any 'host 203.0.113.50' 4 0 l");
  assert(!arm.blocks[0].lines.some((l) => l.text.includes('syn')));

  const tr = session.generateTraffic('billing-to-partner-443');
  assert(tr.blocks[0].lines.some((l) => l.text.includes('0 packets received by filter')));
  assert(!tr.blocks[0].lines.some((l) => l.text.includes('203.0.113.10')));
});

test('M3: ipsec_src_selector_not_root', () => {
  const session = CLIEngine.createSession(scIpsec, 'guided');
  const tun = session.runCommand('diagnose vpn tunnel list');
  const srcLine = tun.blocks[0].lines.find((l) => l.text.includes('src: 0:10.10.1.0'));
  assert(srcLine);
  session.toggleMarkLine(srcLine.lineId);
  const res = session.confirmDiagnosis({ category: 'ipsec-p2', explanation: '' });
  assert.strictEqual(res.outcome, 'wrong');
});

test('M4: guided_ike_with_mismatched_flow_filter still emits IKE debug block', () => {
  const session = CLIEngine.createSession(scIpsec, 'guided');
  session.runCommand('diagnose debug flow filter addr 203.0.113.2');
  session.runCommand('diagnose debug flow trace start 10');
  session.runCommand('diagnose vpn ike log filter rem-addr4 203.0.113.2');
  session.runCommand('diagnose debug application ike -1');
  session.runCommand('diagnose debug enable');
  const tr = session.generateTraffic('hq-to-branch-vpn');
  assert.strictEqual(tr.producedDebug, true);
  assert(tr.blocks.some((b) => b.lines.some((l) => l.text.includes('no proposal chosen'))));
});

test('M5: provenance_honesty — simulator confirmations are never tagged docs or kb', () => {
  const session = CLIEngine.createSession(scImplicit, 'guided');
  const cmds = [
    'diagnose debug flow filter addr 10.10.20.15',
    'diagnose debug flow trace start 10',
    'diagnose debug enable',
    'diagnose debug disable',
    'diagnose debug reset'
  ];
  cmds.forEach((cmd) => {
    const res = session.runCommand(cmd);
    res.blocks.forEach((blk) => {
      assert.strictEqual(blk.provenance.tier, 'synthetic', `Expected synthetic provenance for "${cmd}", got ${blk.provenance.tier}`);
    });
  });
});

test('M7: cleanup_step_requires_reset — disable alone leaves reset in missedCommands', () => {
  const session = CLIEngine.createSession(scImplicit, 'guided');
  session.runCommand('diagnose debug flow filter addr 10.10.20.15');
  session.runCommand('diagnose debug flow trace start 10');
  session.runCommand('diagnose debug enable');
  const tr = session.generateTraffic('dmz-to-app-443');
  session.runCommand('show firewall policy');
  session.runCommand('diagnose debug disable');
  const dropLine = tr.blocks[0].lines.find((l) => l.text.includes('Denied by forward policy check'));
  session.toggleMarkLine(dropLine.lineId);
  const res = session.confirmDiagnosis({ category: 'policy', explanation: '' });
  assert(res.debrief.missedCommands.some((m) => m.command.includes('diagnose debug reset')));
});

test('M9 + Minor #6: real FortiOS unfiltered trace prints with Guided warning and permanently latches filter-order rubric', () => {
  const session = CLIEngine.createSession(scImplicit, 'guided');
  session.runCommand('diagnose debug flow trace start 10');
  session.runCommand('diagnose debug enable');
  const tr = session.generateTraffic('dmz-to-app-443');
  assert.strictEqual(tr.producedDebug, true);
  assert(tr.blocks.some((b) => b.kind === 'warning'));
  // Enabling again after setting a filter does NOT erase the earlier unfiltered enable
  session.runCommand('diagnose debug flow filter addr 10.10.20.15');
  session.runCommand('diagnose debug enable');
  const dropLine = tr.blocks.find((b) => b.kind === 'output').lines.find((l) => l.text.includes('Denied by forward policy check'));
  session.toggleMarkLine(dropLine.lineId);
  const res = session.confirmDiagnosis({ category: 'policy', explanation: '' });
  assert.strictEqual(res.debrief.rubric.find((r) => r.id === 'filter-order').met, false);
});

test('M10: abandoned_run_no_missed', () => {
  const storage = createStorage(makeMemoryStore());
  const session = CLIEngine.createSession(scNat, 'guided');
  const ab = session.abandonRun();
  storage.recordRun(ab.debrief);
  assert.strictEqual(storage.getMissedCommands().length, 0);
});

test('Minor #1 & #5: post_finish_immutable & invalid typo does not unlock next hint', () => {
  const session = CLIEngine.createSession(scImplicit, 'guided');
  assert.strictEqual(session.useHint(1).ok, true);
  session.runCommand('xyz_not_a_command');
  assert.strictEqual(session.useHint(2).ok, false);
  session.runCommand('diagnose debug flow filter addr 10.10.20.15');
  assert.strictEqual(session.useHint(2).ok, true);

  session.runCommand('diagnose debug flow trace start 10');
  session.runCommand('diagnose debug enable');
  const tr = session.generateTraffic('dmz-to-app-443');
  const dropLine = tr.blocks[0].lines.find((l) => l.text.includes('Denied by forward policy check'));
  session.toggleMarkLine(dropLine.lineId);
  const solved = session.confirmDiagnosis({ category: 'policy', explanation: '' });
  assert.strictEqual(solved.outcome, 'solved');

  // Timeout confirm or abandon after solve must NOT overwrite solved
  const lateTimeout = session.confirmDiagnosis({ category: '', explanation: '', isTimeoutSubmission: true });
  assert.strictEqual(lateTimeout.ok, false);
  assert.strictEqual(session.getState().status, 'solved');

  const lateAbandon = session.abandonRun();
  assert.strictEqual(lateAbandon.ok, false);
  assert.strictEqual(session.getState().status, 'solved');
});

test('M6 & Content: no spoilers in TKT-004 title or TKT-002 topology, and get system status does not unlock Guided Decode', () => {
  assert(!scNat.title.toLowerCase().includes('snat'));
  assert(!scRpf.topology.links.some((l) => l.label.includes('old link')));
  assert(!scRpf.outputs['router.table.all'].lines.some((l) => String(typeof l === 'string' ? l : l.text).includes('wan1')));

  const session = CLIEngine.createSession(scImplicit, 'guided');
  session.runCommand('get system status');
  assert.strictEqual(session.getState().decodeAccess.unlocked, false);
});

const TICKETS = ['conserve-mode', 'ha-out-of-sync', 'sdwan-member', 'ipsec-phase1', 'vip-unreachable', 'ldap-group', 'https-warning', 'webfilter-block'].map((n) => require(`../scenarios/${n}.js`));

test('Every 8.0 ticket is solvable with its expected commands and leaks nothing early', () => {
  const ids = new Set(SCENARIOS.map((s) => s.id));
  TICKETS.forEach((sc) => {
    assert(!ids.has(sc.id), sc.id);
    ids.add(sc.id);
    assert(CLIEngine.ROOT_CAUSE_CATEGORIES.some((c) => c.id === sc.rootCause.category), sc.id);
    sc.rootCause.semanticKeys.concat(sc.keyLineSemanticKeys).forEach((k) => assert(sc.decodes[k], `${sc.id} decode ${k}`));
    Object.keys(sc.outputs).forEach((a) => sc.outputs[a].lines.forEach((l) => { if (l.semanticKey) assert(sc.decodes[l.semanticKey], `${sc.id} ${l.semanticKey}`); }));
    Object.values(sc.decodes).forEach((d) => assert(!/root cause/i.test(d.preCommit), sc.id));
    const session = CLIEngine.createSession(sc, 'guided');
    const blocks = [];
    const run = (cmd) => {
      const res = session.runCommand(cmd);
      assert.strictEqual(res.status, 'ok', `${sc.id}: ${cmd} -> ${res.status}`);
      blocks.push(...res.blocks);
    };
    sc.expectedSequence.filter((s) => !/debug (disable|reset)$/.test(s.command)).forEach((s) => run(s.command));
    if (sc.snifferCaptures.length) run("diagnose sniffer packet wan2 'arp' 4");
    blocks.push(...session.generateTraffic(sc.traffic[0].id).blocks);
    const found = new Set();
    blocks.forEach((b) => (b.lines || []).forEach((l) => {
      const d = session.decodeLine(l.lineId);
      Object.entries(sc.decodes).forEach(([k, v]) => { if (d.found && d.explanation === v.preCommit) found.add(`${k}|${l.lineId}`); });
    }));
    sc.rootCause.semanticKeys.forEach((k) => {
      const hit = [...found].find((f) => f.startsWith(`${k}|`));
      assert(hit, `${sc.id}: ${k} never appears`);
    });
    const proof = [...found].find((f) => f.startsWith(`${sc.rootCause.semanticKeys[0]}|`)).split('|')[1];
    session.toggleMarkLine(proof);
    const res = session.confirmDiagnosis({ category: sc.rootCause.category, explanation: '' });
    assert.strictEqual(res.outcome, 'solved', `${sc.id}: ${res.message}`);
    assert(res.debrief.pipeline.stages.some((s) => s.id === res.debrief.pipeline.dropStage), sc.id);
  });
});

const textOf = (res) => res.blocks.map((b) => b.lines.map((l) => l.text).join('\n')).join('\n');
const ticketById = (id) => TICKETS.find((t) => t.id === id);

test('A ticket never answers a named command with another object', () => {
  const ldap = CLIEngine.createSession(ticketById('ldap-group'), 'guided');
  ['WRONG-SERVER bob badpw', 'AD-LDAP jdoe wrong', 'AD-LDAP bob Lab-Pass1'].forEach((a) => {
    assert(textOf(ldap.runCommand(`diagnose test authserver ldap ${a}`)).includes('no output simulated'), a);
  });
  assert(textOf(ldap.runCommand('diagnose test authserver ldap AD-LDAP jdoe Lab-Pass1')).includes('succeeded'));
  const https = CLIEngine.createSession(ticketById('https-warning'), 'guided');
  assert(!textOf(https.runCommand('show firewall ssl-ssh-profile NOPE')).includes('deep-inspect-corp'));
  assert(textOf(https.runCommand('show firewall ssl-ssh-profile deep-inspect-corp')).includes('deep-inspection'));
  const sdwan = CLIEngine.createSession(ticketById('sdwan-member'), 'guided');
  assert(textOf(sdwan.runCommand('diagnose sys sdwan health-check status nope')).includes('no output simulated'));
  assert(textOf(sdwan.runCommand('diagnose sys sdwan health-check status ping')).includes('Seq(2 wan2)'));
});

test('A listed policy can be shown by id; an unlisted one cannot', () => {
  [['conserve-mode', 3], ['https-warning', 4], ['ldap-group', 8], ['webfilter-block', 2]].forEach(([id, n]) => {
    const s = CLIEngine.createSession(ticketById(id), 'guided');
    assert(textOf(s.runCommand(`show firewall policy ${n}`)).includes(`edit ${n}\n`), id);
    assert(textOf(s.runCommand('show firewall policy 99')).includes('no firewall policy 99'), id);
  });
});

test('Crash log unlocks decoding, and a silent trace gives a complete reason', () => {
  const s = CLIEngine.createSession(ticketById('conserve-mode'), 'guided');
  s.runCommand('diagnose debug crashlog read');
  assert.strictEqual(s.getState().decodeAccess.unlocked, true);
  s.runCommand('diagnose debug enable');
  s.runCommand('diagnose debug flow trace start 10');
  assert(!textOf(s.generateTraffic(ticketById('conserve-mode').traffic[0].id)).includes('because .'));
});

test('Ticket diagrams show every node and mark a hop only when told to', () => {
  const Topology = require('../js/topology.js');
  SCENARIOS.concat(TICKETS).forEach((sc) => {
    const model = Topology.fromScenario(sc.topology);
    [false, true].forEach((wide) => {
      const clean = Topology.render(model, { wide });
      assert(!/NaN|undefined/.test(clean.markup + clean.label), sc.id);
      sc.topology.nodes.forEach((n) => assert(clean.label.includes(n.label), `${sc.id} ${n.label}`));
      assert(!clean.markup.includes('t-mark') && !/dropped|Fault at/.test(clean.label), sc.id);
      assert(Topology.render(model, { wide, fail: sc.pipeline.failingHopId }).markup.includes('Drop here'), sc.id);
    });
  });
});

test('? help is badged as simulator text, not Fortinet documentation', () => {
  const session = CLIEngine.createSession(SCENARIOS[0], 'guided');
  const block = session.requestHelp('diagnose ?').blocks[0];
  assert.deepStrictEqual([block.provenance.tier, block.provenance.sourceUrl || ''], ['synthetic', '']);
});

test('flow filter and sniffer reject undefined as address', () => {
  const session = CLIEngine.createSession(scRpf, 'solo');
  const bad = (cmd) => { const r = session.runCommand(cmd); return r.blocks[0].kind === 'error'; };
  assert(bad('diagnose debug flow filter addr undefined'));
  assert(bad('diagnose sniffer packet any "host undefined" 4 5'));
  assert(bad('diagnose sniffer packet any "host 300.1.1.1" 4 5'));
  ['host 10.0.0.5 and port 443', 'host fw1.example.com', 'net 10.0.0.0/24', 'icmp', 'none'].forEach((f) => {
    assert.strictEqual(session.runCommand(`diagnose sniffer packet any "${f}" 4 5`).blocks[0].kind, 'system', f);
  });
});

done();
