(function (root) {
  'use strict';

  const { ticket, out, DOCS, SHEET } = root.FGT_TICKETS || require('./helpers.js');
  const SRC = `${DOCS}194558/conserve-mode`;

  const SCENARIO = ticket({
    id: 'conserve-mode',
    ticketCode: 'TKT-005',
    title: 'New downloads fail every afternoon while open sessions keep working',
    category: 'Resources',
    difficulty: 2,
    estimatedMinutes: 8,
    prompt: 'FGT-EDGE # ',
    reportedAt: '14:40',
    impact: 'Users cannot start new web downloads through the antivirus policy',
    symptom: 'Since about 14:00 new downloads through policy 3 (proxy-based antivirus) fail. Sessions that were already open continue. The policy and routes were not changed.',
    nodes: [
      ['pc', 'User-PC', 'host', '10.0.1.20/24', 'LAN'],
      ['fgt', 'FGT-EDGE', 'firewall', 'port2: 10.0.1.1 | port1: 203.0.113.10', 'Proxy AV on policy 3'],
      ['web', 'Web server', 'server', '198.51.100.80', 'Internet']
    ],
    links: ['port2', 'port1'],
    traffic: [{ id: 'download', label: 'User-PC (10.0.1.20) -> 198.51.100.80 TCP/80 new download', packet: { src: '10.0.1.20', dst: '198.51.100.80', proto: 6, sport: 50110, dport: 80 } }],
    outputs: {
      'hardware.conserve': out('adapted', SRC, [
        ['memory conserve mode:                        on', 'cm-on'],
        'total RAM:                                          997 MB',
        'memory used:                                        885 MB   88% of total RAM',
        'memory freeable:                                     41 MB    4% of total RAM',
        'memory used + freeable threshold extreme:           947 MB   95% of total RAM',
        ['memory used threshold red:                          877 MB   88% of total RAM', 'cm-red'],
        'memory used threshold green:                        817 MB   82% of total RAM'
      ]),
      'debug.crashlog.read': out('adapted', SRC, [
        ['1: 2026-12-04 14:02:36 service=kernel conserve=on total="997 MB" used="882 MB" red="877 MB"', 'cm-log'],
        ['2: 2026-12-04 14:02:36 green="817 MB" msg="Kernel enters memory conserve mode"', 'cm-log']
      ]),
      'show.system.global': out('synthetic', SRC, [
        'config system global',
        '    set hostname "FGT-EDGE"',
        ['    set av-failopen off', 'cm-failopen'],
        'end'
      ]),
      'get.system.perf': out('synthetic', SHEET, ['CPU states: 3% user 4% system 0% nice 93% idle', 'Memory: 1020928k total, 906240k used (88.8%), 72192k free (7.1%)', 'Average sessions: 1840 sessions in 1 minute']),
      'sys.top': out('synthetic', SHEET, ['Run Time:  12 days, 3 hours and 11 minutes', 'wad        1822      S       0.9    31.4', 'scanunitd   188      S <     0.4    12.2']),
      'show.firewall.policy': out('synthetic', SRC, ['config firewall policy', '    edit 3', '        set srcintf "port2"', '        set dstintf "port1"', '        set action accept', '        set inspection-mode proxy', '        set utm-status enable', '        set av-profile "default"', '        set nat enable', '    next', 'end'])
    },
    rootCause: {
      category: 'resources',
      semanticKeys: ['cm-on', 'cm-log', 'cm-failopen'],
      summary: 'The unit is in memory conserve mode (memory used reached the 88% red threshold). With av-failopen set to off, new sessions that need the antivirus proxy are blocked while active sessions continue.',
      fix: 'Find and relieve the memory consumer (diagnose sys top). Decide the policy for proxy inspection during conserve mode: config system global, set av-failopen pass keeps traffic flowing without scanning; off keeps security and blocks. The unit leaves conserve mode below the green threshold (82%).',
      provenance: 'docs',
      sourceUrl: SRC
    },
    keyLineSemanticKeys: ['cm-red'],
    pipelineType: 'control',
    failingHopId: 'fgt',
    stages: [
      ['memory', 'Memory usage', 'passed', 'Memory used climbed to 88% of total RAM.'],
      ['conserve', 'Conserve mode', 'fault', 'The red threshold was reached, so the kernel entered conserve mode.'],
      ['failopen', 'AV fail-open policy', 'drop', 'av-failopen off blocks new sessions that need the antivirus proxy.']
    ],
    hints: [
      'Policy and routing did not change and old sessions work. Check the health of the unit itself.',
      'Run diagnose hardware sysinfo conserve, diagnose debug crashlog read and show system global.',
      'Look at the conserve mode state and at what av-failopen tells the unit to do while in it.'
    ],
    decodes: {
      'cm-on': ['memory conserve mode: on', 'Conserve mode state of the unit.', 'The unit is in conserve mode now, so inspection behaviour changes.', 'memory conserve mode: off', 'docs', SRC],
      'cm-red': ['memory used threshold red: 877 MB 88% of total RAM', 'The threshold at which conserve mode starts.', 'Default red threshold is 88%. Raising it only hides the memory problem.', 'Memory used well below this value.', 'docs', SRC, 'This is the configured threshold, not the proof that the unit crossed it or what it does afterwards.'],
      'cm-log': ['msg="Kernel enters memory conserve mode"', 'Crash log entry written by the kernel.', 'Records when conserve mode began, matching the time users first complained.', 'No conserve entries in the crash log.', 'docs', SRC],
      'cm-failopen': ['set av-failopen off', 'What the antivirus proxy does when memory is short.', 'off stops traffic that needs the antivirus proxy: new sessions are blocked and active ones continue.', 'set av-failopen pass (traffic continues without scanning).', 'docs', SRC]
    },
    steps: [
      ['get system performance status', 'Check CPU and memory before looking at policy.'],
      ['diagnose hardware sysinfo conserve', 'Confirm whether the unit is in conserve mode.'],
      ['diagnose debug crashlog read', 'See when conserve mode started.'],
      ['show system global', 'Check the antivirus fail-open setting.']
    ],
    interview: {
      modelAnswer: 'Because existing sessions work and only new inspected sessions fail, I check unit health first. get system performance status shows high memory, diagnose hardware sysinfo conserve shows conserve mode on at the 88% red threshold, and the crash log shows when it started. av-failopen is off, so new sessions needing the antivirus proxy are blocked. I would find the memory consumer with diagnose sys top, agree with the owner whether to pass or block during conserve mode, and confirm the unit leaves conserve mode below 82%.',
      selfCheckPoints: ['Checked memory and conserve state', 'Explained the red, green and extreme thresholds', 'Linked av-failopen off to blocked new sessions', 'Named the security trade-off of pass'],
      followUps: ['What does av-failopen one-shot do?', 'Which setting controls flow-based inspection in conserve mode?']
    }
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = SCENARIO;
})(typeof window !== 'undefined' ? window : globalThis);
