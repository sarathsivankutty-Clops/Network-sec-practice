'use strict';

// One test per verified finding of the 2026-12-10 code review (IDs as in the review).

const assert = require('assert');
const { test, done } = require('../harness.cjs');
const { loadTopology, loadScenario, validateTopology, validateScenario } = require('../../core/content.js');
const { createNetwork } = require('../../core/net-sim.js');
const { createPersona } = require('../../core/personas/index.js');
const { createSession } = require('../../core/session.js');

const t1 = loadTopology('t1');
const lab = (topology = t1, faults = []) => {
  const network = createNetwork(topology, faults);
  const made = {};
  const on = (name) => { made[name] = made[name] || createPersona(network, name); return made[name]; };
  const out = (name, ...lines) => lines.map((l) => on(name).run(l).lines.join('\n')).pop();
  return { network, on, out };
};
const NOT_SIMULATED = '(output not simulated)';

test('C1: moving HR into the Finance VLAN does not pass the check', () => {
  const session = createSession('e04');
  ['conf t', 'interface gi0/5', 'switchport access vlan 10', 'end'].forEach((l) => session.run('ACC-SW2', l));
  assert.strictEqual(session.check().passed, false);
  assert(!session.check().results.some((r) => /\d+\.\d+\.\d+\.0/.test(r.label)), 'a label must not give the subnet away');
});

test('C1: two clients of one scope get different addresses', () => {
  const { network } = lab();
  network.set('ACC-SW2', 'Gi0/5', 'vlan', 10);
  assert.notStrictEqual(network.dhcp('PC-HR').ip, network.dhcp('PC-FIN').ip);
  assert(network.ping('PC-HR', '10.1.50.10').ok && network.ping('PC-FIN', '10.1.50.10').ok);
});

test('C2: records without a DNS service, and a PC without an address, do not crash', () => {
  const noService = structuredClone(t1);
  delete noService.devices.DC01.services;
  assert(lab(noService).out('LOG01', 'dig dc01.corp.local').includes('no servers could be reached'));
  const noAddress = structuredClone(t1);
  delete noAddress.devices.DC01.interfaces.eth0.ip;
  assert(lab(noAddress).out('DC01', 'ipconfig').includes('0.0.0.0'));
});

test('C3: unset ip leaves the interface without an address', () => {
  const { network, out } = lab();
  out('FGT-HQ', 'config system interface', 'edit port2', 'unset ip', 'next', 'end');
  assert.deepStrictEqual(network.addresses('FGT-HQ').map((a) => a.iface), ['port1']);
  assert.strictEqual(network.route('FGT-HQ', '8.8.8.8').iface, 'port1');
});

test('C5: a scenario can fault device settings and check names and services', () => {
  const scenario = structuredClone(loadScenario('e04'));
  scenario.faults = [{ device: 'FGT-HQ', key: 'policies', value: [] }];
  scenario.checks = [{ type: 'dns', device: 'PC-FIN', name: 'dc01.corp.local', expect: true }, { type: 'service', device: 'LOG01', name: 'rsyslog', expect: true }];
  validateScenario(scenario, t1);
  const { network } = lab(t1, scenario.faults);
  assert(!network.ping('PC-FIN', '8.8.8.8').ok);
  assert(scenario.checks.every((c) => network.check(c)));
  network.update('LOG01', 'services', { rsyslog: { proto: 'udp', port: 514, running: false } });
  assert(!network.check(scenario.checks[1]));
  scenario.faults = [{ device: 'FGT-HQ', key: 'policies', value: [{ bogus: 1 }] }];
  assert.throws(() => validateScenario(scenario, t1), /faults\[0\]/);
  scenario.faults = [{ device: 'FGT-HQ', key: 'os', value: 'ios' }];
  assert.throws(() => validateScenario(scenario, t1), /unknown key/);
  assert(validateTopology(structuredClone(t1)));
});

test('I2: a finished run stays finished', () => {
  const session = createSession('e04');
  session.diagnose({ device: 'CORE-SW1', category: 'dhcp' });
  const again = session.diagnose({ device: 'PC-HR', category: 'dhcp' });
  assert(again.correct && again.debrief);
});

test('I5: the sniffer honours the interface and shows translated addresses', () => {
  const { network, out } = lab();
  out('FGT-HQ', 'config firewall policy', 'edit 1', 'set nat enable', 'next', 'end', "diagnose sniffer packet port1 'icmp' 4");
  network.ping('PC-HR', '8.8.8.8');
  const seen = out('FGT-HQ', '');
  assert(!seen.includes('port2'));
  assert(seen.includes('port1 out 10.1.253.2 -> 8.8.8.8'));
  assert(seen.includes('port1 in 8.8.8.8 -> 10.1.253.2'));
});

test('I5: debug flow names the source NAT and appears with the command that caused it', () => {
  const { network, out } = lab();
  out('FGT-HQ', 'config firewall policy', 'edit 1', 'set nat enable', 'next', 'end', 'diagnose debug flow trace start 10', 'diagnose debug enable');
  network.ping('PC-HR', '8.8.8.8');
  assert(out('FGT-HQ', '').includes('SNAT 10.1.20.50->10.1.253.2'));
  out('FGT-HQ', 'diagnose debug flow trace start 10');
  assert(out('FGT-HQ', 'execute ping 8.8.8.8').includes('received a packet'));
});

test('I5: the usual debug flow settings are accepted and filter the trace', () => {
  const { network, out } = lab();
  ['diagnose debug flow show function-name enable', 'diagnose debug console timestamp enable', 'diagnose debug flow filter proto 1']
    .forEach((c) => assert.strictEqual(out('FGT-HQ', c), '', c));
  out('FGT-HQ', 'diagnose debug flow filter daddr 10.9.9.9', 'diagnose debug flow trace start 10', 'diagnose debug enable');
  network.ping('PC-HR', '8.8.8.8');
  assert.strictEqual(out('FGT-HQ', ''), '');
  out('FGT-HQ', 'diagnose debug flow filter clear', 'diagnose debug flow filter saddr 10.1.20.50', 'diagnose debug flow trace start 10');
  network.ping('PC-HR', '8.8.8.8');
  assert(out('FGT-HQ', '').includes('received a packet(proto=1, 10.1.20.50'));
});

test('I5: resource commands render', () => {
  const { out } = lab();
  ['get system performance status', 'diagnose hardware sysinfo memory', 'diagnose hardware sysinfo conserve', 'diagnose sys top']
    .forEach((c) => assert.notStrictEqual(out('FGT-HQ', c).split('\n')[0], NOT_SIMULATED, c));
});

test('I6: the outbound access list sees the translated source', () => {
  const { network, out } = lab();
  out('RTR-EDGE', 'conf t', 'access-list 100 deny ip 10.0.0.0 0.255.255.255 any', 'access-list 100 permit ip host 198.51.100.2 any', 'interface g0/0', 'ip access-group 100 out', 'end');
  assert(network.ping('PC-HR', '8.8.8.8').ok);
});

test('I7: do, ambiguity, interface range and the caret', () => {
  const { out, on } = lab();
  out('CORE-SW1', 'conf t');
  assert(on('CORE-SW1').help('do show ip ').length > 10);
  assert.strictEqual(on('CORE-SW1').complete('do show ip interface br'), 'do show ip interface brief ');
  assert.strictEqual(out('CORE-SW1', 'int ran g0/1'), NOT_SIMULATED);
  assert.strictEqual(out('CORE-SW1', 'int g0/99').split('\n')[0], `${' '.repeat('CORE-SW1(config)#int '.length)}^`);
  out('CORE-SW1', 'end');
  assert(out('CORE-SW1', 'show co').startsWith('% Ambiguous'));
});

test('I7: ip address and switchport mode act on the interface', () => {
  const { network, out } = lab();
  out('CORE-SW1', 'conf t', 'int vlan 20', 'ip address 10.1.21.1 255.255.255.0', 'end');
  assert.strictEqual(network.config('CORE-SW1').interfaces.Vlan20.ip, '10.1.21.1/24');
  out('ACC-SW2', 'conf t', 'int g0/5', 'switchport mode trunk', 'end');
  assert(out('ACC-SW2', 'show run int g0/5').includes('switchport mode trunk'));
  assert(out('ACC-SW2', 'show interfaces trunk').includes('Gi0/5'));
});

test('I8: a bad filter does not run the command', () => {
  const { out, on } = lab();
  out('CORE-SW1', 'conf t | bogus');
  assert.strictEqual(on('CORE-SW1').prompt(), 'CORE-SW1#');
});

test('I8: chained pipes, tail -n 0 and grep -f', () => {
  const { out } = lab();
  assert.strictEqual(out('LOG01', 'ip a | grep inet | head -n 1').trim(), 'inet 127.0.0.1/8 scope host lo');
  assert.strictEqual(out('LOG01', 'ip a | tail -n 0'), '');
  const block = out('FGT-HQ', 'show firewall policy | grep -f port1');
  assert(block.includes('edit 1') && block.includes('next'));
  assert(out('CORE-SW1', 'sh ip int br | include Vlan10|Vlan20').split('\n').length === 2);
});

test('minor: the broadcast address follows the prefix', () => {
  const wide = structuredClone(t1);
  wide.devices.LOG01.interfaces.eth0.ip = '10.1.50.20/16';
  assert(lab(wide).out('LOG01', 'ip a').includes('brd 10.1.255.255'));
});

done();
