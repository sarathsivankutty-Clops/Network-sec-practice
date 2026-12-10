(function (root) {
  'use strict';

  const packet = (src, dport) => ({ src, dst: '198.51.100.25', proto: 6, sport: 51240, dport, inIf: 'port1' });
  const https = packet('10.10.1.40', 443);

  const LAB = {
    id: 'snat-ip-pool',
    code: 'LAB-001',
    title: 'Publish billing traffic through a dedicated SNAT address',
    domain: 'Firewall policies and authentication',
    difficulty: 1,
    fortiosVersion: '8.0',
    hostname: 'FGT-EDGE',
    objective: 'Let the billing LAN reach the partner API over HTTPS, sourced from the address the partner allows.',
    topology: [
      'BILLING LAN 10.10.1.0/24',
      '  | port1 10.10.1.1',
      'FGT-EDGE',
      '  | wan1 203.0.113.10',
      'ISP 203.0.113.1',
      '  |',
      'Partner API 198.51.100.25:443',
      'Partner allow-list: 203.0.113.50'
    ],
    requirements: [
      'Create an overload IP pool named Partner-SNAT-Pool that contains only 203.0.113.50.',
      'Allow HTTPS from the address object Billing-LAN, from port1 to wan1.',
      'Translate that traffic to the pool address.',
      'Do not allow other services or other source networks.',
      'Log all sessions on the policy.'
    ],
    traffic: [
      { id: 'https', label: '10.10.1.40 -> 198.51.100.25 TCP/443', packet: https },
      { id: 'http', label: '10.10.1.40 -> 198.51.100.25 TCP/80', packet: packet('10.10.1.40', 80) }
    ],
    links: [],
    initialConfig: `config system interface
edit port1
set ip 10.10.1.1/24
next
edit wan1
set ip 203.0.113.10/24
next
end
config firewall address
edit Billing-LAN
set subnet 10.10.1.0/24
next
end
config router static
edit 1
set gateway 203.0.113.1
set device wan1
next
end`,
    checks: [
      {
        id: 'pool',
        label: 'Partner-SNAT-Pool holds only 203.0.113.50',
        test: (s) => s.entries('firewall ippool').some((p) => p.id === 'Partner-SNAT-Pool' && p.startip === '203.0.113.50' && p.endip === '203.0.113.50')
      },
      { id: 'allow', label: 'HTTPS from the billing server is allowed', test: (s) => s.trace(https).allowed },
      { id: 'snat', label: 'That traffic leaves as 203.0.113.50', test: (s) => s.trace(https).snatIp === '203.0.113.50' },
      {
        id: 'least',
        label: 'Other services and other sources stay denied',
        test: (s) => s.trace(https).allowed && !s.trace(packet('10.10.1.40', 80)).allowed && !s.trace(packet('10.10.2.40', 443)).allowed
          && s.entries('firewall policy').filter((p) => p.status === 'enable' && p.action === 'accept').every((p) => p.service.join() === 'HTTPS' && p.srcaddr.join() === 'Billing-LAN')
      },
      { id: 'log', label: 'The matching policy logs all sessions', test: (s) => { const t = s.trace(https); return t.allowed && t.policy.logtraffic === 'all'; } }
    ],
    hints: [
      'Two objects are needed: the pool first, then the policy that refers to it.',
      'The pool lives under config firewall ippool and takes startip and endip.',
      'In the policy, nat, ippool and poolname work together.'
    ],
    solution: `config firewall ippool
edit "Partner-SNAT-Pool"
set startip 203.0.113.50
set endip 203.0.113.50
next
end
config firewall policy
edit 1
set name "Billing-to-Partner"
set srcintf "port1"
set dstintf "wan1"
set srcaddr "Billing-LAN"
set dstaddr "all"
set service "HTTPS"
set action accept
set nat enable
set ippool enable
set poolname "Partner-SNAT-Pool"
set logtraffic all
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
