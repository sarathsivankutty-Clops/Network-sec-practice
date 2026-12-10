(function (root) {
  'use strict';

  const packet = { src: '10.96.0.25', dst: '8.8.8.8', proto: 6, sport: 59000, dport: 443, inIf: 'port1' };

  const LAB = {
    id: 'fortianalyzer-logging',
    code: 'LAB-013',
    title: 'Send logs to FortiAnalyzer',
    domain: 'Deployment and system configuration',
    difficulty: 1,
    fortiosVersion: '8.0',
    hostname: 'FGT-HQ',
    objective: 'Record every internet session and deliver the logs to FortiAnalyzer as they happen.',
    topology: ['LAN 10.96.0.0/24 -- port1', 'FGT-HQ -- wan1 -- internet', 'FortiAnalyzer 10.50.0.5 (reachable on port2)'],
    requirements: [
      'Enable FortiAnalyzer logging to 10.50.0.5.',
      'Upload in real time, with reliable delivery and the high encryption level.',
      'Log all sessions on the internet policy.'
    ],
    traffic: [{ id: 'web', label: '10.96.0.25 -> 8.8.8.8 TCP/443', packet }],
    links: [],
    verify: ['execute log fortianalyzer test-connectivity', 'show log fortianalyzer setting', 'show firewall policy'],
    initialConfig: `config system interface
edit port1
set ip 10.96.0.1/24
next
edit port2
set ip 10.50.0.1/24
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
set name "LAN-out"
set srcintf port1
set dstintf wan1
set srcaddr all
set dstaddr all
set service ALL
set action accept
set nat enable
next
end`,
    env: { faz: { ip: '10.50.0.5' } },
    checks: [
      { id: 'faz', label: 'FortiAnalyzer logging is enabled and reaches 10.50.0.5', test: (s) => s.faz().ok },
      { id: 'delivery', label: 'Real-time, reliable, high-encryption delivery', test: (s) => { const c = s.faz().config; return s.faz().ok && c['upload-option'] === 'realtime' && c.reliable === 'enable' && c['enc-algorithm'] === 'high'; } },
      { id: 'all', label: 'All internet sessions are logged', test: (s) => { const t = s.trace(packet); return t.allowed && t.policy.logtraffic === 'all'; } }
    ],
    hints: [
      'The connection is configured under config log fortianalyzer setting.',
      'Delivery behaviour is set with upload-option and reliable.',
      'The policy default logs security events only.'
    ],
    solution: `config log fortianalyzer setting
set status enable
set server "10.50.0.5"
set upload-option realtime
set reliable enable
set enc-algorithm high
end
config firewall policy
edit 1
set logtraffic all
next
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
