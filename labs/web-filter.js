(function (root) {
  'use strict';

  const packet = (url, dport) => ({ src: '10.70.0.25', dst: '198.51.100.80', proto: 6, sport: 55000, dport, inIf: 'port1', url });
  const bad = packet('www.gambling.example/play', 80);
  const badTls = packet('www.gambling.example/play', 443);
  const video = packet('news.example.com/video', 80);
  const news = packet('news.example.com/world', 80);

  const LAB = {
    id: 'web-filter',
    code: 'LAB-009',
    title: 'Block sites with a URL filter',
    domain: 'Content inspection',
    difficulty: 2,
    fortiosVersion: '8.0',
    hostname: 'FGT-SCHOOL',
    objective: 'Block a gambling domain everywhere and one section of a news site, without blocking the rest.',
    topology: ['Students 10.70.0.0/24 -- port1', 'FGT-SCHOOL -- wan1 -- internet'],
    requirements: [
      'Create URL filter table 10 that blocks the wildcard *.gambling.example.',
      'In the same table, block the simple URL news.example.com/video.',
      'Create a flow-based web filter profile named School-WF that uses table 10.',
      'Apply it to the internet policy with UTM enabled, using certificate inspection.'
    ],
    traffic: [
      { id: 'bad', label: 'HTTP www.gambling.example/play', packet: bad },
      { id: 'badtls', label: 'HTTPS www.gambling.example/play', packet: badTls },
      { id: 'video', label: 'HTTP news.example.com/video', packet: video },
      { id: 'news', label: 'HTTP news.example.com/world', packet: news }
    ],
    links: [],
    verify: ['show webfilter urlfilter', 'show webfilter profile', 'show firewall policy'],
    initialConfig: `config system interface
edit port1
set ip 10.70.0.1/24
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
config firewall policy
edit 1
set name "Students-out"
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
      { id: 'domain', label: 'The gambling domain is blocked over HTTP and HTTPS', test: (s) => [bad, badTls].every((p) => { const t = s.trace(p); return Boolean(t.blocked) && t.blocked.by === 'webfilter'; }) },
      { id: 'path', label: 'The video section is blocked', test: (s) => Boolean(s.trace(video).blocked) },
      { id: 'rest', label: 'The rest of the news site still works', test: (s) => s.trace(news).allowed && Boolean(s.trace(video).blocked) },
      { id: 'cert', label: 'School-WF is applied to the policy with certificate inspection', test: (s) => { const p = s.trace(news).policy; return Boolean(p) && p['webfilter-profile'] === 'School-WF' && p['utm-status'] === 'enable' && s.sslMode(p) === 'certificate'; } }
    ],
    hints: [
      'A URL filter entry has a default action of exempt. Blocking needs the action set explicitly.',
      'The profile points at the table with config web, then set urlfilter-table.',
      'The policy needs utm-status enable before profiles take effect.'
    ],
    solution: `config webfilter urlfilter
edit 10
set name "School-list"
config entries
edit 1
set url "*.gambling.example"
set type wildcard
set action block
next
edit 2
set url "news.example.com/video"
set type simple
set action block
next
end
next
end
config webfilter profile
edit "School-WF"
set feature-set flow
config web
set urlfilter-table 10
end
next
end
config firewall policy
edit 1
set utm-status enable
set webfilter-profile "School-WF"
set ssl-ssh-profile certificate-inspection
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
