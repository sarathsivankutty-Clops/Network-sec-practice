'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const DeviceRender = require('../js/device-render.js');
const CLIEngine = require('../js/cli-engine.js');
const { test, done } = require('./harness.cjs');

const ACTION = 'get.system.perf';
const CMD = 'get system performance status';
const SRC = 'https://docs.fortinet.com/document/fortigate/7.4.0/cli-reference';
const base = require('../scenarios/rpf.js');
const ike = require('../scenarios/ipsec-phase1.js');
const withOutputs = (outputs, device) => ({ ...base, outputs, device });
const noPerf = () => { const o = { ...base.outputs }; delete o[ACTION]; return o; };
const fake = (extra) => ({ sourceUrl: SRC, tier: 'docs', version: '7.4', checked80: false, render: (d) => [`cpu ${d.cpu}`], ...extra });
const run = (sc) => CLIEngine.createSession(sc, 'guided').runCommand(CMD);
const reg = (e) => { DeviceRender.reset(); DeviceRender.register(ACTION, e, { skipGoldenCheck: true }); };

test('register rejects an entry without sourceUrl', () => {
  DeviceRender.reset();
  assert.throws(() => DeviceRender.register(ACTION, fake({ sourceUrl: '' }), { skipGoldenCheck: true }), /sourceUrl/);
});

test('register rejects bad tier and duplicate id', () => {
  DeviceRender.reset();
  assert.throws(() => DeviceRender.register(ACTION, fake({ tier: 'synthetic' }), { skipGoldenCheck: true }), /tier/);
  DeviceRender.register(ACTION, fake(), { skipGoldenCheck: true });
  assert.throws(() => DeviceRender.register(ACTION, fake(), { skipGoldenCheck: true }), /duplicate/);
});

test('register rejects a missing golden file unless skipped', () => {
  DeviceRender.reset();
  assert.throws(() => DeviceRender.register('no.such.action', fake()), /golden/);
});

test('render returns null when device missing, and for unknown ids', () => {
  reg(fake());
  assert.strictEqual(DeviceRender.render(ACTION, undefined, {}), null);
  assert.strictEqual(DeviceRender.render('nope', { cpu: 1 }, {}), null);
  assert.deepStrictEqual(DeviceRender.ids(), [ACTION]);
});

test('render returns synthetic provenance with source and note', () => {
  reg(fake());
  const r = DeviceRender.render(ACTION, { cpu: 5 }, {});
  assert.strictEqual(r.provenance, 'synthetic');
  assert.strictEqual(r.sourceUrl, SRC);
  assert(/docs/.test(r.note));
  assert.deepStrictEqual(r.lines, [{ text: 'cpu 5', semanticKey: null }]);
});

test('engine uses renderer when ticket has no hand output', () => {
  reg(fake());
  const r = run(withOutputs(noPerf(), { cpu: 7 }));
  const b = r.blocks[r.blocks.length - 1];
  assert.deepStrictEqual(b.lines.map((l) => l.text), ['cpu 7']);
  assert.strictEqual(b.provenance.tier, 'synthetic');
  assert.strictEqual(b.provenance.sourceUrl, SRC);
});

test('engine falls back to "not simulated" when renderer returns null or no device', () => {
  reg(fake({ render: () => null }));
  assert(/no output simulated/.test(JSON.stringify(run(withOutputs(noPerf(), { cpu: 7 })).blocks)));
  reg(fake());
  assert(/no output simulated/.test(JSON.stringify(run({ ...withOutputs(noPerf(), undefined), id: 'no-device-model' }).blocks)));
});

test('engine prefers hand output over renderer', () => {
  reg(fake());
  const sc = withOutputs({ ...base.outputs, [ACTION]: { provenance: 'docs', sourceUrl: SRC, lines: ['HAND'] } }, { cpu: 7 });
  const txt = JSON.stringify(run(sc).blocks);
  assert(txt.includes('HAND') && !txt.includes('cpu 7'));
});

test('a throwing renderer returns null and does not break the terminal', () => {
  reg(fake({ render: () => { throw new Error('boom'); } }));
  assert.strictEqual(DeviceRender.render(ACTION, { cpu: 1 }, {}), null);
  assert(/no output simulated/.test(JSON.stringify(run(withOutputs(noPerf(), { cpu: 7 })).blocks)));
});

test('meta returns registered metadata without the render function, and note reaches the block note', () => {
  reg(fake({ note: 'partial layout' }));
  assert.deepStrictEqual(DeviceRender.meta(ACTION), { sourceUrl: SRC, tier: 'docs', version: '7.4', checked80: false, note: 'partial layout' });
  assert.strictEqual(DeviceRender.meta('nope'), null);
  assert(/. partial layout$/.test(DeviceRender.render(ACTION, { cpu: 1 }, {}).note));
});

test('skipGoldenCheck is not used outside tests', () => {
  const root = path.join(__dirname, '..');
  ['js', 'data', 'scenarios'].forEach((d) => fs.readdirSync(path.join(root, d)).filter((f) => f.endsWith('.js')).forEach((f) => {
    const src = fs.readFileSync(path.join(root, d, f), 'utf8');
    if (f === 'device-render.js') return; // defines the option
    assert(!src.includes('skipGoldenCheck'), `${d}/${f} uses skipGoldenCheck`);
  }));
});

// Target-specific branches: the fake serves exactly one target; every other target keeps the "not simulated" text.
const texts = (r) => r.blocks.map((b) => b.lines.map((l) => l.text).join('|')).join('|');
const runOn = (sc, cmd) => CLIEngine.createSession(sc, 'guided').runCommand(cmd);
const serving = (id, key, value) => { DeviceRender.reset(); DeviceRender.register(id, fake({ render: (d, a) => (a[key] === value ? [`RENDERED ${value}`] : null) }), { skipGoldenCheck: true }); };
const branch = (name, id, sc, cmdFor, served, other, hand, notSim) => test(`engine branch ${name}: rendered, no leak, hand wins`, () => {
  serving(id, served.key, served.value);
  const r = runOn({ ...sc, device: { x: 1 } }, cmdFor(served.value));
  assert(texts(r).includes(`RENDERED ${served.value}`));
  const last = r.blocks[r.blocks.length - 1];
  assert.strictEqual(last.provenance.tier, 'synthetic');
  assert.strictEqual(last.provenance.sourceUrl, SRC);
  const o = texts(runOn({ ...sc, device: { x: 1 } }, cmdFor(other)));
  assert(!o.includes('RENDERED') && notSim.test(o), `no leak / not-simulated text: ${o}`);
  const h = texts(runOn({ ...sc, device: { x: 1 } }, cmdFor(hand)));
  assert(!h.includes('RENDERED'), 'hand output must win');
});
branch('show.firewall.policy id', 'show.firewall.policy', base, (v) => `show firewall policy ${v}`, { key: 'id', value: '7' }, '9', '5', /no firewall policy 9 simulated/);
branch('router.table.details ip', 'router.table.details', base, (v) => `get router info routing-table details ${v}`, { key: 'ip', value: '9.9.9.9' }, '8.8.8.8', '172.16.1.10', /no routing-table details simulated for 8\.8\.8\.8/);
const pingSc = { ...base, outputs: { ...base.outputs, 'exec.ping.1.1.1.1': { provenance: 'docs', sourceUrl: SRC, lines: ['HAND PING'] } } };
branch('exec.ping target', 'exec.ping', pingSc, (v) => `execute ping ${v}`, { key: 'target', value: '9.9.9.9' }, '8.8.8.8', '1.1.1.1', /ping to 8\.8\.8\.8 is not simulated/);

test('engine branch namedArgs: uncovered hand output consults renderer; null keeps text; covered hand wins', () => {
  const act = 'vpn.ike.gateway.list';
  const cmd = (n) => `diagnose vpn ike gateway list name ${n}`;
  const sc = { ...ike, device: { x: 1 } };
  DeviceRender.reset();
  DeviceRender.register(act, fake({ render: (d, a) => ((a.rest || []).includes('branch1') ? ['RENDERED branch1'] : null) }), { skipGoldenCheck: true });
  assert(texts(runOn(sc, cmd('branch1'))).includes('RENDERED branch1'));
  assert(/no output simulated for 'nope'/.test(texts(runOn(sc, cmd('nope')))));
  const pinned = { ...sc, outputArgs: { [act]: ['branch1'] } };
  const h = texts(runOn(pinned, cmd('branch1')));
  assert(!h.includes('RENDERED') && h.includes('vd: root/0'));
});

DeviceRender.reset();
done();
