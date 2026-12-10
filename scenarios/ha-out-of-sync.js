(function (root) {
  'use strict';

  const { ticket, out, DOCS, SHEET } = root.FGT_TICKETS || require('./helpers.js');
  const SRC = `${DOCS}63913/check-ha-synchronization-status`;

  const SCENARIO = ticket({
    id: 'ha-out-of-sync',
    ticketCode: 'TKT-006',
    title: 'Monitoring raises a cluster warning after a maintenance window',
    category: 'HA',
    difficulty: 2,
    estimatedMinutes: 10,
    prompt: 'FGT-A # ',
    reportedAt: '08:15',
    impact: 'A failover now could bring up a unit with an old configuration',
    symptom: 'The HA A-P pair FGT-A / FGT-B still passes traffic, but monitoring flags the cluster after last night\'s work. Decide what is wrong before anyone tests a failover.',
    nodes: [
      ['fgta', 'FGT-A', 'firewall', 'FGVMXXXX00000007', 'HA member'],
      ['fgtb', 'FGT-B', 'firewall', 'FGVMXXXX00000008', 'HA member']
    ],
    links: ['port4 heartbeat'],
    traffic: [{ id: 'monitor', label: 'Any user flow through the cluster', packet: { src: '10.0.1.20', dst: '198.51.100.80', proto: 6, sport: 50210, dport: 443 } }],
    outputs: {
      'get.system.ha': out('adapted', SRC, [
        'HA Health Status: OK',
        'Model: FortiGate-VM64-HV',
        'Mode: HA A-P',
        'Group Name: docs',
        'Group ID: 7',
        'ses_pickup: disable',
        ['override: disable', 'ha-override'],
        'Configuration Status:',
        ['    FGVMXXXX00000007(updated 5 seconds ago): in-sync', 'ha-insync'],
        'FGVMXXXX00000007 chksum dump: 93 e1 51 4f f4 05 09 d6 ff 31 41 26 66 55 57 74',
        ['    FGVMXXXX00000008(updated 4 seconds ago): out-of-sync', 'ha-oos'],
        'FGVMXXXX00000008 chksum dump: 82 9b 70 77 88 01 e7 0a 21 ba c5 72 fc 9f 6d da',
        'HBDEV stats:',
        ['    port4: physical/10000full, up, rx-bytes/packets/dropped/errors=105722696/253867/0/0, tx=94453091/232594/0/0', 'ha-hb'],
        'number of member: 2',
        'Primary: FGVMXXXX00000007, HA operating index = 0',
        'Secondary: FGVMXXXX00000008, HA operating index = 1'
      ]),
      'sys.ha.checksum': out('synthetic', SHEET, [
        '================== FGVMXXXX00000007 ==================',
        'is_manage_primary()=1, is_root_primary()=1',
        'debugzone',
        'global: 5b 0c 61 d4 2a 9e 11 7f 80 3c 4e aa 19 d2 65 b0',
        ['root: 9f 33 c8 12 6d 4b a0 55 e1 7c 08 b9 f4 2e 91 6a', 'ha-sum-primary'],
        'all: 93 e1 51 4f f4 05 09 d6 ff 31 41 26 66 55 57 74',
        '================== FGVMXXXX00000008 ==================',
        'is_manage_primary()=0, is_root_primary()=0',
        'debugzone',
        'global: 5b 0c 61 d4 2a 9e 11 7f 80 3c 4e aa 19 d2 65 b0',
        ['root: 17 e5 40 9b 02 cc 7d 38 a6 51 ef 04 8a b3 2d c9', 'ha-sum-secondary'],
        'all: 82 9b 70 77 88 01 e7 0a 21 ba c5 72 fc 9f 6d da'
      ]),
      'get.system.status': out('synthetic', SRC, ['Version: FortiGate-VM64-HV v8.0.2', 'Serial-Number: FGVMXXXX00000007', 'Current HA mode: a-p, primary']),
      'show.system.ha': out('synthetic', SRC, ['config system ha', '    set group-id 7', '    set group-name "docs"', '    set mode a-p', '    set hbdev "port4" 0', 'end'])
    },
    rootCause: {
      category: 'ha',
      semanticKeys: ['ha-oos', 'ha-sum-secondary'],
      summary: 'The heartbeat is up and the cluster has two members, but the secondary is out-of-sync: its root VDOM checksum differs from the primary while the global checksum matches.',
      fix: 'Compare diagnose sys ha checksum show root on both units, run diagnose sys ha checksum recalculate, then execute ha synchronize start. Recheck get system ha status until both members show in-sync before any failover test.',
      provenance: 'adapted',
      sourceUrl: SRC
    },
    keyLineSemanticKeys: ['ha-hb', 'ha-insync', 'ha-sum-primary'],
    pipelineType: 'control',
    failingHopId: 'fgtb',
    stages: [
      ['heartbeat', 'Heartbeat', 'passed', 'port4 is up with no errors or drops.'],
      ['members', 'Cluster membership', 'passed', 'Two members, one primary and one secondary.'],
      ['config', 'Configuration sync', 'fault', 'The secondary root VDOM checksum does not match.']
    ],
    hints: [
      'Traffic passes, so start with the state of the cluster itself.',
      'Run get system ha status and diagnose sys ha checksum cluster.',
      'Read the Configuration Status block, then find which checksum scope differs.'
    ],
    decodes: {
      'ha-oos': ['FGVMXXXX00000008(updated 4 seconds ago): out-of-sync', 'Synchronization state reported for one member.', 'The secondary configuration differs from the primary. A failover could change behaviour.', 'in-sync on every member.', 'docs', SRC],
      'ha-insync': ['FGVMXXXX00000007(updated 5 seconds ago): in-sync', 'Synchronization state of the first listed member.', 'The primary is the reference, so it reports in-sync.', 'in-sync', 'docs', SRC, 'That member reports in-sync. Look at the other one.'],
      'ha-hb': ['port4: physical/10000full, up, ... dropped/errors=0/0', 'Heartbeat interface counters.', 'The heartbeat link is healthy, so this is not a split cluster.', 'up with no errors.', 'docs', SRC, 'The heartbeat is healthy. The problem is not the link.'],
      'ha-override': ['override: disable', 'Primary selection override setting.', 'Override affects primary selection, not configuration sync.', 'Either value is valid.', 'docs', SRC, 'Override changes how the primary is chosen, not whether configuration matches.'],
      'ha-sum-primary': ['root: 9f 33 c8 12 ...', 'VDOM checksum in the first member block.', 'Reference checksum from the primary.', 'The same value on all members.', 'synthetic', SHEET, 'Compare this with the same scope on the other member.'],
      'ha-sum-secondary': ['root: 17 e5 40 9b ...', 'Checksum of one VDOM configuration.', 'This differs from the primary root checksum, so the difference is inside VDOM root.', 'Identical to the primary root checksum.', 'synthetic', SHEET]
    },
    steps: [
      ['get system ha status', 'Check heartbeat, membership and configuration status.'],
      ['diagnose sys ha checksum cluster', 'Find which scope differs between members.']
    ],
    interview: {
      modelAnswer: 'I run get system ha status first: the heartbeat is up, both members are present, but the secondary is out-of-sync. diagnose sys ha checksum cluster shows global matches and root differs, so the difference is in the root VDOM. I would compare the detailed checksum on both units, recalculate checksums, start a manual synchronization and wait for in-sync before any failover.',
      selfCheckPoints: ['Ruled out the heartbeat', 'Identified the out-of-sync member', 'Narrowed it to a VDOM with checksums', 'Avoided failover until in-sync'],
      followUps: ['In what order does HA choose a primary with override disabled?', 'What does session pickup change during a failover?']
    }
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = SCENARIO;
})(typeof window !== 'undefined' ? window : globalThis);
