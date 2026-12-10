(function (root) {
  'use strict';

  const inbound = (severity) => ({ src: '198.51.100.66', dst: '10.90.0.10', proto: 6, sport: 57000, dport: 80, inIf: 'wan1', attack: severity ? { name: `sample ${severity} exploit`, severity } : undefined });
  const outbound = (app) => ({ src: '10.90.0.25', dst: '198.51.100.99', proto: 6, sport: 57001, dport: 80, inIf: 'port1', app });
  const genai = outbound({ name: 'sample GenAI chat', category: 36 });
  const other = outbound({ name: 'sample business app', category: 25 });

  const LAB = {
    id: 'ips-app-control',
    code: 'LAB-011',
    title: 'Protect a server with IPS and control GenAI applications',
    domain: 'Content inspection',
    difficulty: 3,
    fortiosVersion: '8.0',
    hostname: 'FGT-DC',
    objective: 'Stop serious attacks against the published server and block GenAI applications for users.',
    topology: ['Internet -- wan1', 'FGT-DC -- port1 -- 10.90.0.0/24 (server 10.90.0.10, users)', 'Application category 36 is GenAI'],
    requirements: [
      'Create an IPS sensor named Server-IPS that blocks high and critical severity signatures.',
      'Apply it to policy 1 (internet to server).',
      'Create an application list named User-Apps that blocks category 36.',
      'Apply it to policy 2 (users to internet). Other applications must keep working.'
    ],
    traffic: [
      { id: 'high', label: 'Inbound high severity attack', packet: inbound('high') },
      { id: 'normal', label: 'Inbound normal request', packet: inbound() },
      { id: 'genai', label: 'User opens a GenAI application', packet: genai },
      { id: 'other', label: 'User opens another application', packet: other }
    ],
    links: [],
    verify: ['show ips sensor', 'show application list', 'show firewall policy'],
    initialConfig: `config system interface
edit port1
set ip 10.90.0.1/24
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
config firewall address
edit Web-Server
set subnet 10.90.0.10/32
next
end
config firewall policy
edit 1
set name "Internet-to-Server"
set srcintf wan1
set dstintf port1
set srcaddr all
set dstaddr Web-Server
set service HTTP
set action accept
next
edit 2
set name "Users-out"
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
      { id: 'attacks', label: 'High and critical attacks against the server are stopped', test: (s) => ['high', 'critical'].every((v) => { const t = s.trace(inbound(v)); return Boolean(t.blocked) && t.blocked.by === 'ips'; }) },
      { id: 'normal', label: 'Normal requests still reach the server', test: (s) => s.trace(inbound()).allowed && Boolean(s.trace(inbound('critical')).blocked) },
      { id: 'genai', label: 'GenAI applications are blocked', test: (s) => { const t = s.trace(genai); return Boolean(t.blocked) && t.blocked.by === 'appctrl'; } },
      { id: 'other', label: 'Other applications still work', test: (s) => s.trace(other).allowed && Boolean(s.trace(genai).blocked) }
    ],
    hints: [
      'Both profiles hold their rules in a nested table named entries.',
      'IPS entries filter signatures by severity; the action must be set to block.',
      'Each policy needs utm-status enable plus ips-sensor or application-list.'
    ],
    solution: `config ips sensor
edit "Server-IPS"
config entries
edit 1
set severity high critical
set status enable
set action block
next
end
next
end
config application list
edit "User-Apps"
config entries
edit 1
set category 36
set action block
next
end
next
end
config firewall policy
edit 1
set utm-status enable
set ips-sensor "Server-IPS"
next
edit 2
set utm-status enable
set application-list "User-Apps"
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
