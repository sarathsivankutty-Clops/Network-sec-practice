(function (root) {
  'use strict';

  const browse = { src: '192.168.10.100', dst: '8.8.8.8', proto: 6, sport: 53000, dport: 443, inIf: 'port1' };

  const LAB = {
    id: 'initial-setup',
    code: 'LAB-007',
    title: 'Bring up a new branch FortiGate',
    domain: 'Deployment and system configuration',
    difficulty: 1,
    fortiosVersion: '8.0',
    hostname: 'FortiGate',
    objective: 'Name the unit, address its interfaces, hand out leases to the LAN and let users browse.',
    topology: [
      'LAN clients (DHCP) -- port1 192.168.10.1/24',
      'FortiGate',
      '  | wan1 203.0.113.30/24',
      'ISP 203.0.113.1'
    ],
    requirements: [
      'Set the host name to BR-FGT01.',
      'port1: 192.168.10.1/24, role lan, administrative access ping, https and ssh.',
      'wan1: 203.0.113.30/24, administrative access ping only.',
      'DHCP server on port1: range 192.168.10.100 to 192.168.10.200, gateway 192.168.10.1, netmask 255.255.255.0.',
      'Add a default route through 203.0.113.1 and allow LAN traffic to the internet with NAT.'
    ],
    traffic: [{ id: 'browse', label: '192.168.10.100 -> 8.8.8.8 TCP/443', packet: browse }],
    links: [],
    verify: ['get system status', 'get system interface', 'execute dhcp lease-list', 'get router info routing-table all'],
    initialConfig: `config system interface
edit port1
next
edit wan1
set allowaccess ping https ssh http
next
end`,
    checks: [
      { id: 'name', label: 'Host name is BR-FGT01', test: (s) => s.object('system global').hostname === 'BR-FGT01' },
      {
        id: 'access', label: 'Management access is offered on the LAN and only ping on the internet side',
        test: (s) => {
          const of = (id) => s.entries('system interface').find((i) => i.id === id);
          const lan = of('port1');
          const wan = of('wan1');
          return lan.role === 'lan' && ['ping', 'https', 'ssh'].every((a) => (lan.allowaccess || []).includes(a)) && (wan.allowaccess || []).join(' ') === 'ping';
        }
      },
      { id: 'addresses', label: 'port1 and wan1 carry the requested addresses', test: (s) => [['port1', '192.168.10.1'], ['wan1', '203.0.113.30']].every(([id, ip]) => s.entries('system interface').find((i) => i.id === id).ip === `${ip} 255.255.255.0`) },
      { id: 'route', label: 'A default route points to 203.0.113.1', test: (s) => s.routes().some((r) => r.type === 'S' && r.active && r.prefix === '0.0.0.0/0' && r.gateway === '203.0.113.1') },
      { id: 'dhcp',label: 'port1 hands out leases from the requested range', test: (s) => { const d = s.dhcp('port1'); return Boolean(d) && d.ip === '192.168.10.100' && d.end === '192.168.10.200' && d.gateway === '192.168.10.1' && d.netmask === '255.255.255.0'; } },
      { id: 'browse', label: 'LAN users reach the internet through NAT', test: (s) => { const t = s.trace(browse); return t.allowed && t.snatIp === '203.0.113.30'; } }
    ],
    hints: [
      'The host name lives under config system global.',
      'The DHCP range is a nested table: config ip-range inside the DHCP server entry.',
      'A static route with no dst set is the default route.'
    ],
    solution: `config system global
set hostname "BR-FGT01"
end
config system interface
edit port1
set ip 192.168.10.1/24
set role lan
set allowaccess ping https ssh
next
edit wan1
set ip 203.0.113.30/24
set allowaccess ping
next
end
config system dhcp server
edit 1
set interface port1
set default-gateway 192.168.10.1
set netmask 255.255.255.0
config ip-range
edit 1
set start-ip 192.168.10.100
set end-ip 192.168.10.200
next
end
next
end
config router static
edit 1
set gateway 203.0.113.1
set device wan1
next
end
config firewall policy
edit 1
set name "LAN-to-Internet"
set srcintf port1
set dstintf wan1
set srcaddr all
set dstaddr all
set service ALL
set action accept
set nat enable
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
