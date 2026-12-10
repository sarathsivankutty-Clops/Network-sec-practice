'use strict';

const assert = require('assert');
const ConfigEngine = require('../js/config-engine.js');
const LabEngine = require('../js/lab-engine.js');
const schema = require('../data/config-schema.js');
const { createStorage } = require('../js/storage.js');
const LABS = [
  'snat-ip-pool',
  'static-redundancy',
  'vip-port-forward',
  'sdwan',
  'ha-active-passive',
  'ipsec-site-to-site',
  'initial-setup',
  'remote-auth',
  'web-filter',
  'antivirus',
  'ips-app-control',
  'ssl-inspection',
  'fortianalyzer-logging',
  'ipsec-redundant',
  'conserve-mode'
].map((n) => require(`../labs/${n}.js`));

const { test, done } = require('./harness.cjs');

const BASE = `config system interface
edit port1
set ip 10.0.0.1/24
next
edit wan1
set ip 203.0.113.10 255.255.255.0
next
end`;

function shell() {
  const c = ConfigEngine.createConfig(schema, BASE);
  const run = (script) => script.split('\n').map((l) => c.run(l)).pop();
  return { c, run };
}

test('prompt follows context and changes commit only on next/end', () => {
  const { c, run } = shell();
  run('config router static');
  assert.strictEqual(c.prompt('FGT'), 'FGT (static) # ');
  run('edit 1\nset device wan1\nset gateway 203.0.113.1');
  assert.strictEqual(c.prompt('FGT'), 'FGT (1) # ');
  assert.deepStrictEqual(c.entries('router static'), []);
  run('next');
  assert.strictEqual(c.entries('router static')[0].gateway, '203.0.113.1');
  assert.strictEqual(c.entries('router static')[0].distance, 10);
  run('end');
  assert.strictEqual(c.prompt('FGT'), 'FGT # ');
});

test('abort discards, edit 0 takes next id, unset restores default, delete removes', () => {
  const { c, run } = shell();
  run('config router static\nedit 0\nset device wan1\nabort');
  assert.strictEqual(c.entries('router static').length, 0);
  run('config router static\nedit 0\nset device wan1\nset distance 20\nnext\nedit 0\nset device port1\nnext');
  assert.deepStrictEqual(c.entries('router static').map((e) => e.id), ['1', '2']);
  run('edit 1\nunset distance\nnext\ndelete 2\nend');
  assert.deepStrictEqual(c.entries('router static').map((e) => [e.id, e.distance]), [['1', 10]]);
});

test('abbreviations and quotes work', () => {
  const { c, run } = shell();
  run('conf fire addr\ned "Billing LAN"\nse subn 10.10.1.0/24\nne\nend');
  assert.strictEqual(c.entries('firewall address')[0].id, 'Billing LAN');
  assert.strictEqual(c.entries('firewall address')[0].subnet, '10.10.1.0 255.255.255.0');
});

test('errors use documented return codes and never change state', () => {
  const { c, run } = shell();
  assert(run('config router ospf').lines.join('\n').includes('Return code -61'));
  run('config router static\nedit 1');
  assert(run('set gateway 300.1.1.1').lines.join('\n').includes('Return code -8'));
  assert(run('set device nope').lines.join('\n').includes('Return code -651'));
  assert(run('set distance 999').lines.join('\n').includes('Return code -651'));
  assert(run('set bogus 1').lines.join('\n').includes('Return code -61'));
  const missing = run('next');
  assert.strictEqual(missing.ok, false);
  assert(missing.lines.join('\n').includes('Return code -56'));
  assert.strictEqual(c.entries('router static').length, 0);
});

test('show prints re-runnable config; move reorders policies', () => {
  const { c, run } = shell();
  const policy = (id) => `edit ${id}\nset srcintf port1\nset dstintf wan1\nset srcaddr all\nset dstaddr all\nset service ALL\nnext`;
  run(`config firewall policy\n${policy(1)}\n${policy(2)}\nmove 2 before 1\nend`);
  assert.deepStrictEqual(c.entries('firewall policy').map((e) => e.id), ['2', '1']);
  const shown = run('show firewall policy').lines.join('\n');
  const copy = ConfigEngine.createConfig(schema, `${BASE}\n${shown}`);
  assert.deepStrictEqual(copy.entries('firewall policy'), c.entries('firewall policy'));
});

test('lab bare show names the missing argument', () => {
  const { run } = shell();
  const out = run('show').lines.join(String.fromCharCode(10));
  assert(/needs a table path/.test(out) && !/before 'config'/.test(out), out);
});

test('help and tab completion', () => {
  const { c } = shell();
  assert(c.help('config fire ').some((o) => o.token === 'policy'));
  assert.strictEqual(c.complete('conf').completed, 'config ');
});

LABS.forEach((lab) => {
  test(`lab ${lab.id}: initial config fails, solution passes with no CLI errors`, () => {
    const s = LabEngine.createSession(lab);
    assert.strictEqual(s.check().passed, false);
    assert.strictEqual(s.solution(), null, 'solution hidden before pass or reveal');
    s.reveal();
    const script = s.solution();
    script.split('\n').forEach((line) => {
      s.run(line).blocks.forEach((b) => assert.notStrictEqual(b.kind, 'error', `${line}: ${b.lines.map((l) => l.text)}`));
    });
    const result = s.check();
    assert.deepStrictEqual(result.results.filter((r) => !r.passed).map((r) => r.id), []);
  });
});

test('SNAT lab flow output follows the configured state', () => {
  const lab = LABS[0];
  const s = LabEngine.createSession(lab);
  const flow = () => s.traffic(lab.traffic[0].id).blocks[0].lines.map((l) => l.text).join('\n');
  assert(flow().includes('policy 0'));
  'config firewall policy\nedit 1\nset srcintf port1\nset dstintf wan1\nset srcaddr all\nset dstaddr all\nset service ALL\nset action accept\nset nat enable\nnext\nend'.split('\n').forEach((l) => s.run(l));
  assert(flow().includes('find SNAT: IP-203.0.113.10'));
  assert(flow().includes('Allowed by Policy-1: SNAT'));
});

test('routing lab: backup stays out of the table until the primary link fails', () => {
  const lab = LABS[1];
  const s = LabEngine.createSession(lab);
  s.reveal();
  s.solution().split('\n').forEach((l) => s.run(l));
  const table = () => s.run('get router info routing-table all').blocks[0].lines.map((l) => l.text).join('\n');
  assert(!/0\.0\.0\.0\/0 .*wan2/.test(table()));
  assert(/0\.0\.0\.0\/0 .*wan2/.test(s.run('get rout info routing-table database').blocks[0].lines.map((l) => l.text).join('\n')));
  s.setLink('wan1', false);
  assert(/0\.0\.0\.0\/0 .*wan2/.test(table()));
});

test('nested tables and single objects commit with the outermost block, and show re-runs', () => {
  const { c, run } = shell();
  run('config system dhcp server\nedit 1\nset interface port1\nconfig ip-range\nedit 1\nset start-ip 10.0.0.10\nset end-ip 10.0.0.20\nnext\nend');
  assert.strictEqual(c.prompt('FGT'), 'FGT (1) # ');
  assert.strictEqual(c.entries('system dhcp server').length, 0, 'nothing saved before the outer next');
  run('next\nend\nconfig system ha\nset mode a-p');
  assert.strictEqual(c.object('system ha').mode, 'standalone', 'single object saves on end');
  run('end');
  assert.strictEqual(c.object('system ha').mode, 'a-p');
  const shown = `${run('show system dhcp server').lines.join('\n')}\n${run('show system ha').lines.join('\n')}`;
  const copy = ConfigEngine.createConfig(schema, `${BASE}\n${shown}`);
  assert.deepStrictEqual(copy.entries('system dhcp server'), c.entries('system dhcp server'));
  assert.deepStrictEqual(copy.object('system ha'), c.object('system ha'));
});

test('abort inside a nested table discards the whole edit; required nested values are enforced', () => {
  const { c, run } = shell();
  run('config system dhcp server\nedit 1\nset interface port1\nconfig ip-range\nedit 1');
  assert(run('next').lines.join().includes('-56'));
  run('abort');
  assert.strictEqual(c.entries('system dhcp server').length, 0);
  assert(c.atRoot());
});

test('labs have unique ids and codes, sourced verify commands and a known domain', () => {
  assert.strictEqual(new Set(LABS.map((l) => l.id)).size, LABS.length);
  assert.strictEqual(new Set(LABS.map((l) => l.code)).size, LABS.length);
  LABS.forEach((lab) => {
    const s = LabEngine.createSession(lab);
    (lab.verify || []).forEach((cmd) => s.run(cmd).blocks.forEach((b) => assert.notStrictEqual(b.kind, 'error', `${lab.id}: ${cmd}`)));
    lab.traffic.forEach((t) => assert(s.traffic(t.id).blocks[0].lines.length));
  });
});

test('storage keeps lab results and loads old saved data', () => {
  const map = new Map([['fgt_lab_state_v1', JSON.stringify({ version: 1, runs: [] })]]);
  const store = { getItem: (k) => map.get(k) || null, setItem: (k, v) => map.set(k, v), removeItem: (k) => map.delete(k) };
  const st = createStorage(store);
  assert.strictEqual(st.getLabResult('x'), null);
  st.recordLab('x', true);
  st.recordLab('x', false);
  assert.deepStrictEqual([createStorage(store).getLabResult('x').passed, createStorage(store).getLabResult('x').checks], [true, 2]);
});

const lab = (id) => LABS.find((l) => l.id === id);
const solved = (id, edit) => {
  const s = LabEngine.createSession(lab(id));
  s.reveal();
  const script = edit ? edit(s.solution()) : s.solution();
  script.split('\n').forEach((l) => s.run(l));
  return s;
};
const runAll = (s, script) => script.split('\n').map((l) => s.run(l)).pop();
const out = (s, cmd) => s.run(cmd).blocks[0].lines.map((l) => l.text).join('\n');

test('incomplete or over-permissive solutions do not pass', () => {
  [
    ['initial-setup', (t) => t.replace('set ip 192.168.10.1/24\n', '')],
    ['initial-setup', (t) => t.replace('set gateway 203.0.113.1\n', '')],
    ['ipsec-site-to-site', (t) => t.replace('set peertype any\n', '')],
    ['snat-ip-pool', (t) => t.replace('set service "HTTPS"', 'set service HTTPS SSH')]
  ].forEach(([id, edit]) => assert.strictEqual(solved(id, edit).check().passed, false, `${id} ${edit}`));
});

test('conserve mode lasts until memory is below green', () => {
  const s = LabEngine.createSession(lab('conserve-mode'));
  runAll(s, 'config system global\nset memory-use-threshold-red 88\nend');
  assert(out(s, 'diagnose hardware sysinfo conserve').includes('conserve mode: on'));
  runAll(s, 'config system global\nset memory-use-threshold-green 82\nend');
  assert(out(s, 'diagnose hardware sysinfo conserve').includes('conserve mode: off'));
});

test('without override the running HA peer stays primary', () => {
  const s = solved('ha-active-passive', (t) => t.replace('set override enable\n', ''));
  assert(out(s, 'get system ha status').includes('Primary     : peer unit'));
});

test('a VIP no policy references does not translate', () => {
  const s = solved('vip-port-forward');
  const flow = () => s.traffic(lab('vip-port-forward').traffic[0].id).blocks[0].lines.map((l) => l.text).join('\n');
  assert(flow().includes('DNAT'));
  const ids = s.run('show firewall policy').blocks[0].lines.map((l) => l.text.trim()).filter((t) => /^edit \d+$/.test(t)).map((t) => t.split(' ')[1]);
  runAll(s, `config firewall policy\n${ids.map((i) => `delete ${i}`).join('\n')}\nend`);
  assert(!flow().includes('DNAT'));
});

test('physical interfaces cannot be deleted and checking still works', () => {
  const s = LabEngine.createSession(lab('initial-setup'));
  assert.strictEqual(runAll(s, 'config system interface\ndelete port1').blocks[0].kind, 'error');
  s.run('end');
  assert.strictEqual(s.check().passed, false);
});

test('tab completion keeps quoted names intact', () => {
  const { c, run } = shell();
  run('config firewall address\nedit "Billing LAN"\nset subnet 10.1.0.0/24\nnext\nedit alpha\nset subnet 10.2.0.0/24\nnext\nend\nconfig firewall policy\nedit 1');
  assert.strictEqual(c.complete('set srcaddr "Billing LAN" alp').completed, 'set srcaddr "Billing LAN" alpha ');
  assert.strictEqual(c.complete('set srcaddr "Bil').completed, 'set srcaddr "Billing LAN" ');
  assert.strictEqual(c.complete('set srcaddr Bil').completed, 'set srcaddr "Billing LAN" ');
});

test('SD-WAN health check accepts the status spelling and a name', () => {
  const s = solved('sdwan');
  const plain = out(s, 'diagnose sys sdwan health-check');
  assert.strictEqual(out(s, 'diagnose sys sdwan health-check status'), plain);
  assert(out(s, 'diagnose sys sdwan health-check status nope').includes('no health check named nope'));
});

test('every lab has a diagram that renders both ways and repeats only known addresses', () => {
  const Topology = require('../js/topology.js');
  const diagrams = require('../data/lab-diagrams.js');
  LABS.forEach((l) => {
    const model = diagrams[l.id];
    assert(model, l.id);
    const known = [l.topology.join(' '), l.requirements.join(' '), l.initialConfig].join(' ');
    [false, true].forEach((wide) => {
      const d = Topology.render(model, { wide });
      assert(!/NaN|undefined/.test(d.markup + d.label), `${l.id} wide=${wide}`);
      (d.label.match(/\d+\.\d+\.\d+\.\d+/g) || []).forEach((ip) => assert(known.includes(ip), `${l.id} ${ip}`));
    });
  });
});

test('a down ingress, a referenced delete and no-inspection behave like the unit would', () => {
  const E = require('../js/config-engine.js');
  const Sim = require('../js/lab-sim.js');
  const SCHEMA = require('../data/config-schema.js');
  const build = (id, extra) => {
    const lab = LABS.find((l) => l.id === id);
    const config = E.createConfig(SCHEMA, lab.initialConfig);
    `${lab.solution}\n${extra || ''}`.split('\n').forEach((line) => config.run(line));
    return { lab, config, sim: Sim.createSim(config, [], lab.env) };
  };
  const packet = (lab, id) => lab.traffic.find((t) => t.id === id).packet;

  const vpn = build('ipsec-site-to-site', 'config vpn ipsec phase1-interface\nedit to-Branch\nset psksecret wrong\nnext\nend');
  const back = vpn.sim.trace(packet(vpn.lab, 'back'));
  assert.deepStrictEqual([back.ingressDown, back.allowed], [true, false]);

  vpn.config.run('config vpn ipsec phase1-interface');
  const refused = vpn.config.run('delete to-Branch');
  assert.strictEqual(refused.ok, false);
  assert.strictEqual(vpn.config.entries('vpn ipsec phase1-interface').length, 1);
  vpn.config.run('end');

  const web = build('web-filter', 'config firewall policy\nedit 1\nunset ssl-ssh-profile\nnext\nend');
  assert.strictEqual(web.sim.trace(packet(web.lab, 'badtls')).blocked, null);
  assert(web.sim.trace(packet(web.lab, 'bad')).blocked);
});

done();
