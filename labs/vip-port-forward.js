(function (root) {
  'use strict';

  const packet = (dport) => ({ src: '198.51.100.77', dst: '203.0.113.20', proto: 6, sport: 41000, dport, inIf: 'wan1' });
  const web = packet(8080);

  const LAB = {
    id: 'vip-port-forward',
    code: 'LAB-003',
    title: 'Publish an internal web server with a port-forwarding VIP',
    domain: 'Firewall policies and authentication',
    difficulty: 2,
    fortiosVersion: '8.0',
    hostname: 'FGT-EDGE',
    objective: 'Make the DMZ web server reachable from the internet on a non-standard port, and nothing else.',
    topology: [
      'Internet client 198.51.100.77',
      '  | wan1 203.0.113.10 (public service address 203.0.113.20)',
      'FGT-EDGE',
      '  | port2 10.30.0.1',
      'Web server 10.30.0.10:80'
    ],
    requirements: [
      'Create a virtual IP named Web-VIP: external 203.0.113.20 on wan1, mapped to 10.30.0.10.',
      'Forward only TCP port 8080 outside to port 80 on the server.',
      'Allow HTTP from the internet to that virtual IP, from wan1 to port2.',
      'Keep the client source address (no source NAT) and log all sessions.'
    ],
    traffic: [
      { id: 'web', label: '198.51.100.77 -> 203.0.113.20 TCP/8080', packet: web },
      { id: 'ssh', label: '198.51.100.77 -> 203.0.113.20 TCP/22', packet: packet(22) }
    ],
    links: [],
    verify: ['show firewall vip', 'show firewall policy', 'get router info routing-table all'],
    initialConfig: `config system interface
edit wan1
set ip 203.0.113.10/24
next
edit port2
set ip 10.30.0.1/24
next
end
config router static
edit 1
set gateway 203.0.113.1
set device wan1
next
end`,
    checks: [
      { id: 'vip', label: 'Web-VIP maps 203.0.113.20 to 10.30.0.10 with port forwarding', test: (s) => s.entries('firewall vip').some((v) => v.id === 'Web-VIP' && v.extip === '203.0.113.20' && v.mappedip === '10.30.0.10' && v.portforward === 'enable') },
      { id: 'reach', label: 'TCP/8080 from the internet reaches the server on port 80', test: (s) => { const t = s.trace(web); return t.allowed && Boolean(t.dnat) && t.dnat.ip === '10.30.0.10' && t.dnat.port === 80; } },
      { id: 'only', label: 'Other ports on the public address stay closed', test: (s) => s.trace(web).allowed && !s.trace(packet(22)).allowed && !s.trace(packet(80)).allowed },
      { id: 'source', label: 'The client source address is kept and sessions are logged', test: (s) => { const t = s.trace(web); return t.allowed && t.snatIp === null && t.policy.logtraffic === 'all'; } }
    ],
    hints: [
      'The VIP object is created first, under config firewall vip.',
      'Port forwarding needs portforward, extport and mappedport.',
      'The policy uses the VIP as its destination address. The service is judged against the mapped port.'
    ],
    solution: `config firewall vip
edit "Web-VIP"
set extip 203.0.113.20
set mappedip 10.30.0.10
set extintf wan1
set portforward enable
set extport 8080
set mappedport 80
next
end
config firewall policy
edit 1
set name "Publish-Web"
set srcintf wan1
set dstintf port2
set srcaddr all
set dstaddr "Web-VIP"
set service HTTP
set action accept
set logtraffic all
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
