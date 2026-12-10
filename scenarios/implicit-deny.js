(function (root) {
  'use strict';

  const SCENARIO = {
    id: 'implicit-deny',
    ticketCode: 'TKT-001',
    title: 'DMZ host cannot reach internal app server on HTTPS',
    category: 'Policy/NAT',
    difficulty: 1,
    estimatedMinutes: 8,
    fortiosVersion: '7.4.4',
    prompt: 'FGT-EDGE # ',
    reportedAt: '09:12',
    impact: 'DMZ web server (10.10.20.15) only; LAN users work normally',
    symptom: 'Web server DMZ-WEB1 (10.10.20.15) on interface dmz cannot connect to internal API server APP-01 (172.16.50.10) on TCP 443. LAN hosts in 10.10.10.0/24 reach APP-01 without issues.',
    topology: {
      nodes: [
        { id: 'dmz-web1', label: 'DMZ-WEB1', role: 'host', ip: '10.10.20.15/24', sublabel: 'Source host' },
        { id: 'fgt-edge', label: 'FGT-EDGE', role: 'firewall', ip: 'dmz: 10.10.20.1 | port2: 172.16.50.1', sublabel: 'FortiOS 7.4.4 (NAT)' },
        { id: 'app-01', label: 'APP-01', role: 'server', ip: '172.16.50.10/24', sublabel: 'Target TCP/443' }
      ],
      links: [
        { from: 'dmz-web1', to: 'fgt-edge', label: 'dmz (10.10.20.0/24)' },
        { from: 'fgt-edge', to: 'app-01', label: 'port2 (172.16.50.0/24)' }
      ]
    },
    traffic: [
      {
        id: 'dmz-to-app-443',
        label: 'DMZ-WEB1 (10.10.20.15) -> APP-01 (172.16.50.10) TCP/443',
        packet: { src: '10.10.20.15', dst: '172.16.50.10', proto: 6, sport: 51842, dport: 443 },
        flowOutput: {
          provenance: 'adapted',
          sourceUrl: 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826',
          note: 'Adapted from Fortinet KB 92826 debug flow format with scenario IPs.',
          lines: [
            { text: 'id=20085 trace_id=12 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 10.10.20.15:51842->172.16.50.10:443) tun_id=0.0.0.0 from dmz. flag [S], seq 28941102"', semanticKey: 'flow-recv' },
            { text: 'id=20085 trace_id=12 func=init_ip_session_common line=6075 msg="allocate a new session-00004a1b"', semanticKey: 'flow-session' },
            { text: 'id=20085 trace_id=12 func=vf_ip_route_input_common line=2611 msg="find a route: flag=04000000 gw-172.16.50.10 via port2"', semanticKey: 'flow-route' },
            { text: 'id=20085 trace_id=12 func=fw_forward_handler line=758 msg="Denied by forward policy check (policy 0)"', semanticKey: 'flow-policy0' }
          ]
        }
      }
    ],
    snifferCaptures: [
      {
        interfaces: ['dmz', 'port2'],
        hosts: ['10.10.20.15', '172.16.50.10'],
        protocols: ['tcp'],
        ports: [443, 51842],
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/680228/performing-a-sniffer-trace-or-packet-capture',
        linesVerbose4: [
          { text: '0.214102 dmz in 10.10.20.15.51842 -> 172.16.50.10.443: syn 28941102', semanticKey: 'sniff-in-only' },
          { text: '1.215044 dmz in 10.10.20.15.51842 -> 172.16.50.10.443: syn 28941102', semanticKey: 'sniff-in-only' }
        ],
        linesVerbose1: [
          { text: '0.214102 10.10.20.15.51842 -> 172.16.50.10.443: syn 28941102', semanticKey: 'sniff-in-only' },
          { text: '1.215044 10.10.20.15.51842 -> 172.16.50.10.443: syn 28941102', semanticKey: 'sniff-in-only' }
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
          'Serial-Number: FGVM01LAB0000001',
          'License Status: Valid',
          'Operation Mode: NAT',
          'Virtual domain configuration: disable',
          'Current HA mode: standalone'
        ]
      },
      'get.system.interface': {
        provenance: 'synthetic',
        note: 'Synthesized interface summary (not found in dataset sources).',
        lines: [
          '== [ port1 ]   ip: 10.10.10.1 255.255.255.0   status: up   (LAN)',
          '== [ dmz ]     ip: 10.10.20.1 255.255.255.0   status: up   (DMZ)',
          '== [ port2 ]   ip: 172.16.50.1 255.255.255.0  status: up   (Servers)',
          '== [ wan1 ]    ip: 203.0.113.10 255.255.255.0 status: up   (WAN)'
        ]
      },
      'router.table.all': {
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts',
        lines: [
          'Routing table for VRF=0',
          'S*      0.0.0.0/0 [10/0] via 203.0.113.1, wan1',
          'C       10.10.10.0/24 is directly connected, port1',
          'C       10.10.20.0/24 is directly connected, dmz',
          'C       172.16.50.0/24 is directly connected, port2',
          'C       203.0.113.0/24 is directly connected, wan1'
        ]
      },
      'router.table.details.172.16.50.10': {
        provenance: 'synthetic',
        note: 'Synthesized route lookup matching the active connected route.',
        lines: [
          'Routing entry for 172.16.50.0/24',
          '  Known via "connected", distance 0, metric 0, best',
          '  * directly connected, port2'
        ]
      },
      'show.firewall.policy.1': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884',
        lines: [
          'config firewall policy',
          '    edit 1',
          '        set name "LAN-to-Internet"',
          '        set srcintf "port1"',
          '        set dstintf "wan1"',
          '        set action accept',
          '        set srcaddr "LAN_10.10.10.0_24"',
          '        set dstaddr "all"',
          '        set service "ALL"',
          '        set nat enable',
          '    next',
          'end'
        ]
      },
      'show.firewall.policy.2': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884',
        lines: [
          'config firewall policy',
          '    edit 2',
          '        set name "LAN-to-AppServers"',
          '        set srcintf "port1"',
          '        set dstintf "port2"',
          '        set action accept',
          '        set srcaddr "LAN_10.10.10.0_24"',
          '        set dstaddr "APP-01_172.16.50.10"',
          '        set service "HTTPS"',
          '    next',
          'end'
        ]
      },
      'show.firewall.policy': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884',
        lines: [
          'config firewall policy',
          '    edit 1',
          '        set name "LAN-to-Internet"',
          '        set srcintf "port1"',
          '        set dstintf "wan1"',
          '        set action accept',
          '        set srcaddr "LAN_10.10.10.0_24"',
          '        set dstaddr "all"',
          '        set service "ALL"',
          '        set nat enable',
          '    next',
          '    edit 2',
          '        set name "LAN-to-AppServers"',
          '        set srcintf "port1"',
          '        set dstintf "port2"',
          '        set action accept',
          '        set srcaddr "LAN_10.10.10.0_24"',
          '        set dstaddr "APP-01_172.16.50.10"',
          '        set service "HTTPS"',
          '    next',
          'end'
        ]
      },
      'exec.ping.172.16.50.10': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortiguard-web-filtering-problems-98600',
        lines: [
          'PING 172.16.50.10 (172.16.50.10): 56 data bytes',
          '64 bytes from 172.16.50.10: icmp_seq=0 ttl=64 time=0.8 ms',
          '--- 172.16.50.10 ping statistics ---',
          '1 packets transmitted, 1 packets received, 0% packet loss'
        ]
      }
    },
    rootCause: {
      category: 'policy',
      semanticKeys: ['flow-policy0'],
      summary: 'No firewall policy permits traffic from dmz (10.10.20.15) to port2 (172.16.50.10:443), so FortiGate hits implicit deny (policy 0).',
      fix: 'Add an accept firewall policy with srcintf "dmz", dstintf "port2", srcaddr DMZ-WEB1 (10.10.20.15/32), dstaddr APP-01 (172.16.50.10/32), service HTTPS, and logging enabled.',
      provenance: 'kb',
      sourceUrl: 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826'
    },
    keyLineSemanticKeys: ['flow-route', 'sniff-in-only'],
    pipeline: {
      type: 'packet',
      failingHopId: 'fgt-edge',
      dropStage: 'policy',
      stages: [
        { id: 'ingress', label: 'Ingress (dmz)', status: 'passed', detail: 'TCP SYN arrived on dmz from 10.10.20.15:51842.' },
        { id: 'dnat', label: 'DNAT (VIP)', status: 'passed', detail: 'No VIP matched; destination stays 172.16.50.10.' },
        { id: 'route-rpf', label: 'Routing & RPF', status: 'passed', detail: 'RPF passed on dmz; connected route found to 172.16.50.0/24 via port2.' },
        { id: 'policy', label: 'Forward Policy', status: 'drop', statusLabel: 'DROP', detail: 'No matching dmz -> port2 rule; dropped by implicit deny (policy 0).' },
        { id: 'snat', label: 'SNAT', status: 'not-reached', detail: 'Never evaluated.' },
        { id: 'egress', label: 'Egress (port2)', status: 'not-reached', detail: 'Packet never left FortiGate.' }
      ]
    },
    hints: [
      {
        title: 'Where to look',
        text: 'Confirm packets actually arrive on the dmz interface, then trace the packet through FortiGate routing and firewall policy checks.'
      },
      {
        title: 'Which command',
        text: 'Use the packet-flow debugger (diagnose debug flow filter / trace start / diagnose debug enable), generate traffic, then inspect policies with show firewall policy.'
      },
      {
        title: 'Which line',
        text: 'Look for the fw_forward_handler line after route lookup—it reports whether a forward firewall policy accepted or denied the packet.'
      }
    ],
    decodes: {
      'flow-recv': {
        sampleLine: 'vd-root:0 received a packet(proto=6, 10.10.20.15:51842->172.16.50.10:443) ... from dmz',
        preCommit: 'Packet ingress event in VDOM root: protocol 6 (TCP), source IP/port -> destination IP/port, ingress interface dmz, TCP SYN flag.',
        postCommit: 'Confirms the TCP SYN from DMZ-WEB1 reached the FortiGate on dmz. Rules out L2/switch issues before the firewall.',
        wrongSelectionHint: 'This line only logs that the packet arrived on dmz; packet processing continued after ingress.',
        normalLooksLike: 'Identical in working traffic; always the first line of a trace_id.',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'
      },
      'flow-session': {
        sampleLine: 'msg="allocate a new session-00004a1b"',
        preCommit: 'First packet of a new flow; FortiGate allocates a candidate session structure before route and policy checks.',
        postCommit: 'Normal for the initial TCP SYN packet. Session allocation happens before forward policy evaluation.',
        wrongSelectionHint: 'Allocating a new session is normal for the first packet of any new flow; processing continued afterward.',
        normalLooksLike: 'Normal for the first packet; subsequent packets print "Find an existing session".',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'
      },
      'flow-route': {
        sampleLine: 'msg="find a route: flag=04000000 gw-172.16.50.10 via port2"',
        preCommit: 'RIB/FIB lookup result showing next hop and egress interface.',
        postCommit: 'Routing succeeded—FortiGate knows 172.16.50.10 is reachable via port2. This rules out a routing failure.',
        wrongSelectionHint: 'This line shows that route lookup succeeded via port2; it is a normal forwarding step.',
        normalLooksLike: 'Same line appears in working traffic when a valid route exists.',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'
      },
      'flow-policy0': {
        sampleLine: 'msg="Denied by forward policy check (policy 0)"',
        preCommit: 'Forward firewall policy evaluation line (fw_forward_handler) reporting a policy decision and policy ID.',
        postCommit: 'ROOT CAUSE: Policy 0 is FortiGate implicit deny. No rule matched srcintf=dmz, dstintf=port2, src=10.10.20.15, dst=172.16.50.10, svc=TCP/443.',
        normalLooksLike: 'Working traffic prints: msg="Allowed by Policy-N".',
        provenance: 'kb',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826'
      },
      'sniff-in-only': {
        sampleLine: '0.214102 dmz in 10.10.20.15.51842 -> 172.16.50.10.443: syn 28941102',
        preCommit: 'Sniffer capture line with verbose 4: timestamp, interface name, direction (in/out), src.port -> dst.port, TCP flag.',
        postCommit: 'Packet enters dmz ("in") with no matching "port2 out" line—proves FortiGate dropped it internally, motivating diagnose debug flow.',
        wrongSelectionHint: 'This capture line confirms traffic arrived on dmz, but a sniffer alone does not report why the firewall did not forward it.',
        normalLooksLike: 'Working traffic shows "dmz in ..." immediately followed by "port2 out ...".',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/680228/performing-a-sniffer-trace-or-packet-capture'
      }
    },
    expectedSequence: [
      { command: 'diagnose debug flow filter addr 10.10.20.15', matchPatterns: ['diagnose debug flow filter addr', 'diagnose debug flow filter saddr', 'diagnose debug flow filter daddr'], why: 'Scope debug flow to the affected source or destination IP.' },
      { command: 'diagnose debug flow show iprope enable', matchPatterns: ['diagnose debug flow show iprope enable'], why: 'Optional: include internal policy checks.', optional: true },
      { command: 'diagnose debug flow trace start 10', matchPatterns: ['diagnose debug flow trace start'], why: 'Arm trace for the next matching packets.' },
      { command: 'diagnose debug enable', matchPatterns: ['diagnose debug enable'], why: 'Turn on console debug output before generating traffic.' },
      { command: 'show firewall policy', matchPatterns: ['show firewall policy'], why: 'Inspect configured policies to confirm no dmz->port2 rule exists.' },
      { command: 'diagnose debug disable', matchPatterns: ['diagnose debug disable'], why: 'Stop printing debug output to the console.' },
      { command: 'diagnose debug reset', matchPatterns: ['diagnose debug reset'], why: 'Stop all background debug flags so they do not consume CPU.' }
    ],
    interview: {
      modelAnswer: 'I would first filter a debug flow for 10.10.20.15 (or 172.16.50.10 on TCP 443), arm diagnose debug flow trace start 10, enable debug, and send test traffic. The trace shows the SYN arrives on dmz, allocates a session, and finds a connected route via port2, then fails with "Denied by forward policy check (policy 0)"—FortiGate implicit deny. Running show firewall policy confirms policy 2 only allows port1 (LAN), not dmz. I would add a least-privilege accept policy from dmz to port2 for 10.10.20.15 to 172.16.50.10 on HTTPS, then clean up with diagnose debug disable and diagnose debug reset.',
      selfCheckPoints: [
        'Filtered debug flow before enabling debug output',
        'Confirmed routing succeeded (via port2) before policy check failed',
        'Identified policy 0 as implicit deny ("Denied by forward policy check")',
        'Proposed a least-privilege dmz -> port2 HTTPS policy (not src/dst/svc ALL)',
        'Mentioned cleaning up debug with disable and reset'
      ],
      followUps: [
        'Why did policy 2 not match if it already allows HTTPS to APP-01?',
        'What else besides implicit deny can produce "Denied by forward policy check"? (Hint: an explicit deny policy or unaccepted disclaimer/captive portal.)',
        'Why might diagnose debug flow show nothing even when a user is actively hitting a rule? (Hint: NP6/NP7 hardware offloading on existing sessions.)'
      ]
    }
  };

  root.FGT_SCENARIOS = root.FGT_SCENARIOS || [];
  root.FGT_SCENARIOS.push(SCENARIO);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SCENARIO;
  }
})(typeof window !== 'undefined' ? window : globalThis);
