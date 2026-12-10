(function (root) {
  'use strict';

  const packet = (virus) => ({ src: '10.80.0.25', dst: '198.51.100.90', proto: 6, sport: 56000, dport: 80, inIf: 'port1', virus });
  const infected = packet('EICAR test file');
  const clean = packet(undefined);

  const LAB = {
    id: 'antivirus',
    code: 'LAB-010',
    title: 'Fix an antivirus profile that scans nothing',
    domain: 'Content inspection',
    difficulty: 2,
    fortiosVersion: '8.0',
    hostname: 'FGT-OFFICE',
    objective: 'Infected HTTP downloads must be blocked on the flow-based internet policy.',
    topology: ['Office 10.80.0.0/24 -- port1', 'FGT-OFFICE -- wan1 -- internet'],
    requirements: [
      'Reuse the profile Office-AV and make it usable on a flow-based policy.',
      'Block infected files in HTTP.',
      'Apply the profile to the internet policy. Keep the policy in flow mode.',
      'Clean downloads must keep working.'
    ],
    traffic: [
      { id: 'eicar', label: 'HTTP download of the EICAR test file', packet: infected },
      { id: 'clean', label: 'HTTP download of a clean file', packet: clean }
    ],
    links: [],
    verify: ['show antivirus profile', 'show firewall policy'],
    initialConfig: `config system interface
edit port1
set ip 10.80.0.1/24
next
edit wan1
set ip 203.0.113.10/24
next
end
config router static
edit 1
set gateway 203.0.113.1
set device wan1
next
end
config antivirus profile
edit "Office-AV"
set feature-set proxy
next
end
config firewall policy
edit 1
set name "Office-out"
set srcintf port1
set dstintf wan1
set srcaddr all
set dstaddr all
set service ALL
set action accept
set nat enable
next
end`,
    checks: [
      { id: 'block', label: 'The infected download is blocked by antivirus', test: (s) => { const t = s.trace(infected); return Boolean(t.blocked) && t.blocked.by === 'antivirus'; } },
      { id: 'clean', label: 'Clean downloads still work, and infected ones are stopped', test: (s) => s.trace(clean).allowed && Boolean(s.trace(infected).blocked) },
      { id: 'flow', label: 'Policy and profile are both flow-based', test: (s) => { const p = s.trace(clean).policy; return Boolean(p) && p['inspection-mode'] === 'flow' && p['av-profile'] === 'Office-AV' && s.entries('antivirus profile').some((a) => a.id === 'Office-AV' && a['feature-set'] === 'flow'); } }
    ],
    hints: [
      'Compare the feature set of the profile with the inspection mode of the policy.',
      'Scanning is switched on per protocol: config http, then set av-scan.',
      'The policy needs utm-status enable and av-profile.'
    ],
    solution: `config antivirus profile
edit "Office-AV"
set feature-set flow
config http
set av-scan block
end
next
end
config firewall policy
edit 1
set utm-status enable
set av-profile "Office-AV"
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
