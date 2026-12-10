(function (root) {
  'use strict';

  const SCENARIO = {
    id: 'rpf',
    ticketCode: 'TKT-002',
    title: 'Branch subnet traffic arrives on port2 but is silently dropped',
    category: 'Routing',
    difficulty: 2,
    estimatedMinutes: 10,
    fortiosVersion: '7.4.4',
    prompt: 'FGT-CORE # ',
    reportedAt: '10:45',
    impact: 'All hosts in migrated branch subnet 172.16.1.0/24 cannot reach HQ server 192.168.11.20',
    symptom: 'After moving branch router R2 to a new uplink on port2, pings from branch host 172.16.1.10 to HQ server 192.168.11.20 time out. A firewall policy allowing port2 -> port3 is already in place.',
    topology: {
      nodes: [
        { id: 'branch-pc', label: 'Branch PC', role: 'host', ip: '172.16.1.10/24', sublabel: 'Behind R2 (new link)' },
        { id: 'fgt-core', label: 'FGT-CORE', role: 'firewall', ip: 'port1: 10.0.0.2 | port2: 10.0.2.2 | port3: 192.168.11.1', sublabel: 'FortiOS 7.4.4' },
        { id: 'hq-srv', label: 'HQ-SRV', role: 'server', ip: '192.168.11.20/24', sublabel: 'Target (ICMP)' }
      ],
      links: [
        { from: 'branch-pc', to: 'fgt-core', label: 'port2 (10.0.2.0/30)' },
        { from: 'fgt-core', to: 'hq-srv', label: 'port3 (192.168.11.0/24)' }
      ]
    },
    traffic: [
      {
        id: 'branch-to-hq-icmp',
        label: 'Branch PC (172.16.1.10) -> HQ-SRV (192.168.11.20) ICMP',
        packet: { src: '172.16.1.10', dst: '192.168.11.20', proto: 1, sport: 0, dport: 0 },
        flowOutput: {
          provenance: 'adapted',
          sourceUrl: 'https://community.fortinet.com/fortigate-3/technical-tip-details-about-fortios-rpf-reverse-path-forwarding-also-called-anti-spoofing-92809',
          note: 'Adapted from Fortinet KB 92809 / KB 92826 RPF drop output.',
          lines: [
            { text: 'id=20085 trace_id=5 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=1, 172.16.1.10:1->192.168.11.20:2048) tun_id=0.0.0.0 from port2. type=8, code=0, id=1, seq=1."', semanticKey: 'rpf-recv' },
            { text: 'id=20085 trace_id=5 func=init_ip_session_common line=6075 msg="allocate a new session-000018c2"', semanticKey: 'rpf-session' },
            { text: 'id=20085 trace_id=5 func=ip_route_input_slow line=1744 msg="reverse path check fail, drop"', semanticKey: 'rpf-drop' }
          ]
        }
      }
    ],
    snifferCaptures: [
      {
        interfaces: ['port2', 'port3'],
        hosts: ['172.16.1.10', '192.168.11.20'],
        protocols: ['icmp'],
        ports: [],
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/technical-tip-details-about-fortios-rpf-reverse-path-forwarding-also-called-anti-spoofing-92809',
        linesVerbose4: [
          { text: '3.415367 port2 in 172.16.1.10 -> 192.168.11.20: icmp: echo request', semanticKey: 'rpf-sniff' },
          { text: '4.416108 port2 in 172.16.1.10 -> 192.168.11.20: icmp: echo request', semanticKey: 'rpf-sniff' }
        ],
        linesVerbose1: [
          { text: '3.415367 172.16.1.10 -> 192.168.11.20: icmp: echo request', semanticKey: 'rpf-sniff' },
          { text: '4.416108 172.16.1.10 -> 192.168.11.20: icmp: echo request', semanticKey: 'rpf-sniff' }
        ]
      }
    ],
    sessions: [],
    outputs: {
      'get.system.status': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/technical-tip-explaining-get-system-status-command-output-154964',
        lines: [
          'Version: FortiGate-VM64-KVM v7.4.4,build2662,240514 (GA.F)',
          'Serial-Number: FGVM01LAB0000002',
          'Operation Mode: NAT',
          'Current HA mode: standalone'
        ]
      },
      'router.table.all': {
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts',
        lines: [
          'Routing table for VRF=0',
          'C       10.0.0.0/30 is directly connected, port1',
          'C       10.0.2.0/30 is directly connected, port2',
          { text: 'S       172.16.1.0/24 [10/0] via 10.0.0.1, port1', semanticKey: 'rpf-bad-route' },
          'C       192.168.11.0/24 is directly connected, port3'
        ]
      },
      'router.table.database': {
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts',
        lines: [
          'C    *> 10.0.0.0/30 is directly connected, port1',
          'C    *> 10.0.2.0/30 is directly connected, port2',
          { text: 'S    *> 172.16.1.0/24 [10/0] via 10.0.0.1, port1', semanticKey: 'rpf-bad-route' },
          'C    *> 192.168.11.0/24 is directly connected, port3'
        ]
      },
      'router.table.details.172.16.1.10': {
        provenance: 'synthetic',
        note: 'Synthesized route lookup for 172.16.1.10.',
        lines: [
          'Routing entry for 172.16.1.0/24',
          '  Known via "static", distance 10, metric 0, best',
          '  * 10.0.0.1, via port1'
        ]
      },
      'router.table.details.192.168.11.20': {
        provenance: 'synthetic',
        note: 'Synthesized route lookup for 192.168.11.20.',
        lines: [
          'Routing entry for 192.168.11.0/24',
          '  Known via "connected", distance 0, metric 0, best',
          '  * directly connected, port3'
        ]
      },
      'show.router.static': {
        provenance: 'synthetic',
        note: 'Synthesized static route config showing stale port1 route.',
        lines: [
          'config router static',
          '    edit 1',
          '        set dst 172.16.1.0 255.255.255.0',
          '        set gateway 10.0.0.1',
          '        set device "port1"',
          '    next',
          'end'
        ]
      },
      'show.firewall.policy.5': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884',
        lines: [
          'config firewall policy',
          '    edit 5',
          '        set name "Branch-to-HQ"',
          '        set srcintf "port2"',
          '        set dstintf "port3"',
          '        set action accept',
          '        set srcaddr "Branch_172.16.1.0_24"',
          '        set dstaddr "HQ_192.168.11.0_24"',
          '        set service "ALL"',
          '    next',
          'end'
        ]
      },
      'show.firewall.policy': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884',
        lines: [
          'config firewall policy',
          '    edit 5',
          '        set name "Branch-to-HQ"',
          '        set srcintf "port2"',
          '        set dstintf "port3"',
          '        set action accept',
          '        set srcaddr "Branch_172.16.1.0_24"',
          '        set dstaddr "HQ_192.168.11.0_24"',
          '        set service "ALL"',
          '    next',
          'end'
        ]
      }
    },
    rootCause: {
      category: 'rpf',
      semanticKeys: ['rpf-drop'],
      summary: 'Reverse Path Forwarding (RPF / anti-spoofing) dropped the packet on port2 because FortiGate only has a route back to source 172.16.1.0/24 via port1 (stale static route).',
      fix: 'Update the static route for 172.16.1.0/24 to point via 10.0.2.1 on port2 (or install an equal/valid route on port2 for loose RPF). Never leave "set asymroute enable" on permanently in production because it bypasses stateful firewall inspection.',
      provenance: 'kb',
      sourceUrl: 'https://community.fortinet.com/fortigate-3/technical-tip-details-about-fortios-rpf-reverse-path-forwarding-also-called-anti-spoofing-92809'
    },
    keyLineSemanticKeys: ['rpf-sniff', 'rpf-bad-route'],
    pipeline: {
      type: 'packet',
      failingHopId: 'fgt-core',
      dropStage: 'route-rpf',
      stages: [
        { id: 'ingress', label: 'Ingress (port2)', status: 'passed', detail: 'ICMP echo request from 172.16.1.10 arrived on port2.' },
        { id: 'dnat', label: 'DNAT (VIP)', status: 'passed', detail: 'No VIP matched; destination stays 192.168.11.20.' },
        { id: 'route-rpf', label: 'Routing & RPF', status: 'drop', statusLabel: 'RPF DROP', detail: 'ip_route_input_slow failed RPF: no route back to source 172.16.1.0/24 via port2 (stale route points to port1).' },
        { id: 'policy', label: 'Forward Policy', status: 'not-reached', detail: 'Policy 5 was never reached.' },
        { id: 'snat', label: 'SNAT', status: 'not-reached', detail: 'Never evaluated.' },
        { id: 'egress', label: 'Egress (port3)', status: 'not-reached', detail: 'Packet never left FortiGate.' }
      ]
    },
    hints: [
      {
        title: 'Where to look',
        text: 'Packets enter port2 but never leave port3—even though policy 5 allows port2 -> port3. Check why FortiGate drops them BEFORE policy evaluation.'
      },
      {
        title: 'Which command',
        text: 'Verify ingress with diagnose sniffer packet, check routes with get router info routing-table all, and trace with diagnose debug flow.'
      },
      {
        title: 'Which line',
        text: 'Look for the ip_route_input_slow message right after session allocation, and compare the ingress interface against the routing table for 172.16.1.0/24.'
      }
    ],
    decodes: {
      'rpf-recv': {
        sampleLine: 'received a packet(proto=1, 172.16.1.10:1->192.168.11.20:2048) ... from port2',
        preCommit: 'ICMP (proto=1) echo request received on ingress interface port2 from source 172.16.1.10.',
        postCommit: 'Notice the ingress interface is port2—keep this in mind when checking the route back to 172.16.1.0/24.',
        wrongSelectionHint: 'This line only logs packet arrival on port2; FortiGate continued processing after ingress.',
        normalLooksLike: 'Same arrival line on working traffic.',
        provenance: 'kb',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/technical-tip-details-about-fortios-rpf-reverse-path-forwarding-also-called-anti-spoofing-92809'
      },
      'rpf-session': {
        sampleLine: 'msg="allocate a new session-000018c2"',
        preCommit: 'Initial candidate session created for the new flow.',
        postCommit: 'Normal first-packet allocation before route and RPF checks run.',
        wrongSelectionHint: 'Allocating a new session is normal for the first packet of a flow; it does not report a drop.',
        normalLooksLike: 'Normal for any first packet.',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'
      },
      'rpf-drop': {
        sampleLine: 'func=ip_route_input_slow line=1744 msg="reverse path check fail, drop"',
        preCommit: 'Routing-stage source check decision inside ip_route_input_slow.',
        postCommit: 'ROOT CAUSE: FortiGate RPF (anti-spoofing) requires a valid route back to source 172.16.1.10 via ingress interface port2. Because 172.16.1.0/24 still routes out port1, the packet is dropped before policy lookup.',
        normalLooksLike: 'When RPF passes, the next line is "find a route: gw-... via port3" followed by policy match.',
        provenance: 'kb',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826'
      },
      'rpf-bad-route': {
        sampleLine: 'S       172.16.1.0/24 [10/0] via 10.0.0.1, port1',
        preCommit: 'Active static route (S) with administrative distance 10, metric 0, egress interface port1.',
        postCommit: 'Confirms why RPF failed: FortiGate expects 172.16.1.0/24 on port1, not port2.',
        wrongSelectionHint: 'This routing entry shows the configured path for 172.16.1.0/24, not the runtime packet-processing decision.',
        normalLooksLike: 'Should point via 10.0.2.1, port2 after the uplink migration.',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts'
      },
      'rpf-sniff': {
        sampleLine: '3.415367 port2 in 172.16.1.10 -> 192.168.11.20: icmp: echo request',
        preCommit: 'Verbose 4 sniffer line showing interface port2 and direction "in".',
        postCommit: 'Packets arrive on port2 ("in") with zero "port3 out" lines, proving FortiGate drops them locally.',
        wrongSelectionHint: 'This sniffer line shows packets arriving on port2, but a packet capture does not report the internal drop reason.',
        normalLooksLike: 'Working traffic shows "port2 in" followed by "port3 out".',
        provenance: 'kb',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/technical-tip-details-about-fortios-rpf-reverse-path-forwarding-also-called-anti-spoofing-92809'
      }
    },
    expectedSequence: [
      { command: 'diagnose sniffer packet any \'host 192.168.11.20 and icmp\' 4 0 l', matchPatterns: ['diagnose sniffer packet'], why: 'Confirm packets arrive on port2 ("in") and never leave port3 ("out").', optional: true },
      { command: 'diagnose debug flow filter addr 172.16.1.10', matchPatterns: ['diagnose debug flow filter addr', 'diagnose debug flow filter saddr', 'diagnose debug flow filter daddr'], why: 'Filter flow trace to the branch source IP.' },
      { command: 'diagnose debug flow trace start 10', matchPatterns: ['diagnose debug flow trace start'], why: 'Trace incoming packets.' },
      { command: 'diagnose debug enable', matchPatterns: ['diagnose debug enable'], why: 'Enable debug output before generating traffic.' },
      { command: 'get router info routing-table all', matchPatterns: ['get router info routing-table'], why: 'Check the active route back to 172.16.1.0/24.' },
      { command: 'diagnose debug disable', matchPatterns: ['diagnose debug disable'], why: 'Stop printing debug output to the console.' },
      { command: 'diagnose debug reset', matchPatterns: ['diagnose debug reset'], why: 'Reset all background debug flags cleanly.' }
    ],
    interview: {
      modelAnswer: 'First I verify with diagnose sniffer packet (verbose 4) that ICMP arrives on port2 ("in") with no matching "out" on port3. Next I filter diagnose debug flow for 172.16.1.10, start a trace, enable debug, and generate traffic. The flow prints "reverse path check fail, drop" right after session allocation—before firewall policy 5 is even checked. Checking get router info routing-table all shows a stale static route for 172.16.1.0/24 still pointing via port1 instead of port2. The proper fix is updating the route to port2 (not enabling asymroute permanently, which degrades stateful inspection), then disabling and resetting debug.',
      selfCheckPoints: [
        'Proved packets arrive on port2 and drop before forward policy lookup',
        'Identified "reverse path check fail, drop" as FortiGate RPF / anti-spoofing',
        'Correlated ingress interface port2 against the stale route on port1 in routing-table',
        'Explained why fixing routing beats "set asymroute enable" in production',
        'Included debug cleanup (disable + reset)'
      ],
      followUps: [
        'What is the difference between strict RPF and loose/feasible-path RPF on FortiGate?',
        'Why is "set asymroute enable" dangerous as a permanent fix on a firewall?',
        'If there is a default route 0.0.0.0/0 on port2, would loose RPF pass or fail?'
      ]
    }
  };

  root.FGT_SCENARIOS = root.FGT_SCENARIOS || [];
  root.FGT_SCENARIOS.push(SCENARIO);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SCENARIO;
  }
})(typeof window !== 'undefined' ? window : globalThis);
