'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const DeviceRender = require('../js/device-render.js');
const CLIEngine = require('../js/cli-engine.js');
const CLITree = require('../js/cli-tree.js');
const DEVICES = require('../data/device-models.js');
const { test, done } = require('./harness.cjs');

require('../js/device-renderers/routing.js');

const golden = (id) => {
  const [head, ...rest] = fs.readFileSync(path.join(__dirname, 'golden', `${id}.txt`), 'utf8').replace(/\r/g, '').split('\n');
  while (rest.length && rest[rest.length - 1] === '') rest.pop();
  return { head, body: rest };
};
const lines = (r) => (r ? r.lines.map((l) => l.text) : null);
const render = (id, device, args) => lines(DeviceRender.render(id, device, args || {}));
const ws = (a) => a.map((l) => l.replace(/\s+/g, ' ').trim()); // the KB pages collapse column padding

const ifc = (name, ip, mask, extra) => Object.assign({ name, ip, mask, status: 'up', speed: '1000', type: 'physical', alias: '', mac: '00:09:0f:00:00:01' }, extra);
const st = (prefix, via, dev, ad, metric, tail) => ({ type: 'static', prefix, via, dev, ad, metric, tail });
const cn = (prefix, dev) => ({ type: 'connected', prefix, via: null, dev, ad: 0, metric: 0 });
const dev = (over) => Object.assign({ hostname: 'FGT', version: '7.4.4', build: '2662', platform: 'FortiGate-VM64-KVM', mode: 'NAT', serial: 'x', policies: [], interfaces: [], routes: [] }, over);
// Fixture whose values equal the KB 99670 sample.
const KB = () => dev({
  interfaces: [ifc('wan1', '172.25.183.5', '255.255.255.0')],
  routes: [st('0.0.0.0/0', '172.25.183.1', 'wan1', 10, 0, '[1/0]'), cn('10.80.90.0/24', 'TestSSID'), cn('10.253.240.0/20', 'wqt.root'), cn('169.254.1.1/32', 'FGT_Dialup'), cn('172.25.183.0/24', 'wan1')]
});

const ACTIONS = ['router.table.all', 'router.table.database', 'router.table.static', 'router.table.connected', 'router.table.details', 'router.kernel', 'show.router.static', 'firewall.proute.list'];

test('registered metadata equals each golden header and discloses fidelity', () => {
  ACTIONS.forEach((id) => {
    const m = DeviceRender.meta(id);
    assert(m, `${id} not registered`);
    const h = golden(id).head.match(/^SOURCE: (https?:\/\/\S+) \| TIER: (docs|kb|adapted) \| VERSION: (.+) \| CHECKED80: (yes|no)$/);
    assert(h, `${id} golden header: ${golden(id).head}`);
    assert.deepStrictEqual([m.sourceUrl, m.tier, m.version, m.checked80], [h[1], h[2], h[3], h[4] === 'yes'], id);
    assert(m.note.length > 40, `${id} note must disclose its fidelity`);
  });
});

test('renderer router.table.all reproduces its golden sample (whitespace-normalised)', () => {
  assert.deepStrictEqual(ws(render('router.table.all', KB())), ws(golden('router.table.all').body));
});

test('renderer router.table.database reproduces its golden sample (whitespace-normalised)', () => {
  assert.deepStrictEqual(ws(render('router.table.database', KB())), ws(golden('router.table.database').body));
});

test('renderer router.table.static reproduces its golden sample', () => {
  assert.deepStrictEqual(ws(render('router.table.static', KB())), ws(golden('router.table.static').body));
});

test('renderer router.table.connected reproduces its golden sample', () => {
  const d = KB();
  d.routes[3] = cn('169.254.1.1/32', 'Z3_Dialup');
  assert.deepStrictEqual(ws(render('router.table.connected', d)), ws(golden('router.table.connected').body));
});

test('renderer router.table.details reproduces its golden sample (ECMP default route) and returns null without a match', () => {
  const d = dev({ routes: [st('0.0.0.0/0', '172.31.0.1', 'MPLS', 1, 0), st('0.0.0.0/0', '192.168.2.1', 'port1', 1, 0), st('0.0.0.0/0', '192.168.122.1', 'port2', 1, 0), cn('10.0.0.0/24', 'port3')] });
  assert.deepStrictEqual(render('router.table.details', d, { ip: '4.4.4.4' }), golden('router.table.details').body, 'ECMP layout is exact (indent and suffix)');
  assert.deepStrictEqual(render('router.table.details', d, { ip: '10.0.0.7' }), ['Routing entry for 10.0.0.0/24', '  Known via "connected", distance 0, metric 0, best', '  * directly connected, port3'], 'single next hop uses the hand-output layout; longest prefix wins');
  assert.deepStrictEqual(render('router.table.details', dev({ routes: [st('0.0.0.0/0', '10.0.0.1', 'port1', 10, 0)] }), { ip: '4.4.4.4' }), ['Routing entry for 0.0.0.0/0', '  Known via "static", distance 10, metric 0, best', '  * 10.0.0.1, via port1']);
  assert.strictEqual(render('router.table.details', dev({ routes: [cn('10.0.0.0/24', 'port3')] }), { ip: '4.4.4.4' }), null);
  assert.strictEqual(render('router.table.details', d, { ip: 'x' }), null);
  assert.strictEqual(render('router.table.details', d, {}), null);
});

test('renderer router.kernel reproduces its golden tab=255 excerpt, then adds tab=254 lines in the KB 101427 layout', () => {
  const d = dev({
    interfaces: [ifc('dmz', '10.20.30.5', '255.255.255.0', { index: 7 }), ifc('TestSSID', '10.80.90.1', '255.255.255.0', { index: 27 }),
      ifc('vlantest', '10.125.124.3', '255.255.255.0', { index: 29 }), ifc('wqt.root', '10.253.255.254', '255.255.240.0', { index: 26 }), ifc('port2', '10.27.11.96', '255.255.240.0', { index: 4 })],
    routes: [cn('10.27.0.0/20', 'port2'), st('10.143.0.0/20', '10.27.9.50', 'port2', 110, 0)]
  });
  const out = render('router.kernel', d);
  assert.deepStrictEqual(out.slice(0, 12), golden('router.kernel').body);
  assert(out.includes('tab=254 vf=0 scope=253 type=1 proto=2 prio=0 0.0.0.0/0.0.0.0/0->10.27.0.0/20 pref=10.27.11.96 gwy=0.0.0.0 dev=4(port2)'), 'KB 101427 connected line');
  assert(out.includes('tab=254 vf=0 scope=0 type=1 proto=11 prio=0 0.0.0.0/0.0.0.0/0->10.143.0.0/20 pref=0.0.0.0 gwy=10.27.9.50 dev=4(port2)'), 'KB 101427 static/zebos line');
});

test('renderer show.router.static reproduces its golden sample; a tunnel route has no gateway line', () => {
  const d = dev({ routes: [st('0.0.0.0/0', '10.9.15.254', 'port1', 10, 0)] });
  assert.deepStrictEqual(render('show.router.static', d), golden('show.router.static').body);
  const t = render('show.router.static', dev({ routes: [st('10.20.5.0/24', null, 'to_Branch', 10, 0)] }));
  assert(!t.some((l) => /gateway/.test(l)) && t.includes('        set dst 10.20.5.0 255.255.255.0'));
});

test('renderer firewall.proute.list reproduces its golden sample, prints the header alone with none, and is not rendered for SD-WAN devices', () => {
  const pr = (id, oifIndex, oif, gwy, src, hitCount, lastUsed) => ({ id, iif: 5, oifIndex, oif, gwy, src, dst: '0.0.0.0/0.0.0.0', hitCount, lastUsed });
  const d = dev({ policyRoutes: [pr(1, 3, 'port1', '10.5.31.254', '172.31.135.0/255.255.255.248', 1, '2020-10-22 08:00:45'), pr(2, 4, 'port2', '10.5.63.254', '172.31.134.0/255.255.255.248', 0, '2020-10-22 09:00:50')] });
  assert.deepStrictEqual(ws(render('firewall.proute.list', d)), ws(golden('firewall.proute.list').body));
  assert.strictEqual(render('firewall.proute.list', dev()), null, 'no policy routes: layout unsourced');
  assert.strictEqual(render('firewall.proute.list', dev({ interfaces: [ifc('virtual-wan-link', '0.0.0.0', '0.0.0.0', { type: 'sdwan' })] })), null);
});

test('parser resolves the routing commands, abbreviations and grep', () => {
  const act = (c) => CLITree.parseCommand(c);
  assert.strictEqual(act('get router info routing-table static').action, 'router.table.static');
  assert.strictEqual(act('get router info routing-table connected').action, 'router.table.connected');
  assert.strictEqual(act('get router info kernel').action, 'router.kernel');
  assert.strictEqual(act('diagnose ip route list').action, 'router.kernel');
  assert.strictEqual(act('diag ip route list').action, 'router.kernel');
  assert.strictEqual(act('get router info routing-table details 8.8.8.8').action, 'router.table.details');
  assert.strictEqual(act('show router static').action, 'show.router.static');
  assert.strictEqual(act('diagnose firewall proute list').action, 'firewall.proute.list');
  assert.strictEqual(act('get router info routing-table all | grep 0.0.0.0').pipe.term, '0.0.0.0');
});

// Every ticket: renderers agree with the device and with the hand outputs.
const scenarios = fs.readdirSync(path.join(__dirname, '..', 'scenarios')).filter((f) => f.endsWith('.js') && f !== 'helpers.js').map((f) => require(path.join(__dirname, '..', 'scenarios', f)));
const hand = (s, k) => ((s.outputs[k] || {}).lines || []).map((l) => (typeof l === 'string' ? l : l.text));
const run = (s, cmd) => CLIEngine.createSession(s, 'guided').runCommand(cmd).blocks.map((b) => b.lines.map((l) => l.text)).reduce((a, b) => a.concat(b), []);
const toInt = (ip) => ip.split('.').reduce((a, o) => a * 256 + Number(o), 0);
const ipIn = (ip, prefix) => { const [n, l] = prefix.split('/'); const sz = 2 ** (32 - Number(l)); return Math.floor(toInt(ip) / sz) === Math.floor(toInt(n) / sz); };

const afterHeader = (a) => a.slice(a.indexOf('Routing table for VRF=0') + 1);

test('every ticket renders the routing-table commands, and route lines agree between all/database/static/connected/kernel/show', () => {
  scenarios.forEach((s) => {
    const d = DEVICES[s.id];
    const all = afterHeader(render('router.table.all', d));
    assert.strictEqual(all.length, d.routes.length, s.id);
    assert.deepStrictEqual(render('router.table.static', d) && afterHeader(render('router.table.static', d)), all.some((l) => l[0] === 'S') ? all.filter((l) => l[0] === 'S') : null, `${s.id} static`);
    assert.deepStrictEqual(render('router.table.connected', d) && afterHeader(render('router.table.connected', d)), all.some((l) => l[0] === 'C') ? all.filter((l) => l[0] === 'C') : null, `${s.id} connected`);
    assert.strictEqual(afterHeader(render('router.table.database', d)).length, all.length, `${s.id} database`);
    const kern254 = render('router.kernel', d).filter((l) => l.startsWith('tab=254'));
    assert.strictEqual(kern254.length, d.routes.length, `${s.id} kernel`);
    d.routes.forEach((r) => {
      assert(all.some((l) => l.includes(r.prefix) && l.includes(r.dev)), `${s.id} ${r.prefix} in routing table`);
      assert(kern254.some((l) => l.includes(`->${r.prefix} `) && l.includes(`(${r.dev})`)), `${s.id} ${r.prefix} in kernel table`);
    });
    d.routes.filter((r) => r.type === 'static').forEach((r) => assert(render('show.router.static', d).some((l) => l === `        set device "${r.dev}"`), `${s.id} ${r.dev} in show router static`));
    // the connected route of an interface and the interface IP agree
    d.routes.filter((r) => r.type === 'connected').forEach((r) => {
      const i = d.interfaces.find((x) => x.name === r.dev);
      assert(i && toInt(i.ip) >= 0 && ipIn(i.ip, r.prefix), `${s.id} ${r.prefix} contains ${r.dev} ip`);
    });
  });
});
test('hand routing-table outputs are reproduced by the renderer (route lines, exact spacing)', () => {
  let compared = 0;
  scenarios.forEach((s) => {
    const h = hand(s, 'router.table.all');
    if (!h.length) return;
    const r = afterHeader(render('router.table.all', DEVICES[s.id]));
    afterHeader(h).forEach((l) => assert(r.includes(l), `${s.id}: hand line not rendered: ${l}`));
    compared += 1;
    const hdb = hand(s, 'router.table.database');
    if (hdb.length) { const rdb = render('router.table.database', DEVICES[s.id]); hdb.forEach((l) => assert(rdb.includes(l), `${s.id} database: ${l}`)); }
    const hs = hand(s, 'show.router.static');
    if (hs.length) hs.forEach((l, i) => assert.strictEqual(render('show.router.static', DEVICES[s.id])[i], l, `${s.id} show router static line ${i}`));
  });
  assert(compared >= 7, `only ${compared} tickets compared`);
  // tickets whose hand output is the full table render it identically
  ['rpf', 'implicit-deny', 'ipsec-phase2', 'wrong-nat'].forEach((id) => assert.deepStrictEqual(afterHeader(render('router.table.all', DEVICES[id])), afterHeader(hand(scenarios.find((s) => s.id === id), 'router.table.all')), id));
});

test('rendered route details equal the hand outputs line for line (exact, no trimming)', () => {
  let n = 0;
  scenarios.forEach((s) => Object.keys(s.outputs).filter((k) => k.startsWith('router.table.details.')).forEach((k) => {
    n += 1;
    assert.deepStrictEqual(render('router.table.details', DEVICES[s.id], { ip: k.slice('router.table.details.'.length) }), hand(s, k), `${s.id} ${k}`);
  }));
  assert(n >= 3, 'rpf (2) and implicit-deny (1) have hand details');
});

test('static and connected rows equal the hand full-table rows exactly', () => {
  scenarios.forEach((s) => {
    const h = afterHeader(hand(s, 'router.table.all'));
    if (!h.length || h.length !== DEVICES[s.id].routes.length) return; // partial hand tables cannot be compared row for row
    ['static:S', 'connected:C'].forEach((p) => {
      const [id, c] = p.split(':');
      const rows = h.filter((l) => l[0] === c);
      if (rows.length) assert.deepStrictEqual(afterHeader(render('router.table.' + id, DEVICES[s.id])), rows, `${s.id} ${id}`);
    });
  });
});

test('empty static/connected tables, show router static and proute list are not rendered (layout unsourced)', () => {
  const only = (type) => dev({ routes: [type === 'static' ? cn('10.0.0.0/24', 'port1') : st('0.0.0.0/0', '10.0.0.1', 'port1', 10, 0)] });
  assert.strictEqual(render('router.table.static', only('static')), null);
  assert.strictEqual(render('router.table.connected', only('connected')), null);
  assert.strictEqual(render('show.router.static', only('static')), null);
  assert.strictEqual(render('firewall.proute.list', dev()), null);
  assert(render('router.table.static', only('connected')), 'a device with static routes still renders');
  assert(render('router.table.connected', only('static')), 'a device with connected routes still renders');
});

test('show router static is not rendered when a static route has a non-default distance; /32 interfaces get no tab=255 entries', () => {
  assert.strictEqual(render('show.router.static', dev({ routes: [st('10.1.0.0/24', '10.0.0.1', 'port1', 10, 0), st('10.2.0.0/24', '10.0.0.1', 'port1', 20, 0)] })), null);
  const k = render('router.kernel', dev({ interfaces: [ifc('lo1', '1.1.1.1', '255.255.255.255'), ifc('port1', '10.0.0.1', '255.255.255.0')], routes: [cn('10.0.0.0/24', 'port1')] }));
  assert(!k.some((l) => l.includes('dev=3(lo1)') && l.startsWith('tab=255')), 'no /32 tab=255 lines');
  assert(k.some((l) => l.startsWith('tab=255') && l.includes('(port1)')));
});

test('route details: a covered IP returns the default route, an uncovered one is not simulated and leaks no other route', () => {
  scenarios.forEach((s) => {
    const d = DEVICES[s.id];
    const hasDefault = d.routes.some((r) => r.prefix === '0.0.0.0/0');
    const text = run(s, 'get router info routing-table details 8.8.8.8').join('\n');
    if (hasDefault) assert(/Routing entry for 0\.0\.0\.0\/0/.test(text), `${s.id}: ${text}`);
    else assert(/simulated/.test(text) && !/Routing entry/.test(text), `${s.id}: ${text}`);
  });
});

test('rpf and implicit-deny hand route-details still win over the renderer', () => {
  const rpf = scenarios.find((s) => s.id === 'rpf');
  assert.deepStrictEqual(run(rpf, 'get router info routing-table details 172.16.1.10'), hand(rpf, 'router.table.details.172.16.1.10'));
});

test('device optional fields: interface index positive integer, policyRoutes complete (tail validated in verify-devices)', () => {
  scenarios.forEach((s) => {
    const d = DEVICES[s.id];
    d.interfaces.forEach((i) => assert(i.index === undefined || (Number.isInteger(i.index) && i.index > 0), `${s.id} index`));
    (d.policyRoutes || []).forEach((p) => ['id', 'iif', 'oifIndex', 'oif', 'gwy', 'src', 'dst', 'hitCount', 'lastUsed'].forEach((k) => assert(k in p, `${s.id} policy route lacks ${k}`)));
  });
});

test('proute list is not rendered on any ticket (none has policy routes)', () => {
  scenarios.forEach((s) => assert(/simulated/.test(run(s, 'diagnose firewall proute list').join('\n')), s.id));
});

done();
