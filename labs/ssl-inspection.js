(function (root) {
  'use strict';

  const packet = (url, virus) => ({ src: '10.95.0.25', dst: '198.51.100.120', proto: 6, sport: 58000, dport: 443, inIf: 'port1', url, virus });
  const infected = packet('files.example.net/tool.zip', 'EICAR test file');
  const upload = packet('share.example.net/upload', undefined);
  const clean = packet('share.example.net/read', undefined);

  const LAB = {
    id: 'ssl-inspection',
    code: 'LAB-012',
    title: 'Inspect inside HTTPS with a deep inspection profile',
    domain: 'Content inspection',
    difficulty: 3,
    fortiosVersion: '8.0',
    hostname: 'FGT-OFFICE',
    objective: 'The security profiles are already attached, yet threats inside HTTPS get through. Fix the inspection depth.',
    topology: ['Office 10.95.0.0/24 -- port1', 'FGT-OFFICE -- wan1 -- internet', 'Clients already trust the Fortinet_CA_SSL certificate'],
    requirements: [
      'Create an SSL/SSH inspection profile named Office-Deep with HTTPS set to deep inspection, signing with Fortinet_CA_SSL.',
      'Apply it to the internet policy.',
      'Infected HTTPS downloads and the blocked upload page must then be stopped, while other pages keep working.'
    ],
    traffic: [
      { id: 'eicar', label: 'HTTPS download of the EICAR test file', packet: infected },
      { id: 'upload', label: 'HTTPS share.example.net/upload', packet: upload },
      { id: 'clean', label: 'HTTPS share.example.net/read', packet: clean }
    ],
    links: [],
    verify: ['show firewall ssl-ssh-profile', 'show firewall policy', 'show webfilter urlfilter'],
    initialConfig: `config system interface
edit port1
set ip 10.95.0.1/24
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
config webfilter urlfilter
edit 1
config entries
edit 1
set url "share.example.net/upload"
set action block
next
end
next
end
config webfilter profile
edit "Office-WF"
config web
set urlfilter-table 1
end
next
end
config antivirus profile
edit "Office-AV"
config http
set av-scan block
end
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
set utm-status enable
set webfilter-profile "Office-WF"
set av-profile "Office-AV"
set ssl-ssh-profile certificate-inspection
next
end`,
    checks: [
      { id: 'profile', label: 'Office-Deep performs deep inspection on HTTPS', test: (s) => s.entries('firewall ssl-ssh-profile').some((p) => p.id === 'Office-Deep' && p.https.status === 'deep-inspection' && p.caname === 'Fortinet_CA_SSL') },
      { id: 'virus', label: 'The infected HTTPS download is blocked', test: (s) => { const t = s.trace(infected); return Boolean(t.blocked) && t.blocked.by === 'antivirus'; } },
      { id: 'url', label: 'The upload page is blocked', test: (s) => { const t = s.trace(upload); return Boolean(t.blocked) && t.blocked.by === 'webfilter'; } },
      { id: 'clean', label: 'Other HTTPS pages still work through Office-Deep', test: (s) => { const t = s.trace(clean); return t.allowed && t.policy['ssl-ssh-profile'] === 'Office-Deep'; } }
    ],
    hints: [
      'Certificate inspection shows the server name only, not the path or the file.',
      'The HTTPS setting is a sub-object of the SSL/SSH profile: config https.',
      'Attach the profile with set ssl-ssh-profile in the policy.'
    ],
    solution: `config firewall ssl-ssh-profile
edit "Office-Deep"
set caname "Fortinet_CA_SSL"
config https
set status deep-inspection
end
next
end
config firewall policy
edit 1
set ssl-ssh-profile "Office-Deep"
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
