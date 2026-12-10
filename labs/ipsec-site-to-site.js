(function (root) {
  'use strict';

  const out = { src: '10.1.0.20', dst: '10.2.0.50', proto: 6, sport: 52000, dport: 443, inIf: 'port1' };
  const back = { src: '10.2.0.50', dst: '10.1.0.20', proto: 6, sport: 52001, dport: 443, inIf: 'to-Branch' };

  const LAB = {
    id: 'ipsec-site-to-site',
    code: 'LAB-006',
    title: 'Build a site-to-site IPsec VPN',
    domain: 'VPN',
    difficulty: 3,
    fortiosVersion: '8.0',
    hostname: 'FGT-HQ',
    objective: 'Connect the HQ LAN to the branch LAN through a route-based IPsec tunnel.',
    topology: [
      'HQ LAN 10.1.0.0/24 -- port1 10.1.0.1',
      'FGT-HQ  wan1 203.0.113.10',
      '  |  internet',
      'Branch gateway 198.51.100.5 -- branch LAN 10.2.0.0/24',
      'Branch settings: IKEv2, aes256-sha256, DH group 20 (both phases),',
      'pre-shared key Lab-Psk-2026, selectors 10.2.0.0/24 <-> 10.1.0.0/24'
    ],
    requirements: [
      'Create phase 1 named to-Branch on wan1 towards 198.51.100.5, peer type any, matching the branch settings.',
      'Create a phase 2 with local selector 10.1.0.0/24 and remote selector 10.2.0.0/24.',
      'Route 10.2.0.0/24 into the tunnel.',
      'Allow traffic in both directions between port1 and the tunnel, without NAT.'
    ],
    traffic: [
      { id: 'out', label: '10.1.0.20 -> 10.2.0.50 TCP/443', packet: out },
      { id: 'back', label: '10.2.0.50 -> 10.1.0.20 TCP/443 (from branch)', packet: back }
    ],
    links: [],
    verify: ['diagnose vpn ike gateway list', 'diagnose vpn tunnel list', 'get vpn ipsec tunnel summary', 'get router info routing-table all'],
    initialConfig: `config system interface
edit port1
set ip 10.1.0.1/24
next
edit wan1
set ip 203.0.113.10/24
next
end
config firewall address
edit HQ-LAN
set subnet 10.1.0.0/24
next
edit Branch-LAN
set subnet 10.2.0.0/24
next
end
config router static
edit 1
set gateway 203.0.113.1
set device wan1
next
end`,
    env: { peers: { '198.51.100.5': { ikeVersion: '2', psk: 'Lab-Psk-2026', proposal: ['aes256-sha256'], proposal2: ['aes256-sha256'], dhgrp: [20], src: '10.2.0.0 255.255.255.0', dst: '10.1.0.0 255.255.255.0' } } },
    checks: [
      { id: 'p1', label: 'Phase 1 establishes with the branch gateway', test: (s) => s.ipsec('to-Branch').p1 },
      { id: 'peertype', label: 'Phase 1 accepts any peer ID (peer type any)', test: (s) => { const t = s.ipsec('to-Branch'); return t.exists && t.config.peertype === 'any'; } },
      { id: 'p2',label: 'Phase 2 establishes with matching selectors', test: (s) => s.ipsec('to-Branch').up },
      { id: 'route', label: 'The branch LAN is routed into the tunnel', test: (s) => { const r = s.lookup('10.2.0.50'); return Boolean(r) && r.device === 'to-Branch'; } },
      { id: 'outp', label: 'HQ to branch traffic is allowed and not translated', test: (s) => { const t = s.trace(out); return t.allowed && t.snatIp === null && Boolean(t.tunnel) && t.tunnel.up; } },
      { id: 'inp', label: 'Branch to HQ traffic is allowed and not translated', test: (s) => { const t = s.trace(back); return t.allowed && t.snatIp === null; } }
    ],
    hints: [
      'Build in order: phase 1, phase 2, route, policies. Later objects refer to the earlier ones.',
      'The phase 1 name becomes a tunnel interface you can use in routes and policies.',
      'Selectors are written from this unit: src-subnet is local, dst-subnet is remote.'
    ],
    solution: `config vpn ipsec phase1-interface
edit "to-Branch"
set interface wan1
set ike-version 2
set peertype any
set remote-gw 198.51.100.5
set proposal aes256-sha256
set dhgrp 20
set psksecret "Lab-Psk-2026"
next
end
config vpn ipsec phase2-interface
edit "to-Branch-p2"
set phase1name "to-Branch"
set proposal aes256-sha256
set dhgrp 20
set src-subnet 10.1.0.0 255.255.255.0
set dst-subnet 10.2.0.0 255.255.255.0
next
end
config router static
edit 2
set dst 10.2.0.0 255.255.255.0
set device "to-Branch"
next
end
config firewall policy
edit 1
set name "HQ-to-Branch"
set srcintf port1
set dstintf "to-Branch"
set srcaddr HQ-LAN
set dstaddr Branch-LAN
set service ALL
set action accept
next
edit 2
set name "Branch-to-HQ"
set srcintf "to-Branch"
set dstintf port1
set srcaddr Branch-LAN
set dstaddr HQ-LAN
set service ALL
set action accept
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
