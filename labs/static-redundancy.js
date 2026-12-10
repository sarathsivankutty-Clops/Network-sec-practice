(function (root) {
  'use strict';

  const DEFAULT = '0.0.0.0/0';
  const activeDefaults = (s, down) => s.routes(down).filter((r) => r.active && r.prefix === DEFAULT).map((r) => r.device);

  const LAB = {
    id: 'static-redundancy',
    code: 'LAB-002',
    title: 'Add a backup internet link with static routes',
    domain: 'Routing',
    difficulty: 2,
    fortiosVersion: '8.0',
    hostname: 'FGT-BRANCH',
    objective: 'Keep wan1 as the primary internet path, with wan2 taking over only when wan1 fails.',
    topology: [
      'LAN 10.20.0.0/24 -- port1 10.20.0.1',
      'FGT-BRANCH',
      '  | wan1 203.0.113.10  -- ISP A 203.0.113.1',
      '  | wan2 198.51.100.10 -- ISP B 198.51.100.1',
      '                          -- 172.16.50.0/24'
    ],
    requirements: [
      'Keep the default route through wan1 as the only default route in the routing table while wan1 is up.',
      'Add a backup default route through wan2 (gateway 198.51.100.1) that is installed only when the primary is gone.',
      'Send traffic for 172.16.50.0/24 through wan2 while both links are up.'
    ],
    traffic: [
      { id: 'web', label: '10.20.0.15 -> 8.8.8.8 TCP/443', packet: { src: '10.20.0.15', dst: '8.8.8.8', proto: 6, sport: 50001, dport: 443, inIf: 'port1' } }
    ],
    links: ['wan1'],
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
config firewall policy
edit 1
set name "LAN-out"
set srcintf port1
set dstintf any
set srcaddr all
set dstaddr all
set service ALL
set action accept
set nat enable
next
end
config router static
edit 1
set gateway 203.0.113.1
set device wan1
next
end`,
    checks: [
      { id: 'primary', label: 'Only the wan1 default route is installed while wan1 is up', test: (s) => { const d = activeDefaults(s); return d.length === 1 && d[0] === 'wan1'; } },
      { id: 'backup', label: 'A wan2 default route is configured as standby', test: (s) => s.routes().some((r) => r.prefix === DEFAULT && r.device === 'wan2' && r.gateway === '198.51.100.1' && !r.active) },
      { id: 'failover', label: 'With wan1 down, the default route moves to wan2', test: (s) => { const d = activeDefaults(s, ['wan1']); return d.length === 1 && d[0] === 'wan2'; } },
      { id: 'vendor', label: 'The vendor network uses wan2', test: (s) => { const r = s.lookup('172.16.50.10'); return Boolean(r) && r.device === 'wan2' && r.gateway === '198.51.100.1' && r.prefix === '172.16.50.0/24'; } }
    ],
    hints: [
      'Two routes to the same destination compete on administrative distance first.',
      'The backup needs a worse distance than the existing default, which uses the default value of 10.',
      'The vendor network is a more specific route, so it wins over any default route.'
    ],
    solution: `config router static
edit 2
set gateway 198.51.100.1
set device wan2
set distance 20
next
edit 3
set dst 172.16.50.0 255.255.255.0
set gateway 198.51.100.1
set device wan2
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
