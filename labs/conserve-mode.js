(function (root) {
  'use strict';

  const LAB = {
    id: 'conserve-mode',
    code: 'LAB-015',
    title: 'Restore conserve mode thresholds',
    domain: 'Deployment and system configuration',
    difficulty: 2,
    fortiosVersion: '8.0',
    hostname: 'FGT-EDGE',
    objective: 'The unit sits in conserve mode at a normal memory load because someone changed the thresholds. Restore them and decide how it behaves when memory really runs short.',
    topology: ['FGT-EDGE -- memory use steady at 80%'],
    requirements: [
      'Return the red, green and extreme memory thresholds to 88, 82 and 95 percent.',
      'In conserve mode, the unit must not pass traffic that antivirus cannot scan (av-failopen off).',
      'IPS must not fail open.'
    ],
    traffic: [],
    links: [],
    verify: ['diagnose hardware sysinfo conserve', 'show system global', 'show ips global'],
    initialConfig: `config system global
set memory-use-threshold-red 75
set memory-use-threshold-green 70
set memory-use-threshold-extreme 90
end
config ips global
set fail-open enable
end`,
    env: { memoryUsed: 80, inConserve: true },
    checks: [
      { id: 'thresholds', label: 'Thresholds are 88 red, 82 green and 95 extreme', test: (s) => { const c = s.conserve(); return c.red === 88 && c.green === 82 && c.extreme === 95; } },
      { id: 'out', label: 'The unit is out of conserve mode', test: (s) => !s.conserve().active },
      { id: 'av', label: 'Antivirus does not fail open', test: (s) => s.conserve().avFailopen === 'off' },
      { id: 'ips', label: 'IPS does not fail open', test: (s) => s.conserve().ipsFailopen === 'disable' }
    ],
    hints: [
      'The thresholds and av-failopen are under config system global.',
      'unset returns a setting to its default.',
      'IPS has its own setting under config ips global.'
    ],
    solution: `config system global
unset memory-use-threshold-red
unset memory-use-threshold-green
unset memory-use-threshold-extreme
set av-failopen off
end
config ips global
set fail-open disable
end`
  };

  root.FGT_LABS = root.FGT_LABS || [];
  root.FGT_LABS.push(LAB);
  if (typeof module !== 'undefined' && module.exports) module.exports = LAB;
})(typeof window !== 'undefined' ? window : globalThis);
