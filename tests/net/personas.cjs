'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { test, done } = require('../harness.cjs');
const { loadTopology, loadScenario } = require('../../core/content.js');
const { createNetwork } = require('../../core/net-sim.js');
const { createPersona } = require('../../core/personas/index.js');

const t1 = loadTopology('t1');
const e04 = loadScenario('e04');

const golden = (name) => {
  const [head, ...body] = fs.readFileSync(path.join(__dirname, '..', 'golden-net', `${name}.txt`), 'utf8').split('\n');
  assert(head.startsWith('SOURCE: http'), name);
  return body.join('\n').trimEnd();
};
const text = (result) => result.lines.join('\n').trimEnd();
const on = (device, faults = []) => createPersona(createNetwork(t1, faults), device);
const run = (persona, ...lines) => lines.map((l) => persona.run(l)).pop();

// A single switch or router with the given interfaces, for reproducing samples.
const fixture = (interfaces, links = []) => createPersona(createNetwork({
  devices: { SW1: { os: 'ios', interfaces }, H1: { os: 'windows', interfaces: { eth0: { ip: '192.168.1.9/24' } } } },
  links,
}, []), 'SW1');

test('golden: show vlan brief', () => {
  const ports = {};
  for (let i = 1; i <= 24; i += 1) if (i !== 3) ports[`Fa0/${i}`] = { mode: 'access', vlan: i === 1 ? 10 : 1 };
  ports['Gi0/1'] = { mode: 'access', vlan: 1 };
  ports['Gi0/2'] = { mode: 'access', vlan: 1 };
  const result = fixture(ports).run('show vlan brief');
  assert.strictEqual(text(result), golden('ios-show-vlan-brief'));
  assert.strictEqual(result.approximate, false);
});

test('golden: show interfaces trunk', () => {
  const sw = fixture({ 'Fa0/15': { mode: 'trunk', allowed: [20] } }, [['SW1:Fa0/15', 'H1:eth0']]);
  assert.strictEqual(text(sw.run('sh int trunk')), golden('ios-show-interfaces-trunk'));
});

test('golden: show ip interface brief', () => {
  const router = fixture({ 'Gi0/0': { ip: '192.168.1.1/24' }, 'Gi0/1': { shutdown: true } }, [['SW1:Gi0/0', 'H1:eth0']]);
  assert.strictEqual(text(router.run('sh ip int br')), golden('ios-show-ip-interface-brief'));
});

test('golden: ios ping', () => {
  const router = fixture({ 'Gi0/0': { ip: '192.168.1.1/24' } });
  assert.strictEqual(text(router.run('ping 192.168.1.1')), golden('ios-ping'));
  assert(text(router.run('ping 192.168.1.50')).includes('Success rate is 0 percent (0/5)'));
});

test('golden: show running-config interface', () => {
  const sw = fixture({ 'Te1/0/4': { mode: 'access', vlan: 50 } });
  const bytes = (s) => s.replace(/: \d+ bytes/, ': N bytes');
  assert.strictEqual(bytes(text(sw.run('sh run int te1/0/4'))), bytes(golden('ios-show-running-config-interface')));
});

test('golden: windows ping', () => {
  const network = createNetwork({
    devices: {
      A: { os: 'windows', interfaces: { eth0: { ip: '192.168.1.1/24' } } },
      B: { os: 'windows', interfaces: { eth0: { ip: '192.168.1.2/24' } } },
    },
    links: [['A:eth0', 'B:eth0']],
  }, []);
  assert.strictEqual(text(createPersona(network, 'A').run('ping 192.168.1.2')), golden('win-ping-ok'));
  network.set('B', 'eth0', 'shutdown', true);
  assert.strictEqual(text(createPersona(network, 'A').run('ping 192.168.1.2')), golden('win-ping-fail'));
});

test('golden: ipconfig /all without a lease', () => {
  const result = on('PC-HR', e04.faults).run('ipconfig /all');
  const masked = text(result)
    .replace(/([0-9A-F]{2}-){5}[0-9A-F]{2}/, '<mac>')
    .replace(/169\.254\.\d+\.\d+/, '<apipa>');
  assert.strictEqual(masked, golden('win-ipconfig-all'));
  assert.strictEqual(result.approximate, false);
});

test('windows: ipconfig, release and renew follow the network', () => {
  const pc = on('PC-HR');
  assert(text(pc.run('ipconfig')).includes(': 10.1.20.50'));
  assert(text(run(pc, 'ipconfig /release', 'ipconfig')).includes('169.254.'));
  assert(text(run(pc, 'ipconfig /renew')).includes(': 10.1.20.50'));
  assert.strictEqual(pc.prompt(), 'C:\\Users\\user>');
});

test('windows: ping finds the address among options', () => {
  assert(text(on('PC-HR').run('ping -n 4 10.1.50.10')).includes('Reply from 10.1.50.10'));
});

test('windows: unknown and unhandled input', () => {
  assert.strictEqual(on('PC-HR').run('ipconf').lines[0], "'ipconf' is not recognized as an internal or external command,");
  assert.deepStrictEqual(on('PC-HR').run('netsh interface show interface'), { lines: ['(output not simulated)'], approximate: true });
});

test('ios: caret under the failing word', () => {
  const [caret, message] = on('CORE-SW1').run('show ip foobar').lines;
  assert.strictEqual(caret, `${' '.repeat('CORE-SW1#'.length + 8)}^`);
  assert.strictEqual(message, "% Invalid input detected at '^' marker.");
  assert.deepStrictEqual(on('CORE-SW1').run('show ip').lines, ['% Incomplete command.']);
  assert.deepStrictEqual(on('CORE-SW1').run('show version'), { lines: ['(output not simulated)'], approximate: true });
});

test('ios: a config command at the exec prompt changes nothing', () => {
  const network = createNetwork(t1, e04.faults);
  const sw = createPersona(network, 'CORE-SW1');
  assert(text(sw.run('ip helper-address 10.1.50.10')).includes('% Invalid input'));
  assert.strictEqual(network.dhcp('PC-HR').ok, false);
});

test('ios: abbreviated fix restores the lease', () => {
  const network = createNetwork(t1, e04.faults);
  const sw = createPersona(network, 'CORE-SW1');
  run(sw, 'conf t', 'int vl20');
  assert.strictEqual(sw.prompt(), 'CORE-SW1(config-if)#');
  assert(text(sw.run('sh vlan br')).includes('% Invalid input'), 'show needs do in config mode');
  assert(text(sw.run('do sh run int vlan 20')).includes('interface Vlan20'));
  run(sw, 'ip helper 10.1.50.10', 'end');
  assert.strictEqual(sw.prompt(), 'CORE-SW1#');
  assert(network.dhcp('PC-HR').ok);
});

test('ios: interface names typed in full', () => {
  for (const line of ['interface vlan 20', 'interface Vlan20', 'interface gigabitethernet 0/1']) {
    const sw = on('CORE-SW1');
    run(sw, 'configure terminal', line);
    assert.strictEqual(sw.prompt(), 'CORE-SW1(config-if)#', line);
  }
});

test('ios: layer 2 changes act on the network', () => {
  const network = createNetwork(t1, []);
  const sw = createPersona(network, 'ACC-SW2');
  run(sw, 'conf t', 'int g0/24', 'sw trunk allowed vlan 10,50');
  assert(!network.dhcp('PC-HR').ok);
  run(sw, 'sw trunk allowed vlan add 20');
  assert(network.dhcp('PC-HR').ok);
  run(sw, 'shutdown');
  assert(!network.dhcp('PC-HR').ok);
  run(sw, 'no shutdown', 'int g0/5', 'switchport access vlan 10');
  assert.strictEqual(network.dhcp('PC-HR').ip, '10.1.10.50');
});

test('ios: bad values change nothing', () => {
  const network = createNetwork(t1, []);
  const sw = createPersona(network, 'ACC-SW2');
  run(sw, 'conf t');
  assert(text(sw.run('int g0/99')).includes('% Invalid input'));
  assert.strictEqual(sw.prompt(), 'ACC-SW2(config)#');
  run(sw, 'int g0/24');
  assert(text(sw.run('sw trunk allowed vlan abc')).includes('% Invalid input'));
  assert(text(sw.run('ip helper-address 10.1.50.10')).includes('% Invalid input'), 'switched port');
  assert.deepStrictEqual(network.config('ACC-SW2').interfaces['Gi0/24'].allowed, [10, 20, 50]);
});

test('help and completion come from the catalog', () => {
  assert(on('CORE-SW1').help('show ip ?').includes('route'));
  assert.strictEqual(on('CORE-SW1').complete('show ip interface br'), 'show ip interface brief ');
});

done();
