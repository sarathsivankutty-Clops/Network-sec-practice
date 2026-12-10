'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const DeviceRender = require('../js/device-render.js');
const CLIEngine = require('../js/cli-engine.js');
const CLITree = require('../js/cli-tree.js');
const DEVICES = require('../data/device-models.js');
const { test, done } = require('./harness.cjs');

const RDIR = path.join(__dirname, '..', 'js', 'device-renderers');
const loadSystem = () => { try { require(path.join(RDIR, 'system.js')); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } };
loadSystem();

const golden = (id) => {
  const [head, ...rest] = fs.readFileSync(path.join(__dirname, 'golden', `${id}.txt`), 'utf8').replace(/\r/g, '').split('\n');
  while (rest.length && rest[rest.length - 1] === '') rest.pop();
  return { head, body: rest };
};
const lines = (r) => (r ? r.lines.map((l) => l.text) : null);
const render = (id, device, args) => lines(DeviceRender.render(id, device, args || {}));

const ifc = (name, ip, mask, extra) => Object.assign({ name, ip, mask, status: 'up', speed: '1000', type: 'physical', alias: '', mac: '00:09:0f:00:00:01' }, extra);
const RES = {
  cpu: { user: 1, system: 0, nice: 0, idle: 99, iowait: 0, irq: 0, softirq: 0, steal: 0 },
  mem: { totalK: 2004540, usedK: 586528, freeK: 1418012 },
  network: [[1, 0], [0, 0], [0, 0]], sessions: [25, 25, 25], setupRate: [0, 0, 0],
  uptime: { days: 0, hours: 23, minutes: 41 }, vmCpus: 1, ramMb: 1992, buildDate: '230926',
  systemTime: 'Sun Jan 7 10:56:23 2024', lastReboot: 'warm reboot', haMode: 'standalone',
  conserve: { state: 'on', extremePct: 95, redPct: 88, greenPct: 82 }, processes: [], crashlog: [], global: {}
};
const dev = (over, res) => Object.assign({
  hostname: 'Fortinet', version: '7.2.6', build: '1575', platform: 'FortiGate-VM64-KVM', mode: 'NAT', serial: 'FGVM01xxxx10000000',
  interfaces: [ifc('port1', '192.168.182.108', '255.255.254.0', { allowaccess: ['ping', 'https', 'ssh', 'http', 'telnet'] })], routes: [], policies: [],
  resources: Object.assign({}, RES, res)
}, over);

const ACTIONS = ['get.system.status', 'get.system.perf', 'get.system.interface', 'get.system.interface.physical', 'show.system.interface', 'show.system.global',
  'hardware.memory', 'hardware.conserve', 'hardware.deviceinfo.nic', 'get.hardware.nic', 'sys.top', 'debug.crashlog.read'];

test('registered metadata (tier, version, checked80, sourceUrl) equals each golden header', () => {
  ACTIONS.forEach((id) => {
    const m = DeviceRender.meta(id);
    assert(m, `${id} not registered`);
    const h = golden(id).head.match(/^SOURCE: (https?:\/\/\S+) \| TIER: (docs|kb|adapted) \| VERSION: (.+) \| CHECKED80: (yes|no)$/);
    assert(h, `${id} golden header: ${golden(id).head}`);
    assert.deepStrictEqual([m.sourceUrl, m.tier, m.version, m.checked80], [h[1], h[2], h[3], h[4] === 'yes'], id);
    assert(m.note.length > 20, `${id} note must disclose its fidelity`);
  });
  assert.strictEqual(DeviceRender.meta('no.such.action'), null);
});

test('render() puts the note into the block note', () => {
  const r = DeviceRender.render('hardware.memory', dev(), {});
  assert(/Only MemTotal and MemFree follow the device/.test(r.note) && /kb source/.test(r.note));
});

test('renderer get.system.status reproduces its golden sample', () => {
  assert.deepStrictEqual(render('get.system.status', dev()), golden('get.system.status').body);
});

test('renderer get.system.status shows transparent mode as 0 NAT / 1 TP', () => {
  const out = render('get.system.status', dev({ mode: 'transparent' }));
  assert(out.includes('Operation Mode: transparent') && out.includes('Virtual domains status: 0 in NAT mode, 1 in TP mode'));
});

test('renderer get.system.perf reproduces its golden sample', () => {
  assert.deepStrictEqual(render('get.system.perf', dev()), golden('get.system.perf').body);
});

test('renderer get.system.perf with freeable memory uses the decimal layout of the 7.6 KB sample', () => {
  const out = render('get.system.perf', dev({}, { mem: { totalK: 3701384, usedK: 2951756, freeK: 548876, freeableK: 200752 } }));
  assert(out.includes('Memory: 3701384k total, 2951756k used (79.7%), 548876k free (14.8%), 200752k freeable (5.4%)'), out.join('|'));
});

test('renderer hardware.memory reproduces its golden sample', () => {
  const d = dev({}, { mem: { totalK: 3701664, usedK: 0, freeK: 2518100, freeableK: 341552 } });
  assert.deepStrictEqual(render('hardware.memory', d), golden('hardware.memory').body);
});

test('renderer hardware.conserve reproduces its golden sample', () => {
  // golden: total 997 MB, used 735 MB, freeable 173 MB: totalK/usedK/freeableK in KB that floor to those MB values
  const d = dev({}, { mem: { totalK: 997 * 1024, usedK: 735 * 1024, freeK: 89 * 1024, freeableK: 173 * 1024 } });
  assert.deepStrictEqual(render('hardware.conserve', d), golden('hardware.conserve').body);
});

test('renderer hardware.conserve prints off when the device is not in conserve mode', () => {
  const d = dev({}, { conserve: { state: 'off', extremePct: 95, redPct: 88, greenPct: 82 }, mem: { totalK: 997 * 1024, usedK: 400 * 1024, freeK: 500 * 1024, freeableK: 97 * 1024 } });
  assert(/^memory conserve mode: +off$/.test(render('hardware.conserve', d)[0]));
});

test('renderer debug.crashlog.read reproduces its golden sample and is empty on a clean device', () => {
  const g = golden('debug.crashlog.read').body;
  const d = dev({}, { crashlog: g.map((l) => l.replace(/^\d+: /, '')) });
  assert.deepStrictEqual(render('debug.crashlog.read', d), g);
  assert.deepStrictEqual(render('debug.crashlog.read', dev()), []);
});

test('renderer sys.top reproduces its golden sample', () => {
  const procs = golden('sys.top').body.slice(2).map((l) => { const p = l.split(' '); const flag = p[2] === 'S' && p[3] === '<'; const o = flag ? 1 : 0; return { name: p[0], pid: Number(p[1]), state: flag ? 'S <' : p[2], cpu: Number(p[3 + o]), mem: Number(p[4 + o]) }; });
  const d = dev({}, { cpu: { user: 0, system: 0, nice: 0, idle: 100, iowait: 0, irq: 0, softirq: 0, steal: 0 }, mem: { totalK: 3040 * 1024, usedK: 0, freeK: 2437 * 1024 }, uptime: { days: 86, hours: 0, minutes: 10 }, processes: procs });
  const ws = (a) => a.map((l) => l.replace(/\s+/g, ' ')); // the docs page collapses column padding
  assert.deepStrictEqual(ws(render('sys.top', d)), ws(golden('sys.top').body));
});

test('renderer get.system.interface reproduces its golden sample (tunnel block) and adds mode for physical ports', () => {
  const tun = { name: 'toFG1', ip: '0.0.0.0', mask: '0.0.0.0', status: 'up', speed: '0', type: 'tunnel', alias: '', mac: '00:00:00:00:00:00' };
  assert.deepStrictEqual(render('get.system.interface', dev({ interfaces: [tun] })), golden('get.system.interface').body);
  const out = render('get.system.interface', dev());
  assert.strictEqual(out[0], '== [ port1 ]');
  assert(out[1].startsWith('name: port1 mode: static ip: 192.168.182.108 255.255.254.0   status: up    netbios-forward: disable    type: physical'), out[1]);
});

test('renderer get.system.interface.physical reproduces its golden sample, filters by name, adds FEC lines from 7.x', () => {
  const d = dev({ version: '6.0.2', interfaces: [ifc('port1', '192.168.200.132', '255.255.255.0', { mode: 'dhcp' }), ifc('port2', '10.0.0.1', '255.255.255.0'),
    { name: 'tun1', ip: '0.0.0.0', mask: '255.255.255.255', status: 'up', speed: '0', type: 'tunnel', alias: '', mac: '00:00:00:00:00:00' }] });
  assert.deepStrictEqual(render('get.system.interface.physical', d, { name: 'port1' }), golden('get.system.interface.physical').body);
  assert.strictEqual(render('get.system.interface.physical', d, {}).filter((l) => l.includes('==[')).length, 2);
  assert.strictEqual(render('get.system.interface.physical', d, { name: 'port9' }), null);
  assert.strictEqual(render('get.system.interface.physical', d, { name: 'tun1' }), null);
  assert(render('get.system.interface.physical', dev({ version: '7.2.6' }), { name: 'port1' }).includes('        FEC_cap: none'));
});

test('renderer show.system.interface reproduces its golden sample and answers per interface', () => {
  const d = dev();
  assert.deepStrictEqual(render('show.system.interface', d, { name: 'port1' }), golden('show.system.interface').body);
  assert.deepStrictEqual(render('show.system.interface', d, {}), golden('show.system.interface').body);
  assert.strictEqual(render('show.system.interface', d, { name: 'port9' }), null);
});

test('renderer show.system.global reproduces its golden sample', () => {
  const g = { 'admin-ssh-grace-time': '3600', admintimeout: '60', alias: 'FortiGate-VM64', timezone: '04' };
  assert.deepStrictEqual(render('show.system.global', dev({ hostname: 'FortiGate-VM64' }, { global: g })), golden('show.system.global').body);
  assert.deepStrictEqual(render('show.system.global', dev({ hostname: 'FGT-A' })), ['config system global', '    set hostname "FGT-A"', 'end']);
});

['hardware.deviceinfo.nic', 'get.hardware.nic'].forEach((id) => test(`renderer ${id} reproduces its golden sample (KVM virtio layout)`, () => {
  const d = dev({ interfaces: [ifc('port1', '10.0.0.1', '255.255.255.0', { mac: '50:00:00:14:00:00', speed: '10000',
    counters: { rxPkts: 1144, rxBytes: 121566, txPkts: 458, txBytes: 45014 } })] });
  assert.deepStrictEqual(render(id, d, { name: 'port1' }), golden(id).body);
  assert.strictEqual(render(id, d, { name: 'port9' }), null);
  assert.strictEqual(render(id, d, {}), null);
  assert.strictEqual(render(id, Object.assign({}, d, { platform: 'FortiGate-VM64-HV' }), { name: 'port1' }), null, 'no sourced layout for Hyper-V');
  assert.strictEqual(render(id, Object.assign({}, d, { platform: 'FortiGate-101F' }), { name: 'port1' }), null);
}));

test('nic renderer prints a down link as down', () => {
  const d = dev({ interfaces: [ifc('port1', '10.0.0.1', '255.255.255.0', { status: 'down' })] });
  const out = render('get.hardware.nic', d, { name: 'port1' });
  assert(out.includes('State: down') && out.includes('Link: down'));
});

test('parser resolves the new nodes, abbreviations and grep', () => {
  const act = (c) => CLITree.parseCommand(c);
  assert.strictEqual(act('diagnose hardware sysinfo memory').action, 'hardware.memory');
  assert.strictEqual(act('diag hard sysinfo mem').action, 'hardware.memory');
  assert.strictEqual(act('diagnose hardware deviceinfo nic port1').action, 'hardware.deviceinfo.nic');
  assert.deepStrictEqual(act('diagnose hardware deviceinfo nic port1').args, { name: 'port1' });
  assert.strictEqual(act('get hardware nic port1').action, 'get.hardware.nic');
  assert.strictEqual(act('get hard nic port1').action, 'get.hardware.nic');
  assert.strictEqual(act('get hardware nic port1 | grep Current_HWaddr').pipe.term, 'Current_HWaddr');
  assert.strictEqual(act('get sys stat').action, 'get.system.status');
  assert.strictEqual(act('get system interface').action, 'get.system.interface');
  assert.strictEqual(act('get sys interface physical').action, 'get.system.interface.physical');
  assert.deepStrictEqual(act('get sys int phys port1').args, { name: 'port1' });
  assert.strictEqual(act('get system status | grep Version').pipe.term, 'Version');
});

// Device models: the new resources section on all 12 tickets.
const scenarios = fs.readdirSync(path.join(__dirname, '..', 'scenarios')).filter((f) => f.endsWith('.js') && f !== 'helpers.js').map((f) => require(path.join(__dirname, '..', 'scenarios', f)));
const hand = (s, k) => ((s.outputs[k] || {}).lines || []).map((l) => (typeof l === 'string' ? l : l.text));
const run = (s, cmd) => CLIEngine.createSession(s, 'guided').runCommand(cmd).blocks.map((b) => b.lines.map((l) => l.text));
const flat = (r) => r.reduce((a, b) => a.concat(b), []);

test('every ticket renders every system command from its device model', () => {
  const cmds = ['get system status', 'get system performance status', 'get system interface', 'get system interface physical', 'show system interface', 'show system global',
    'diagnose hardware sysinfo memory', 'diagnose hardware sysinfo conserve', 'diagnose sys top', 'diagnose debug crashlog read'];
  scenarios.forEach((s) => cmds.forEach((c) => {
    const text = flat(run(s, c)).join('\n');
    assert(!/not simulated|no output simulated/.test(text), `${s.id}: ${c}: ${text.slice(0, 80)}`);
  }));
  scenarios.forEach((s) => s.device.interfaces.filter((i) => i.type === 'physical').slice(0, 1).forEach((i) => {
    ['get hardware nic', 'diagnose hardware deviceinfo nic', 'show system interface'].forEach((c) => {
      const text = flat(run(s, `${c} ${i.name}`)).join('\n');
      const sourced = c === 'show system interface' || /KVM/.test(s.device.platform); // the NIC layout is only sourced for KVM
      assert.strictEqual(/not simulated|no output simulated/.test(text), !sourced, `${s.id}: ${c} ${i.name}`);
    });
  }));
});

test('unknown interface returns the not-simulated text, never another interface', () => {
  scenarios.forEach((s) => ['get hardware nic', 'diagnose hardware deviceinfo nic', 'show system interface'].forEach((c) => {
    const text = flat(run(s, `${c} port99`)).join('\n');
    assert(/not simulated|no output simulated/.test(text) && !/port1\b|"/.test(text.replace(/port99/g, '')), `${s.id}: ${c} port99 -> ${text.slice(0, 80)}`);
  }));
});

test('hand outputs still win over renderers', () => {
  const c = scenarios.find((s) => s.id === 'conserve-mode');
  assert(flat(run(c, 'diagnose sys top')).join('\n').includes('wad        1822'));
  assert(flat(run(c, 'show system global')).join('\n').includes('av-failopen off'));
});

test('every device has a complete resources block', () => {
  scenarios.forEach((s) => {
    const r = DEVICES[s.id].resources;
    assert(r, `${s.id}.resources`);
    ['cpu', 'mem', 'network', 'sessions', 'setupRate', 'uptime', 'conserve', 'processes', 'crashlog', 'global'].forEach((k) => assert(k in r, `${s.id}.resources.${k}`));
    const m = r.mem;
    assert.strictEqual(m.usedK + m.freeK + (m.freeableK || 0), m.totalK, `${s.id} memory adds up`);
    assert.strictEqual(Object.values(r.cpu).reduce((a, b) => a + b, 0) - r.cpu.steal, 100, `${s.id} cpu adds to 100`);
  });
});

test('conserve-mode device resources equal the ticket hand outputs (exact text, no whitespace normalisation)', () => {
  const s = scenarios.find((x) => x.id === 'conserve-mode');
  const d = DEVICES[s.id];
  const rend = (id) => lines(DeviceRender.render(id, d, {}));
  const perf = hand(s, 'get.system.perf');
  const rp = rend('get.system.perf');
  assert(rp[0].startsWith(perf[0].replace(/ 0% nice.*/, '')), `cpu: ${rp[0]}`);
  assert(rp.find((l) => l.startsWith('Memory:')).startsWith(perf.find((l) => l.startsWith('Memory:'))), 'memory');
  assert(rp.find((l) => l.startsWith('Average sessions:')).startsWith('Average sessions: 1840 sessions in 1 minute'));
  assert.deepStrictEqual(rend('hardware.conserve'), hand(s, 'hardware.conserve'));
  assert.deepStrictEqual(rend('debug.crashlog.read'), hand(s, 'debug.crashlog.read'));
  assert.deepStrictEqual(rend('show.system.global'), hand(s, 'show.system.global'));
  const top = rend('sys.top');
  const handTop = hand(s, 'sys.top');
  assert.strictEqual(top[0], handTop[0]);
  handTop.slice(1).forEach((l) => assert(top.includes(l), `top row not reproduced exactly: ${JSON.stringify(l)}`));
});

test('system renderers agree with the hand outputs of other tickets', () => {
  scenarios.forEach((s) => {
    const d = DEVICES[s.id];
    const st = hand(s, 'get.system.status');
    if (st.length) {
      const out = lines(DeviceRender.render('get.system.status', d, {}));
      st.forEach((l) => assert(out.some((o) => o.startsWith(l.replace(/,build\d+.*$/, '').replace(/\s*\(GA.*$/, ''))), `${s.id} status line "${l}" vs rendered`));
    }
    const ha = hand(s, 'get.system.ha');
    if (ha.length) assert(lines(DeviceRender.render('get.system.status', d, {})).includes(`Current HA mode: ${d.resources.haMode}`));
  });
});

test('hostname in get system status and show system global matches the prompt', () => {
  scenarios.forEach((s) => {
    assert(render('get.system.status', DEVICES[s.id]).includes(`Hostname: ${s.prompt.replace(/\s*#\s*$/, '')}`));
    assert(render('show.system.global', DEVICES[s.id]).includes(`    set hostname "${s.prompt.replace(/\s*#\s*$/, '')}"`));
  });
});

test('interface list agrees across get/show system interface and nic commands', () => {
  scenarios.forEach((s) => {
    const d = DEVICES[s.id];
    const phys = d.interfaces.filter((i) => i.type === 'physical');
    const g = render('get.system.interface', d, {}).filter((l) => l.startsWith('== [ '));
    assert.deepStrictEqual(g, d.interfaces.map((i) => `== [ ${i.name} ]`));
    const gp = render('get.system.interface.physical', d, {}).filter((l) => l.includes('==['));
    assert.deepStrictEqual(gp.map((l) => l.trim()), phys.map((i) => `==[${i.name}]`));
    const sh = render('show.system.interface', d, {}).filter((l) => l.startsWith('    edit '));
    assert.deepStrictEqual(sh, d.interfaces.map((i) => `    edit "${i.name}"`));
    if (/KVM/.test(d.platform)) phys.forEach((i) => assert(render('get.hardware.nic', d, { name: i.name }).includes(`Hwaddr: ${i.mac}`)));
  });
});

test('system outputs carry no rootCause or decode text and no semantic keys, for every ticket and command', () => {
  scenarios.forEach((s) => {
    const texts = [s.rootCause.fix, s.rootCause.summary];
    Object.values(s.decodes).forEach((dc) => texts.push(dc.preCommit, dc.postCommit, dc.wrongSelectionHint, dc.normalLooksLike));
    const needles = texts.filter((t) => t && t.length > 8);
    assert(needles.length > 0, `${s.id} has no texts to check`);
    ACTIONS.forEach((id) => {
      const first = (DEVICES[s.id].interfaces.find((i) => i.type === 'physical') || {}).name;
      const r = DeviceRender.render(id, DEVICES[s.id], { name: first });
      if (!r) return;
      assert(r.lines.every((l) => l.semanticKey === null), `${s.id} ${id} semanticKey`);
      const blob = `${r.lines.map((l) => l.text).join('\n')}\n${r.note}`;
      needles.forEach((n) => assert(!blob.includes(n), `${s.id} ${id} contains "${n.slice(0, 40)}"`));
    });
  });
});

done();
