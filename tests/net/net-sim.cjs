'use strict';

const assert = require('assert');
const { test, done } = require('../harness.cjs');
const { loadTopology, loadScenario } = require('../../core/content.js');
const { createNetwork } = require('../../core/net-sim.js');

const t1 = loadTopology('t1');
const e04 = loadScenario('e04');
const healthy = () => createNetwork(t1, []);

test('healthy: HR leases through the relay and reaches the server', () => {
  const net = healthy();
  assert.deepStrictEqual(net.dhcp('PC-HR'), { ok: true, ip: '10.1.20.50', mask: '255.255.255.0', gateway: '10.1.20.1', dns: '10.1.50.10' });
  assert(net.ping('PC-HR', '10.1.50.10').ok);
  assert(net.ping('PC-HR', '10.1.10.50').ok, 'inter-VLAN to Finance');
  assert(net.ping('CORE-SW1', '10.1.50.10').ok);
});

test('e04 fault: only HR loses its lease', () => {
  const net = createNetwork(t1, e04.faults);
  assert.strictEqual(net.dhcp('PC-HR').ok, false);
  assert(net.dhcp('PC-HR').ip.startsWith('169.254.'));
  assert(net.dhcp('PC-FIN').ok);
  assert.strictEqual(net.ping('PC-HR', '10.1.50.10').ok, false);
});

test('layer 2 faults break the lease', () => {
  const trunk = healthy();
  trunk.set('ACC-SW2', 'Gi0/24', 'allowed', [10, 50]);
  assert(!trunk.dhcp('PC-HR').ok);
  const access = healthy();
  access.set('ACC-SW2', 'Gi0/5', 'vlan', 99);
  assert(!access.dhcp('PC-HR').ok);
  const shut = healthy();
  shut.set('CORE-SW1', 'Vlan20', 'shutdown', true);
  assert(!shut.dhcp('PC-HR').ok);
});

test('unknown address does not answer', () => {
  assert.strictEqual(healthy().ping('PC-HR', '10.1.50.99').ok, false);
  assert.strictEqual(healthy().ping('PC-HR', '9.9.9.9').ok, false);
});

test('a leased host reaches its own subnet even with a wrong gateway', () => {
  const topology = structuredClone(t1);
  topology.devices.DC01.dhcpScopes[1].gateway = '10.1.20.254';
  const net = createNetwork(topology, []);
  assert(net.ping('PC-HR', '10.1.20.1').ok);
  assert(!net.ping('PC-HR', '10.1.50.10').ok);
});

test('internet: routed through the firewall and translated at the edge', () => {
  const net = healthy();
  const result = net.ping('PC-HR', '8.8.8.8');
  assert(result.ok);
  assert.deepStrictEqual(result.hops.map((h) => h.ip), ['10.1.20.1', '10.1.254.1', '10.1.253.1', '8.8.8.8']);
  assert.deepStrictEqual(net.translations('RTR-EDGE'), [{ inside: '10.1.20.50', outside: '198.51.100.2', to: '8.8.8.8' }]);
});

test('a missing policy, route or NAT stops the packet at that device', () => {
  const deny = healthy();
  deny.update('FGT-HQ', 'policies', []);
  assert.deepStrictEqual(deny.ping('PC-HR', '8.8.8.8').drop, { device: 'FGT-HQ', reason: 'policy', policy: 0 });
  assert(deny.ping('PC-HR', '10.1.50.10').ok, 'inside traffic does not cross the firewall');
  const route = healthy();
  route.update('CORE-SW1', 'routes', []);
  assert.strictEqual(route.ping('PC-HR', '8.8.8.8').drop.reason, 'no route');
  const nat = healthy();
  nat.update('RTR-EDGE', 'natOverload', false);
  assert.strictEqual(nat.ping('PC-HR', '8.8.8.8').ok, false, 'the provider has no route back');
});

test('an access list drops what it does not permit', () => {
  const net = healthy();
  net.update('CORE-SW1', 'acls', { 10: [{ action: 'deny', src: '10.1.20.0/24', dst: 'any' }, { action: 'permit', src: 'any', dst: 'any' }] });
  net.set('CORE-SW1', 'Vlan20', 'aclIn', '10');
  assert.deepStrictEqual(net.ping('PC-HR', '10.1.50.10').drop, { device: 'CORE-SW1', reason: 'acl', acl: '10' });
  assert(net.ping('PC-FIN', '10.1.50.10').ok);
});

test('a switch learns each address on the port that leads to it', () => {
  const table = healthy().macTable('CORE-SW1');
  assert(table.some((e) => e.vlan === 20 && e.port === 'Gi0/1' && e.device === 'PC-HR'));
  assert(table.some((e) => e.vlan === 50 && e.port === 'Gi0/11' && e.device === 'LOG01'));
});

test('checks compare with the expected result', () => {
  assert(healthy().check({ type: 'dhcp', device: 'PC-HR', expect: true }));
  assert(healthy().check({ type: 'ping', device: 'PC-HR', to: '9.9.9.9', expect: false }));
});

test('networks do not share state', () => {
  const first = healthy();
  first.set('ACC-SW2', 'Gi0/24', 'allowed', [10, 50]);
  first.config('CORE-SW1').interfaces.Vlan20.helpers.length = 0;
  assert(healthy().dhcp('PC-HR').ok);
  assert.deepStrictEqual(t1.devices['CORE-SW1'].interfaces.Vlan20.helpers, ['10.1.50.10']);
});

done();
