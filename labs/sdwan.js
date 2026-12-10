(function (root) {
  'use strict';

  const packet = (dst) => ({ src: '10.20.0.15', dst, proto: 6, sport: 50111, dport: 443, inIf: 'port1' });
  const web = packet('8.8.8.8');
  const saas = packet('172.16.80.20');

  const LAB = {
    id: 'sdwan',
    code: 'LAB-004',
    title: 'Build SD-WAN with a health check and a steering rule',
    domain: 'Routing',
    difficulty: 3,
    fortiosVersion: '8.0',
    hostname: 'FGT-BRANCH',
    objective: 'Put both internet links in SD-WAN and send the SaaS network over the second link while it is alive.',
    topology: [
      'LAN 10.20.0.0/24 -- port1 10.20.0.1',
      'FGT-BRANCH',
      '  | wan1 203.0.113.10  -- ISP A 203.0.113.1',
      '  | wan2 198.51.100.10 -- ISP B 198.51.100.1',
      'SaaS network 172.16.80.0/24 (address object SaaS)'
    ],
    requirements: [
      'Enable SD-WAN with member 1 = wan1 (gateway 203.0.113.1) and member 2 = wan2 (gateway 198.51.100.1).',
      'Add a health check named internet that probes 8.8.8.8 over both members.',
      'Add a default route that uses the SD-WAN zone virtual-wan-link.',
      'Allow LAN traffic from port1 to virtual-wan-link with NAT.',
      'Create an SD-WAN rule, source all and destination SaaS, that prefers member 2 and falls back to member 1.'
    ],
    traffic: [
      { id: 'web', label: '10.20.0.15 -> 8.8.8.8 TCP/443', packet: web },
      { id: 'saas', label: '10.20.0.15 -> 172.16.80.20 TCP/443', packet: saas }
    ],
    links: ['wan1', 'wan2'],
    verify: ['diagnose sys sdwan member', 'diagnose sys sdwan health-check', 'diagnose sys sdwan service4', 'get router info routing-table all'],
    initialConfig: `config system interface
edit port1
set ip 10.20.0.1/24
next
edit wan1
set ip 203.0.113.10/24
next
edit wan2
set ip 198.51.100.10/24
next
end
config firewall address
edit SaaS
set subnet 172.16.80.0/24
next
end`,
    checks: [
      { id: 'members', label: 'wan1 and wan2 are SD-WAN members with their gateways', test: (s) => { const m = s.members(); return ['1 wan1 203.0.113.1', '2 wan2 198.51.100.1'].every((want) => m.some((x) => `${x.id} ${x.interface} ${x.gateway}` === want)); } },
      { id: 'health', label: 'A health check probes 8.8.8.8 over both members', test: (s) => s.object('system sdwan')['health-check'].some((h) => h.id === 'internet' && h.server === '8.8.8.8' && [1, 2].every((n) => (h.members || []).includes(n))) },
      { id: 'out', label: 'LAN web traffic is allowed out through SD-WAN with NAT', test: (s) => { const t = s.trace(web); return t.allowed && Boolean(t.route.sdwan) && Boolean(t.snatIp); } },
      { id: 'steer', label: 'SaaS traffic leaves through wan2', test: (s) => { const t = s.trace(saas); return t.allowed && t.route.device === 'wan2' && t.snatIp === '198.51.100.10'; } },
      { id: 'failover', label: 'Either link failing keeps traffic flowing on the other', test: (s) => { const a = s.trace(saas, ['wan2']); const b = s.trace(web, ['wan1']); return a.allowed && a.route.device === 'wan1' && b.allowed && b.route.device === 'wan2'; } }
    ],
    hints: [
      'Order matters: enable SD-WAN and add members before anything that refers to them.',
      'The static route uses set sdwan-zone instead of set device.',
      'In the rule, priority-members lists member numbers in order of preference.'
    ],
    solution: `config system sdwan
set status enable
config zone
edit "virtual-wan-link"
next
end
config members
edit 1
set interface wan1
set gateway 203.0.113.1
next
edit 2
set interface wan2
set gateway 198.51.100.1
next
end
config health-check
edit "internet"
set server "8.8.8.8"
set members 1 2
next
end
config service
edit 1
set name "SaaS-via-wan2"
set mode manual
set src all
set dst SaaS
set priority-members 2 1
next
end
end
config router static
edit 1
set sdwan-zone virtual-wan-link
next
end
config firewall policy
edit 1
set name "LAN-SDWAN"
set srcintf port1
set dstintf virtual-wan-link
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
