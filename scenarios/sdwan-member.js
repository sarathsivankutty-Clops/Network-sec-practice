(function (root) {
  'use strict';

  const { ticket, out, DOCS } = root.FGT_TICKETS || require('./helpers.js');
  const DIAG = `${DOCS}818746/sd-wan-related-diagnose-commands`;
  const SNIFF = `${DOCS}680228/performing-a-sniffer-trace-or-packet-capture`;
  const PROBE = [
    ['1.204511 wan2 out arp who-has 198.51.100.254 tell 198.51.100.10', 'sw-arp'],
    ['2.204630 wan2 out arp who-has 198.51.100.254 tell 198.51.100.10', 'sw-arp']
  ];

  const SCENARIO = ticket({
    id: 'sdwan-member',
    ticketCode: 'TKT-007',
    title: 'Users stay on the slow circuit although the new circuit is connected',
    category: 'SD-WAN',
    difficulty: 3,
    estimatedMinutes: 12,
    prompt: 'FGT-BR # ',
    reportedAt: '09:05',
    impact: 'Branch users run on the backup circuit only',
    symptom: 'The SD-WAN rule should prefer wan2, the new fibre circuit. Traffic from 10.0.5.30 to 203.0.113.50 leaves through wan1. The wan2 cable is connected and the interface is up.',
    nodes: [
      ['pc', 'Branch-PC', 'host', '10.0.5.30/24', 'LAN'],
      ['fgt', 'FGT-BR', 'firewall', 'wan1: 192.0.2.10 | wan2: 198.51.100.10/24', 'SD-WAN virtual-wan-link'],
      ['isp', 'ISP routers', 'router', 'wan1 gw 192.0.2.1 | wan2 gw 198.51.100.1', 'Two providers'],
      ['app', 'App server', 'server', '203.0.113.50', 'TCP/443']
    ],
    links: ['lan', 'wan1 / wan2', 'Internet'],
    traffic: [{ id: 'app', label: 'Branch-PC (10.0.5.30) -> App server (203.0.113.50) TCP/443', packet: { src: '10.0.5.30', dst: '203.0.113.50', proto: 6, sport: 51022, dport: 443 } }],
    snifferCaptures: [{
      interfaces: ['wan2'],
      hosts: ['198.51.100.254', '198.51.100.10'],
      protocols: ['arp'],
      ports: [],
      provenance: 'synthetic',
      sourceUrl: SNIFF,
      linesVerbose4: PROBE.map(([text, semanticKey]) => ({ text, semanticKey })),
      linesVerbose1: PROBE.map(([text, semanticKey]) => ({ text: text.replace(' wan2 out', ''), semanticKey }))
    }],
    outputs: {
      'sys.sdwan.health': out('adapted', DIAG, [
        'Health Check(ping):',
        ['Seq(1 wan1): state(alive), packet-loss(0.000%) latency(18.100), jitter(1.017) sla_map=0x0', 'sw-alive'],
        ['Seq(2 wan2): state(dead), packet-loss(100.000%) sla_map=0x0', 'sw-dead']
      ]),
      'sys.sdwan.member': out('adapted', DIAG, [
        'Member(1): interface: wan1, gateway: 192.0.2.1, priority: 0, weight: 0',
        ['Member(2): interface: wan2, gateway: 198.51.100.254, priority: 0, weight: 0', 'sw-member']
      ]),
      'sys.sdwan.service': out('adapted', DIAG, [
        'Service(1): Address Mode(IPV4) flags=0x200',
        '    Gen(1), TOS(0x0/0x0), Protocol(0: 1->65535), Mode(manual)',
        '    Members(2):',
        ['      1: Seq_num(1 wan1), alive, selected', 'sw-selected'],
        '      2: Seq_num(2 wan2), dead',
        '    Dst address(1):',
        '          203.0.113.0-203.0.113.255'
      ]),
      'show.system.sdwan': out('synthetic', `${DOCS}256518/configuring-sd-wan-in-the-cli`, [
        'config system sdwan', '    set status enable', '    config members',
        '        edit 1', '            set interface "wan1"', '            set gateway 192.0.2.1', '        next',
        '        edit 2', '            set interface "wan2"', ['            set gateway 198.51.100.254', 'sw-gateway'], '        next',
        '    end', 'end'
      ]),
      'get.system.interface': out('synthetic', DIAG, ['name: wan1 mode: static ip: 192.0.2.10 255.255.255.0 status: up', 'name: wan2 mode: static ip: 198.51.100.10 255.255.255.0 status: up'])
    },
    rootCause: {
      category: 'sdwan',
      semanticKeys: ['sw-gateway', 'sw-arp', 'sw-member'],
      summary: 'SD-WAN member 2 (wan2) has gateway 198.51.100.254, but the provider gateway is 198.51.100.1. ARP for the configured gateway is never answered, so the health check is dead and the rule uses wan1.',
      fix: 'config system sdwan, config members, edit 2, set gateway 198.51.100.1. Then confirm diagnose sys sdwan health-check shows wan2 alive and diagnose sys sdwan service4 selects it.',
      provenance: 'synthetic',
      sourceUrl: DIAG
    },
    keyLineSemanticKeys: ['sw-dead', 'sw-selected'],
    pipelineType: 'control',
    failingHopId: 'isp',
    stages: [
      ['link', 'Interface link', 'passed', 'wan2 is up.'],
      ['gateway', 'Member gateway', 'fault', 'ARP for 198.51.100.254 gets no reply.'],
      ['sla', 'Health check', 'drop', 'All probes on wan2 are lost, so the member is dead.'],
      ['rule', 'SD-WAN rule', 'not-reached', 'The rule only has wan1 left to select.']
    ],
    hints: [
      'An interface that is up can still be unusable for SD-WAN. Check what SD-WAN thinks of each member.',
      'Run diagnose sys sdwan health-check, diagnose sys sdwan member, show system sdwan and sniff wan2 for arp.',
      'Compare the gateway of the dead member with the provider gateway shown on the topology.'
    ],
    decodes: {
      'sw-dead': ['Seq(2 wan2): state(dead), packet-loss(100.000%)', 'Health check result for one member.', 'The effect: wan2 fails every probe, so SD-WAN will not use it.', 'state(alive), packet-loss(0.000%)', 'docs', DIAG, 'This shows that wan2 is dead, not why. Follow the probes.'],
      'sw-alive': ['Seq(1 wan1): state(alive)', 'Health check result for one member.', 'wan1 passes the health check.', 'state(alive)', 'docs', DIAG, 'wan1 is healthy.'],
      'sw-selected': ['1: Seq_num(1 wan1), alive, selected', 'Member order and selection inside an SD-WAN rule.', 'The rule picks wan1 because wan2 is dead.', 'The preferred member alive and selected.', 'docs', DIAG, 'The rule is behaving correctly for a dead preferred member.'],
      'sw-member': ['Member(2): interface: wan2, gateway: 198.51.100.254', 'Gateway used by an SD-WAN member.', 'Member 2 points at a gateway that does not exist on this segment.', 'gateway: 198.51.100.1', 'synthetic', DIAG],
      'sw-gateway': ['set gateway 198.51.100.254', 'Configured next hop of a member.', 'The configured gateway is wrong. The provider router is 198.51.100.1.', 'set gateway 198.51.100.1', 'synthetic', DIAG],
      'sw-arp': ['arp who-has 198.51.100.254', 'Address resolution request leaving the interface.', 'Repeated requests with no reply prove nothing answers at the configured gateway.', 'An arp reply for the gateway.', 'synthetic', SNIFF]
    },
    steps: [
      ['diagnose sys sdwan health-check', 'See which members pass the performance SLA.'],
      ['diagnose sys sdwan service4', 'See which member the rule selects (8.0 syntax).'],
      ['diagnose sys sdwan member', 'Check the gateway used by each member.'],
      ['show system sdwan', 'Confirm the configured value.']
    ],
    interview: {
      modelAnswer: 'I check diagnose sys sdwan health-check and see wan2 dead with 100 percent loss while the interface is up. diagnose sys sdwan service4 shows the rule selecting wan1 for that reason. diagnose sys sdwan member and show system sdwan show wan2 using gateway 198.51.100.254 instead of 198.51.100.1, and a sniffer shows unanswered ARP. I would correct the member gateway and verify the health check turns alive.',
      selfCheckPoints: ['Separated link state from health check state', 'Used service4, not the old service command', 'Found the wrong member gateway', 'Verified the fix with health-check and service4'],
      followUps: ['What happens to routes of a member that fails its performance SLA?', 'How does best quality mode differ from lowest cost mode?']
    }
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = SCENARIO;
})(typeof window !== 'undefined' ? window : globalThis);
