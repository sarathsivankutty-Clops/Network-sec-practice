'use strict';

// Linux and FortiOS terminals, router and server depth, and pipe filters.

const assert = require('assert');
const { test, done } = require('../harness.cjs');
const { loadTopology } = require('../../core/content.js');
const { createNetwork } = require('../../core/net-sim.js');
const { createPersona } = require('../../core/personas/index.js');

const t1 = loadTopology('t1');
const lab = () => {
  const network = createNetwork(t1, []);
  const made = {};
  const on = (name) => { made[name] = made[name] || createPersona(network, name); return made[name]; };
  const out = (name, ...lines) => lines.map((l) => on(name).run(l).lines.join('\n')).pop();
  return { network, on, out };
};
const NOT_SIMULATED = '(output not simulated)';

test('linux: case-sensitive, not abbreviated, real not-found text', () => {
  const { out, on } = lab();
  assert.strictEqual(out('LOG01', 'Ip addr'), 'bash: Ip: command not found');
  assert.strictEqual(out('LOG01', 'foo'), 'bash: foo: command not found');
  assert(out('LOG01', 'ip a').includes('inet 10.1.50.20/24'));
  assert(out('LOG01', 'ip route').includes('default via 10.1.50.1 dev eth0'));
  assert.strictEqual(out('LOG01', 'tar -xf x'), NOT_SIMULATED);
  assert.strictEqual(on('LOG01').prompt(), 'admin@log01:~$ ');
  assert.strictEqual(on('LOG01').complete('tracer'), 'traceroute ');
});

test('linux: stopping a service changes the socket list', () => {
  const { out } = lab();
  assert(out('LOG01', 'ss -tulpn').includes(':514'));
  assert(!out('LOG01', 'sudo systemctl stop rsyslog', 'ss -tulpn').includes(':514'));
  assert(out('LOG01', 'systemctl status rsyslog').includes('inactive'));
  assert(out('LOG01', 'systemctl restart rsyslog', 'ss -tulpn').includes(':514'));
  assert.strictEqual(out('LOG01', 'systemctl status nope'), 'Unit nope.service could not be found.');
});

test('linux: names, ping and path follow the network', () => {
  const { out } = lab();
  assert(out('LOG01', 'cat /etc/resolv.conf').includes('nameserver 10.1.50.10'));
  assert(out('LOG01', 'dig dc01.corp.local').includes('10.1.50.10'));
  assert(out('LOG01', 'ping -c 4 8.8.8.8').includes('0% packet loss'));
  assert(out('LOG01', 'traceroute 8.8.8.8').includes('10.1.254.1'));
});

test('fortios: abbreviations, errors and sourced renderers', () => {
  const { out, on } = lab();
  assert(out('FGT-HQ', 'get sys stat').includes('Hostname: FGT-HQ'));
  assert(out('FGT-HQ', 'get router info routing-table all').includes('10.1.253.1'));
  assert.strictEqual(on('FGT-HQ').run('get system status').approximate, false);
  assert(out('FGT-HQ', 'foo bar').includes('Return code -61'));
  assert.strictEqual(out('FGT-HQ', 'diagnose autoupdate versions'), NOT_SIMULATED);
  assert(out('FGT-HQ', 'show firewall policy').includes('set srcintf "port2"'));
  assert(on('FGT-HQ').help('get system ?').some((w) => w.startsWith('status')));
  assert.strictEqual(on('FGT-HQ').complete('get sys'), 'get system ');
});

test('fortios: removing the policy breaks the ping and debug flow names the drop', () => {
  const { network, out, on } = lab();
  out('FGT-HQ', 'diagnose debug flow filter addr 8.8.8.8', 'diagnose debug flow trace start 10', 'diagnose debug enable');
  out('FGT-HQ', 'config firewall policy', 'delete 1', 'end');
  assert(!network.ping('PC-HR', '8.8.8.8').ok);
  const trace = out('FGT-HQ', '');
  assert(trace.includes('received a packet'));
  assert(trace.includes('Denied by forward policy check (policy 0)'));
  out('FGT-HQ', 'config firewall policy', 'edit 2', 'set srcintf port2', 'set dstintf port1', 'set srcaddr all', 'set dstaddr all', 'set service ALL', 'set action accept', 'next', 'end');
  assert.strictEqual(on('FGT-HQ').prompt(), 'FGT-HQ # ');
  assert(network.ping('PC-HR', '8.8.8.8').ok);
  assert(out('FGT-HQ', '').includes('Allowed by Policy-2'));
  out('FGT-HQ', 'diagnose debug disable');
  network.ping('PC-HR', '8.8.8.8');
  assert.strictEqual(out('FGT-HQ', ''), '');
});

test('fortios: the sniffer shows packets until it is interrupted', () => {
  const { network, out } = lab();
  out('FGT-HQ', "diagnose sniffer packet any 'icmp' 4");
  network.ping('PC-HR', '8.8.8.8');
  const seen = out('FGT-HQ', '');
  assert(seen.includes('port2 in 10.1.20.50 -> 8.8.8.8: icmp: echo request'));
  assert(seen.includes('icmp: echo reply'));
  assert(out('FGT-HQ', '\u0003').includes('packets received'));
  network.ping('PC-HR', '8.8.8.8');
  assert.strictEqual(out('FGT-HQ', ''), '');
});

test('fortios: a static route and an interface change act on the network', () => {
  const { network, out } = lab();
  out('FGT-HQ', 'config router static', 'delete 1', 'end');
  assert(!network.ping('PC-HR', '8.8.8.8').ok);
  out('FGT-HQ', 'config router static', 'edit 1', 'set gateway 10.1.253.1', 'set device port1', 'next', 'end');
  assert(network.ping('PC-HR', '8.8.8.8').ok);
  out('FGT-HQ', 'config system interface', 'edit port1', 'set status down', 'next', 'end');
  assert(!network.ping('PC-HR', '8.8.8.8').ok);
});

test('ios: routing, translations, neighbors and path', () => {
  const { network, out } = lab();
  assert(out('CORE-SW1', 'show ip route').includes('S*    0.0.0.0/0 [1/0] via 10.1.254.1'));
  network.ping('PC-HR', '8.8.8.8');
  assert(out('RTR-EDGE', 'show ip nat translations').includes('10.1.20.50'));
  assert(out('CORE-SW1', 'sh mac address-table').includes('Gi0/11'));
  assert(out('CORE-SW1', 'show cdp neighbors').includes('ACC-SW2'));
  assert(out('ACC-SW2', 'show spanning-tree').includes('VLAN0020'));
  assert(out('CORE-SW1', 'traceroute 8.8.8.8').includes('10.1.253.1'));
});

test('ios: routes, access lists and NAT can be configured', () => {
  const { network, out } = lab();
  out('CORE-SW1', 'conf t', 'no ip route 0.0.0.0 0.0.0.0 10.1.254.1', 'end');
  assert(!network.ping('PC-HR', '8.8.8.8').ok);
  out('CORE-SW1', 'conf t', 'ip route 0.0.0.0 0.0.0.0 10.1.254.1',
    'access-list 101 deny ip 10.1.20.0 0.0.0.255 host 10.1.50.10', 'access-list 101 permit ip any any',
    'int vlan 20', 'ip access-group 101 in', 'end');
  assert(network.ping('PC-HR', '8.8.8.8').ok);
  assert(!network.ping('PC-HR', '10.1.50.10').ok);
  assert(out('CORE-SW1', 'show access-lists').includes('Extended IP access list 101'));
  out('CORE-SW1', 'conf t', 'int vlan 20', 'no ip access-group 101 in', 'end');
  assert(network.ping('PC-HR', '10.1.50.10').ok);
  out('RTR-EDGE', 'conf t', 'no ip nat inside source list 1 interface g0/0 overload', 'end');
  assert(!network.ping('PC-HR', '8.8.8.8').ok);
  out('RTR-EDGE', 'conf t', 'ip nat inside source list 1 interface g0/0 overload', 'end');
  assert(network.ping('PC-HR', '8.8.8.8').ok);
});

test('windows: path, tables and server cmdlets', () => {
  const { out } = lab();
  assert(out('PC-HR', 'tracert 8.8.8.8').includes('10.1.254.1'));
  assert(out('PC-HR', 'nslookup dc01.corp.local').includes('10.1.50.10'));
  assert(out('PC-HR', 'arp -a').includes('10.1.20.1'));
  assert(out('PC-HR', 'route print').includes('0.0.0.0'));
  assert(out('PC-HR', 'Get-NetIPAddress').includes('10.1.20.50'));
  assert(out('PC-HR', 'Test-NetConnection 10.1.50.10').includes('True'));
  assert(out('DC01', 'Get-DhcpServerv4ScopeStatistics').includes('10.1.20.0'));
  assert(out('DC01', 'Get-DnsServerResourceRecord').includes('log01'));
  assert(out('PC-HR', 'Get-DhcpServerv4ScopeStatistics').includes('is not recognized'));
});

test('unknown targets never borrow another device\'s data', () => {
  const { out } = lab();
  assert(out('PC-HR', 'nslookup nowhere.corp.local').includes("can't find nowhere.corp.local"));
  assert(out('CORE-SW1', 'show running-config interface gi0/99').includes('% Invalid input'));
  assert(out('LOG01', 'ping 10.1.99.99').includes('100% packet loss'));
});

test('pipes filter each platform its own way', () => {
  const { out } = lab();
  assert.strictEqual(out('CORE-SW1', 'sh ip int br | include Vlan20').split('\n').length, 1);
  assert(!out('CORE-SW1', 'sh ip int br | exclude Vlan').includes('Vlan'));
  assert.strictEqual(out('CORE-SW1', 'sh ip int br | include nothing-matches'), '');
  assert(out('PC-HR', 'ipconfig | findstr /i ipv4').trim().startsWith('IPv4'));
  assert.deepStrictEqual(out('LOG01', 'ip a | grep inet').split('\n').map((l) => l.trim().split(' ')[1]), ['127.0.0.1/8', '10.1.50.20/24']);
  assert(out('FGT-HQ', 'get system status | grep Host').startsWith('Hostname'));
  assert(out('CORE-SW1', 'sh ip int br | frobnicate').includes('% Invalid input'));
  assert.strictEqual(out('LOG01', 'tar x | grep a'), NOT_SIMULATED);
});

test('ios: running-config shows what was configured on the interface', () => {
  const { out } = lab();
  out('CORE-SW1', 'conf t', 'int vlan 20', 'ip access-group 101 in', 'end');
  assert(out('CORE-SW1', 'show run int vlan20').includes(' ip access-group 101 in'));
  assert(out('RTR-EDGE', 'show run int g0/0').includes(' ip nat outside'));
});

test('a command that would change something does not print a table', () => {
  const { out } = lab();
  assert.strictEqual(out('LOG01', 'ip addr add 10.9.9.9/24 dev eth0'), NOT_SIMULATED);
  assert(out('LOG01', 'ip addr show').includes('10.1.50.20'));
  assert.strictEqual(out('PC-HR', 'ipconfig /?'), NOT_SIMULATED);
  assert.strictEqual(out('LOG01', 'ping --help'), NOT_SIMULATED);
});

test('fortios: looking at the config keeps narrowed policies and unreachable routes', () => {
  const topology = structuredClone(t1);
  topology.devices['FGT-HQ'].policies[0].srcaddr = ['10.1.10.0/24'];
  topology.devices['FGT-HQ'].routes.push({ dst: '10.9.0.0/16', via: '172.31.0.1' });
  const network = createNetwork(topology, []);
  const fgt = createPersona(network, 'FGT-HQ');
  const shown = fgt.run('show firewall policy').lines.join('\n');
  assert(!network.ping('PC-HR', '8.8.8.8').ok);
  assert(network.ping('PC-FIN', '8.8.8.8').ok);
  assert(shown.includes('set srcaddr "10.1.10.0/24"'));
  assert.strictEqual(network.config('FGT-HQ').routes.length, 3);
});

test('names that are object keys are just unknown names', () => {
  const { network, out } = lab();
  assert.strictEqual(out('LOG01', 'ping constructor'), 'ping: constructor: Name or service not known');
  assert.strictEqual(out('LOG01', 'systemctl status constructor'), 'Unit constructor.service could not be found.');
  out('CORE-SW1', 'conf t', 'int vlan 20', 'ip access-group constructor in', 'end');
  assert(network.ping('PC-HR', '8.8.8.8').ok, 'an access list that does not exist filters nothing');
});

done();
