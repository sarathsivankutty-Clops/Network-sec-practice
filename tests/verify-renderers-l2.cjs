'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const DeviceRender = require('../js/device-render.js');
const CLIEngine = require('../js/cli-engine.js');
const CLITree = require('../js/cli-tree.js');
const DEVICES = require('../data/device-models.js');
const { test, done } = require('./harness.cjs');

require('../js/device-renderers/l2.js');

const golden = (id) => {
  const [head, ...rest] = fs.readFileSync(path.join(__dirname, 'golden', `${id}.txt`), 'utf8').replace(/\r/g, '').split('\n');
  while (rest.length && rest[rest.length - 1] === '') rest.pop();
  return { head, body: rest };
};
const lines = (r) => (r ? r.lines.map((l) => l.text) : null);
const render = (id, device, args) => lines(DeviceRender.render(id, device, args || {}));

const ifc = (name, ip, mask, index, extra) => Object.assign({ name, ip, mask, status: 'up', speed: '1000', type: 'physical', alias: '', mac: '00:09:0f:00:00:01', index }, extra);
const dev = (over) => Object.assign({ hostname: 'FGT', version: '8.0.3', build: '1', platform: 'FortiGate-VM64-KVM', mode: 'NAT', serial: 'x', policies: [], interfaces: [], routes: [] }, over);
const nb = (ifname, ip, mac, state, use, confirm, update, ref, age) => ({ ifname, ip, mac, state, use, confirm, update, ref, age });

// Fixture whose values equal the docs 8.0.3 ARP sample. Only the entries with `age` appear in `get system arp`.
const ARP = () => dev({
  interfaces: [ifc('internal7', '10.10.1.1', '255.255.255.0', 14), ifc('wan1', '192.168.0.2', '255.255.255.0', 5), ifc('internal', '192.168.1.1', '255.255.255.0', 22)],
  arp: [
    nb('internal7', '10.10.1.3', '50:b7:c3:75:ea:dd', 4, 2494, 1995, 374, 3, 1),
    nb('wan1', '192.168.0.190', '28:f1:0e:03:2a:97', 2, 88, 86, 977639, 2, 0),
    nb('internal', '192.168.1.111', '00:0c:29:c6:79:3d', 4, 3724, 9724, 3724, 0),
    nb('wan1', '224.0.1.140', '01:00:5e:00:01:8c', 64, 924202, 930202, 924202, 1),
    nb('wan1', '192.168.0.97', 'f4:f2:6d:37:b0:99', 2, 78, 486, 614, 26, 0),
    nb('internal7', '10.10.1.11', null, 32, 172, 1037790, 78, 2)
  ]
});

const ACTIONS = ['get.system.arp', 'ip.arp.list', 'ip.address.list', 'netlink.interface.list'];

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

test('renderer get.system.arp reproduces its golden sample exactly (entries without an age are not listed)', () => {
  assert.deepStrictEqual(render('get.system.arp', ARP()), golden('get.system.arp').body);
});

test('renderer ip.arp.list reproduces its golden sample exactly, including the entry without a MAC', () => {
  assert.deepStrictEqual(render('ip.arp.list', ARP()), golden('ip.arp.list').body);
});

test('arp commands are not rendered for a device without ARP entries', () => {
  assert.strictEqual(render('ip.arp.list', dev()), null);
  assert.strictEqual(render('get.system.arp', dev()), null);
  assert.strictEqual(render('get.system.arp', dev({ arp: [nb('wan1', '1.1.1.1', 'aa:aa:aa:aa:aa:aa', 2, 1, 1, 1, 1)] })), null, 'no entry with an age: empty-table layout unsourced');
});

test('renderer ip.address.list reproduces its golden sample exactly, ordered by index; unaddressed interfaces are skipped', () => {
  const d = dev({
    interfaces: [ifc('wwan', '10.34.139.21', '255.255.255.255', 23), ifc('lan', '192.168.1.99', '255.255.255.0', 18), ifc('wan', '192.168.2.111', '255.255.255.0', 5),
      ifc('vsys_fgfm', '127.0.0.1', '255.0.0.0', 21), ifc('root', '127.0.0.1', '255.0.0.0', 13), ifc('fortilink', '169.254.1.1', '255.255.255.0', 17),
      ifc('vsys_ha', '127.0.0.1', '255.0.0.0', 19), ifc('portx', '0.0.0.0', '0.0.0.0', 30)]
  });
  assert.deepStrictEqual(render('ip.address.list', d), golden('ip.address.list').body);
  assert.strictEqual(render('ip.address.list', dev()), null);
});

test('renderer netlink.interface.list reproduces its golden sample exactly for a named interface; unknown, bare and non-Ethernet are null', () => {
  const d = dev({ interfaces: [ifc('port1', '10.0.0.1', '255.255.255.0', 3, { mac: '00:0c:29:fc:18:54' }), ifc('to_x', '0.0.0.0', '255.255.255.255', 9, { type: 'tunnel' }), ifc('port2', '10.0.1.1', '255.255.255.0', 4, { status: 'down' })] });
  assert.deepStrictEqual(render('netlink.interface.list', d, { name: 'port1' }), golden('netlink.interface.list').body);
  assert.strictEqual(render('netlink.interface.list', d, { name: 'port9' }), null);
  assert.strictEqual(render('netlink.interface.list', d, {}), null, 'bare form (all interfaces) has no cited sample');
  assert.strictEqual(render('netlink.interface.list', d, { name: 'to_x' }), null, 'tunnel layout unsourced');
  assert.strictEqual(render('netlink.interface.list', d, { name: 'port2' }), null, 'down-interface flags unsourced');
});

test('parser resolves the L2 commands and abbreviations', () => {
  const act = (c) => CLITree.parseCommand(c);
  assert.strictEqual(act('get system arp').action, 'get.system.arp');
  assert.strictEqual(act('get sys arp').action, 'get.system.arp');
  assert.strictEqual(act('diagnose ip arp list').action, 'ip.arp.list');
  assert.strictEqual(act('diag ip arp list | grep wan1').pipe.term, 'wan1');
  assert.strictEqual(act('diag ip address list').action, 'ip.address.list');
  const n = act('diagnose netlink interface list port1');
  assert.strictEqual(n.action, 'netlink.interface.list');
  assert.strictEqual(n.args.name, 'port1');
});

const scenarios = fs.readdirSync(path.join(__dirname, '..', 'scenarios')).filter((f) => f.endsWith('.js') && f !== 'helpers.js').map((f) => require(path.join(__dirname, '..', 'scenarios', f)));
const run = (s, cmd) => CLIEngine.createSession(s, 'guided').runCommand(cmd).blocks.map((b) => b.lines.map((l) => l.text)).reduce((a, b) => a.concat(b), []);

test('every ticket renders arp, address list and per-interface netlink from its device model, and the commands agree', () => {
  assert(scenarios.length === 12, 'twelve tickets');
  scenarios.forEach((s) => {
    const d = DEVICES[s.id];
    if (!d.arp) { assert.strictEqual(render('ip.arp.list', d), null, `${s.id} has no neighbor to state`); assert.strictEqual(s.id, 'ldap-group'); return; } // only ldap-group has no static gateway
    const arp = render('ip.arp.list', d);
    const addr0 = render('ip.address.list', d);
    assert(arp && arp.length === d.arp.length, `${s.id} arp list`);
    const sys = render('get.system.arp', d);
    assert.strictEqual(sys.length, 1 + d.arp.length, `${s.id} get system arp rows (every ticket entry has an age)`);
    d.arp.forEach((e) => {
      const i = d.interfaces.find((x) => x.name === e.ifname);
      assert(i, `${s.id} arp interface ${e.ifname} exists`);
      assert(arp.some((l) => l.includes(`ifname=${e.ifname} ${e.ip} ${e.mac} `)), `${s.id} ${e.ip} in arp list`);
      assert(sys.some((l) => l.startsWith(e.ip) && l.endsWith(`${e.mac} ${e.ifname}`)), `${s.id} ${e.ip} in get system arp`);
      assert(arp.some((l) => l.startsWith(`index=${addr0.find((a) => a.endsWith(`devname=${e.ifname}`)).match(/index=([0-9]+)/)[1]} ifname=${e.ifname} `)), `${s.id} arp index equals address-list index`);
    });
    const addr = render('ip.address.list', d);
    d.interfaces.filter((i) => i.ip !== '0.0.0.0').forEach((i) => assert(addr.includes(`IP=${i.ip}->${i.ip}/${i.mask} index=${addr.find((l) => l.endsWith(`devname=${i.name}`)).match(/index=(\d+)/)[1]} devname=${i.name}`), `${s.id} ${i.name} address`));
    d.interfaces.filter((i) => i.type === 'physical' && i.status === 'up').forEach((i) => {
      const n = render('netlink.interface.list', d, { name: i.name });
      assert.strictEqual(n[0].split(' ')[0], `if=${i.name}`, `${s.id} netlink name`);
      assert(n[2].includes(`hw_addr=${i.mac} `), `${s.id} netlink mac`);
      const al = addr.find((l) => l.endsWith(`devname=${i.name}`));
      if (al) assert.strictEqual(n[0].match(/index=(\d+)/)[1], al.match(/index=(\d+)/)[1], `${s.id} netlink index equals address-list index`);
    });
  });
});

test('engine prints rendered L2 output on a ticket and the not-simulated text for an unknown interface', () => {
  const s = scenarios[0];
  const d = DEVICES[s.id];
  assert(run(s, 'diagnose ip arp list').join('\n').includes(d.arp[0].ip));
  assert(run(s, `diagnose netlink interface list ${d.interfaces[0].name}`).join('\n').includes(d.interfaces[0].mac));
  const bad = run(s, 'diagnose netlink interface list nosuchif').join('\n');
  assert(/simulated/.test(bad) && !/hw_addr/.test(bad), bad);
});

done();
