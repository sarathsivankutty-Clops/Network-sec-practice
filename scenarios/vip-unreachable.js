(function (root) {
  'use strict';

  const { ticket, out, DOCS } = root.FGT_TICKETS || require('./helpers.js');
  const FLOW = `${DOCS}54688/debugging-the-packet-flow`;
  const VIP = `${DOCS}443514/configuring-vips`;
  const KB = 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826';
  const POLICY = [
    'config firewall policy',
    '    edit 12',
    '        set name "Publish-Web"',
    '        set srcintf "wan1"',
    '        set dstintf "dmz"',
    '        set action accept',
    '        set srcaddr "all"',
    ['        set dstaddr "SRV_172.16.1.20"', 'vip-pol-dst'],
    '        set schedule "always"',
    '        set service "HTTPS"',
    '    next',
    'end'
  ];

  const SCENARIO = ticket({
    id: 'vip-unreachable',
    ticketCode: 'TKT-009',
    title: 'Published web server cannot be reached from the Internet',
    category: 'NAT',
    difficulty: 3,
    estimatedMinutes: 12,
    prompt: 'FGT-DC # ',
    reportedAt: '13:10',
    impact: 'The public web site is down for external visitors',
    symptom: 'External client 192.0.2.44 cannot open https://198.51.100.10, the wan1 address that should publish web server 172.16.1.20. The server answers inside the DMZ.',
    nodes: [
      ['client', 'Internet client', 'host', '192.0.2.44', 'External'],
      ['fgt', 'FGT-DC', 'firewall', 'wan1: 198.51.100.10 | dmz: 172.16.1.1', 'Publishes the web server'],
      ['srv', 'Web server', 'server', '172.16.1.20/24', 'TCP/443']
    ],
    links: ['wan1', 'dmz'],
    debugSequence: true,
    traffic: [{
      id: 'inbound',
      label: 'Client (192.0.2.44) -> 198.51.100.10 TCP/443',
      packet: { src: '192.0.2.44', dst: '198.51.100.10', proto: 6, sport: 60122, dport: 443 },
      flowOutput: {
        provenance: 'adapted',
        sourceUrl: KB,
        note: 'Adapted from Fortinet debug flow messages.',
        lines: [
          { text: 'id=20085 trace_id=77 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 192.0.2.44:60122->198.51.100.10:443) tun_id=0.0.0.0 from wan1. flag [S]"', semanticKey: 'vip-recv' },
          { text: 'id=20085 trace_id=77 func=init_ip_session_common line=6075 msg="allocate a new session-0001a2b3"', semanticKey: 'vip-sess' },
          { text: 'id=20085 trace_id=77 func=vf_ip_route_input_common line=2611 msg="find a route: flag=80000000 gw-198.51.100.10 via root"', semanticKey: 'vip-route' },
          { text: 'id=20085 trace_id=77 func=fw_local_in_handler line=545 msg="iprope_in_check() check failed on policy 0, drop"', semanticKey: 'vip-drop' }
        ]
      }
    }],
    outputs: {
      'show.firewall.vip': out('synthetic', VIP, ['config firewall vip', '    edit "VIP-Web"', '        set extip 198.51.100.10', ['        set mappedip "172.16.1.20"', 'vip-map'], '        set extintf "wan1"', '    next', 'end']),
      'show.firewall.policy': out('synthetic', VIP, POLICY),
      'show.firewall.policy.12': out('synthetic', VIP, POLICY),
      'router.table.all': out('synthetic', FLOW, ['Routing table for VRF=0', 'S*      0.0.0.0/0 [10/0] via 198.51.100.1, wan1', 'C       172.16.1.0/24 is directly connected, dmz', 'C       198.51.100.0/24 is directly connected, wan1'])
    },
    rootCause: {
      category: 'nat',
      semanticKeys: ['vip-pol-dst', 'vip-drop'],
      summary: 'Policy 12 uses the real server address object as destination instead of the VIP. No policy references VIP-Web, so no DNAT happens: the packet stays addressed to the wan1 IP, is treated as traffic to the FortiGate and is dropped by the local-in check.',
      fix: 'config firewall policy, edit 12, set dstaddr "VIP-Web". Run debug flow again: it should show DNAT to 172.16.1.20 followed by "Allowed by Policy-12".',
      provenance: 'adapted',
      sourceUrl: VIP
    },
    keyLineSemanticKeys: ['vip-recv', 'vip-route', 'vip-map'],
    pipelineType: 'packet',
    failingHopId: 'fgt',
    stages: [
      ['ingress', 'Ingress (wan1)', 'passed', 'The SYN arrives on wan1.'],
      ['dnat', 'DNAT (VIP)', 'fault', 'No policy references the VIP, so the destination is not translated.'],
      ['route-rpf', 'Routing', 'passed', 'The destination is a local address (via root).'],
      ['policy', 'Local-in check', 'drop', 'iprope_in_check() failed on policy 0.'],
      ['snat', 'SNAT', 'not-reached', 'Never reached.'],
      ['egress', 'Egress (dmz)', 'not-reached', 'Nothing is sent to the server.']
    ],
    hints: [
      'Trace the inbound packet and watch whether its destination ever changes.',
      'Filter debug flow on 192.0.2.44, then compare show firewall vip with show firewall policy.',
      'A line you expect is missing from the trace. Find the drop and the policy field that should have caused the translation.'
    ],
    decodes: {
      'vip-recv': ['received a packet(proto=6, 192.0.2.44:60122->198.51.100.10:443) from wan1', 'Packet arrival with original addresses.', 'The packet reaches the FortiGate, so upstream routing works.', 'Followed by a DNAT line.', 'docs', FLOW, 'The packet arrived normally.'],
      'vip-sess': ['allocate a new session', 'Session allocation.', 'Normal first-packet handling.', 'Same.', 'docs', FLOW, 'Session allocation is normal.'],
      'vip-route': ['find a route: gw-198.51.100.10 via root', 'Route lookup result.', '"via root" means the destination is the FortiGate itself, because no DNAT rewrote it.', 'DNAT line, then a route via dmz.', 'adapted', KB, 'This shows the effect. Mark the drop or the configuration that causes it.'],
      'vip-drop': ['iprope_in_check() check failed on policy 0, drop', 'Result of the check for traffic addressed to the unit.', 'The packet is handled as local-in traffic and nothing allows it.', 'msg="Allowed by Policy-12:"', 'kb', KB],
      'vip-map': ['set mappedip "172.16.1.20"', 'Internal address of the virtual IP.', 'The VIP object itself is correct.', 'Same.', 'synthetic', VIP, 'The VIP mapping is correct. Check who uses it.'],
      'vip-pol-dst': ['set dstaddr "SRV_172.16.1.20"', 'Destination object of the inbound policy.', 'An inbound publishing policy must use the VIP object. The plain address object triggers no translation.', 'set dstaddr "VIP-Web"', 'synthetic', VIP]
    },
    steps: [
      ['diagnose debug flow filter addr 192.0.2.44', 'Filter on the external client.'],
      ['diagnose debug flow trace start', 'Arm the trace.'],
      ['diagnose debug enable', 'Print output, then send traffic.'],
      ['show firewall vip', 'Check the VIP object.'],
      ['show firewall policy', 'Check which object the inbound policy uses.'],
      ['diagnose debug disable', 'Stop debug output.'],
      ['diagnose debug reset', 'Reset debug settings.']
    ],
    interview: {
      modelAnswer: 'I filter debug flow on the client and see the packet arrive on wan1, no DNAT line, a route via root and a drop from iprope_in_check on policy 0. That means nothing translated the destination. show firewall vip is correct, but policy 12 uses the server address object as dstaddr instead of VIP-Web. I change dstaddr to the VIP, retest and confirm DNAT and Allowed by Policy-12, then clean up debug.',
      selfCheckPoints: ['Noticed the missing DNAT line', 'Explained via root and local-in', 'Found the wrong dstaddr object', 'Retested and cleaned up debug'],
      followUps: ['When does a VIP need port forwarding?', 'What does match-vip change for deny policies?']
    }
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = SCENARIO;
})(typeof window !== 'undefined' ? window : globalThis);
