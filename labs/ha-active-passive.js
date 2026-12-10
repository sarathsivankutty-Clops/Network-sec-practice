(function (root) {
  'use strict';

  const LAB = {
    id: 'ha-active-passive',
    code: 'LAB-005',
    title: 'Join an active-passive HA cluster as primary',
    domain: 'Deployment and system configuration',
    difficulty: 2,
    fortiosVersion: '8.0',
    hostname: 'FGT-DC1',
    objective: 'Cluster this unit with its already configured peer and make this unit the primary.',
    topology: [
      'FGT-DC1 (this unit)      FGT-DC2 (peer, priority 128)',
      '  port3  ===== heartbeat =====  port3',
      '  wan1 / port1                  wan1 / port1',
      'Peer settings: active-passive, group-id 10, group-name DC-HA,',
      'password HaSecret-2026, heartbeat on port3'
    ],
    requirements: [
      'Configure active-passive mode with the same group id, group name, password and heartbeat interface as the peer.',
      'Make this unit the primary even after a reboot: priority 200 and override enabled.',
      'Synchronize sessions so failover keeps them.',
      'Monitor wan1 so the peer takes over if that link fails.'
    ],
    traffic: [],
    links: ['wan1', 'port3'],
    verify: ['get system ha status', 'show system ha'],
    initialConfig: `config system interface
edit port1
set ip 10.60.0.1/24
next
edit wan1
set ip 203.0.113.10/24
next
edit port3
next
end`,
    env: { haPeer: { mode: 'a-p', groupId: 10, groupName: 'DC-HA', password: 'HaSecret-2026', hbdev: 'port3', priority: 128 } },
    checks: [
      { id: 'formed', label: 'The cluster forms with the peer', test: (s) => s.ha().formed },
      { id: 'primary', label: 'This unit is primary by priority, with override enabled', test: (s) => s.ha().primary === 'local' && s.object('system ha').override === 'enable' && s.object('system ha').priority === 200 },
      { id: 'sessions', label: 'Session pickup is enabled', test: (s) => s.ha().formed && s.object('system ha')['session-pickup'] === 'enable' },
      { id: 'monitor', label: 'Losing wan1 moves the primary role to the peer', test: (s) => s.ha().primary === 'local' && s.ha(['wan1']).primary === 'peer' }
    ],
    hints: [
      'Everything lives in one object: config system ha.',
      'All cluster settings must match the peer exactly, including the password.',
      'Interface monitoring uses set monitor.'
    ],
    solution: `config system ha
set group-id 10
set group-name "DC-HA"
set mode a-p
set password "HaSecret-2026"
set hbdev port3 50
set priority 200
set override enable
set session-pickup enable
set monitor wan1
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
