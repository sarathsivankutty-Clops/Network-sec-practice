(function (root) {
  'use strict';

  const out = { src: '10.1.0.20', dst: '10.2.0.50', proto: 6, sport: 60000, dport: 443, inIf: 'port1' };
  const peer = { ikeVersion: '2', psk: 'Lab-Psk-2026', proposal: ['aes256-sha256'], proposal2: ['aes256-sha256'], dhgrp: [20], src: '10.2.0.0 255.255.255.0', dst: '10.1.0.0 255.255.255.0' };
  const via = (s, name, down) => { const t = s.trace(out, down); return t.allowed && Boolean(t.tunnel) && t.tunnel.up && t.route.device === name; };

  const LAB = {
    id: 'ipsec-redundant',
    code: 'LAB-014',
    title: 'Add a backup IPsec tunnel',
    domain: 'VPN',
    difficulty: 3,
    fortiosVersion: '8.0',
    hostname: 'FGT-HQ',
    objective: 'The primary tunnel works over wan1. Add a backup over wan2 that takes over when wan1 fails.',
    topology: [
      'HQ LAN 10.1.0.0/24 -- port1',
      'FGT-HQ  wan1 203.0.113.10  -> branch 198.51.100.5 (tunnel to-Br-pri, working)',
      '        wan2 192.0.2.10    -> branch 198.51.100.99 (backup, to build)',
      'Both branch gateways: IKEv2, aes256-sha256, DH group 20, key Lab-Psk-2026'
    ],
    requirements: [
      'Create phase 1 to-Br-bak on wan2 towards 198.51.100.99, and a phase 2 with the same selectors as the primary.',
      'Make the backup monitor to-Br-pri so it stays down while the primary works.',
      'Route the branch LAN into the backup with administrative distance 20.',
      'Extend the outbound policy so traffic may use either tunnel.'
    ],
    traffic: [{ id: 'out', label: '10.1.0.20 -> 10.2.0.50 TCP/443', packet: out }],
    links: ['wan1'],
    verify: ['diagnose vpn ike gateway list', 'get vpn ipsec tunnel summary', 'get router info routing-table all'],
    initialConfig: `config system interface
edit port1
set ip 10.1.0.1/24
next
edit wan1
set ip 203.0.113.10/24
next
edit wan2
set ip 192.0.2.10/24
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
config vpn ipsec phase1-interface
edit "to-Br-pri"
set interface wan1
set peertype any
set remote-gw 198.51.100.5
set proposal aes256-sha256
set psksecret "Lab-Psk-2026"
next
end
config vpn ipsec phase2-interface
edit "to-Br-pri-p2"
set phase1name "to-Br-pri"
set proposal aes256-sha256
set src-subnet 10.1.0.0/24
set dst-subnet 10.2.0.0/24
next
end
config router static
edit 1
set dst 10.2.0.0/24
set device "to-Br-pri"
next
end
config firewall policy
edit 1
set name "HQ-to-Branch"
set srcintf port1
set dstintf "to-Br-pri"
set srcaddr HQ-LAN
set dstaddr Branch-LAN
set service ALL
set action accept
next
end`,
    env: { peers: { '198.51.100.5': peer, '198.51.100.99': peer } },
    checks: [
      { id: 'pri', label: 'The primary tunnel carries traffic while wan1 is up', test: (s) => via(s, 'to-Br-pri') && Boolean(s.ipsec('to-Br-bak').config) },
      { id: 'standby', label: 'The backup monitors the primary and stays down', test: (s) => { const b = s.ipsec('to-Br-bak'); return b.exists !== false && Boolean(b.config) && (b.config.monitor || []).includes('to-Br-pri') && !b.up; } },
      { id: 'fail', label: 'With wan1 down, traffic moves to the backup tunnel', test: (s) => via(s, 'to-Br-bak', ['wan1']) },
      { id: 'distance', label: 'The backup route has distance 20', test: (s) => s.entries('router static').some((r) => r.device === 'to-Br-bak' && r.distance === 20) }
    ],
    hints: [
      'The backup is a normal phase 1 and phase 2, plus set monitor.',
      'Two routes to the branch with different distances give the failover order.',
      'A policy can list more than one outgoing interface.'
    ],
    solution: `config vpn ipsec phase1-interface
edit "to-Br-bak"
set interface wan2
set peertype any
set remote-gw 198.51.100.99
set proposal aes256-sha256
set psksecret "Lab-Psk-2026"
set monitor "to-Br-pri"
next
end
config vpn ipsec phase2-interface
edit "to-Br-bak-p2"
set phase1name "to-Br-bak"
set proposal aes256-sha256
set src-subnet 10.1.0.0/24
set dst-subnet 10.2.0.0/24
next
end
config router static
edit 2
set dst 10.2.0.0/24
set device "to-Br-bak"
set distance 20
next
end
config firewall policy
edit 1
append dstintf "to-Br-bak"
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
