(function (root) {
  'use strict';

  const SCENARIO = {
    id: 'ipsec-phase2',
    ticketCode: 'TKT-003',
    title: 'IPsec Phase 1 is up, but branch subnet traffic fails over tunnel',
    category: 'IPsec',
    difficulty: 2,
    estimatedMinutes: 12,
    fortiosVersion: '7.4.4',
    prompt: 'FGT-HQ # ',
    reportedAt: '11:20',
    impact: 'HQ users (10.10.1.0/24) cannot reach new branch server subnet 10.20.5.0/24 over tunnel to_Branch',
    symptom: 'Site-to-site IPsec tunnel to_Branch (peer 203.0.113.2) shows Phase 1 established, but traffic from HQ host 10.10.1.50 to Branch server 10.20.5.10 on TCP 443 fails.',
    ikeTunnelMeta: {
      name: 'to_Branch',
      localGw: '198.51.100.1',
      remoteGw: '203.0.113.2'
    },
    topology: {
      nodes: [
        { id: 'hq-host', label: 'HQ-PC1', role: 'host', ip: '10.10.1.50/24', sublabel: 'HQ LAN' },
        { id: 'fgt-hq', label: 'FGT-HQ', role: 'firewall', ip: 'port1: 10.10.1.1 | wan1: 198.51.100.1', sublabel: 'Tunnel: to_Branch' },
        { id: 'peer-fw', label: 'Branch Peer', role: 'router', ip: '203.0.113.2', sublabel: 'Remote GW (10.20.5.0/24)' },
        { id: 'branch-srv', label: 'Branch-SRV', role: 'server', ip: '10.20.5.10/24', sublabel: 'Target TCP/443' }
      ],
      links: [
        { from: 'hq-host', to: 'fgt-hq', label: 'port1 (10.10.1.0/24)' },
        { from: 'fgt-hq', to: 'peer-fw', label: 'IPsec: to_Branch (wan1)' },
        { from: 'peer-fw', to: 'branch-srv', label: '10.20.5.0/24' }
      ]
    },
    traffic: [
      {
        id: 'hq-to-branch-vpn',
        label: 'HQ-PC1 (10.10.1.50) -> Branch-SRV (10.20.5.10) TCP/443 via to_Branch',
        packet: { src: '10.10.1.50', dst: '10.20.5.10', proto: 6, sport: 54112, dport: 443 },
        flowOutput: {
          provenance: 'adapted',
          sourceUrl: 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826',
          note: 'Adapted from Fortinet KB 92826 IPsec selector drop message.',
          lines: [
            { text: 'id=20085 trace_id=41 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 10.10.1.50:54112->10.20.5.10:443) tun_id=0.0.0.0 from port1. flag [S]"', semanticKey: 'ipsec-flow-recv' },
            { text: 'id=20085 trace_id=41 func=init_ip_session_common line=6075 msg="allocate a new session-00009f14"', semanticKey: 'ipsec-flow-sess' },
            { text: 'id=20085 trace_id=41 func=vf_ip_route_input_common line=2611 msg="find a route: flag=00000000 gw-10.20.5.10 via to_Branch"', semanticKey: 'ipsec-flow-route' },
            { text: 'id=20085 trace_id=41 func=fw_forward_handler line=812 msg="Allowed by Policy-6:"', semanticKey: 'ipsec-flow-pol' },
            { text: 'id=20085 trace_id=41 func=ipsecdev_hard_start_xmit line=669 msg="enter IPsec tunnel-to_Branch"', semanticKey: 'ipsec-flow-enter' },
            { text: 'id=20085 trace_id=41 func=ipsec_common_output4 line=856 msg="No matching IPsec selector, drop"', semanticKey: 'ipsec-flow-drop' }
          ]
        },
        ikeOutput: {
          provenance: 'adapted',
          sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-understanding-message-no-proposal-chosen-and-no-sa-proposal-chosen-in-ike-debug-log-127896',
          note: 'Adapted from Fortinet KB 127896 IKEv1 Quick Mode Phase 2 error.',
          lines: [
            { text: 'ike 0:to_Branch:42: initiator quick-mode negotiating to_Branch_p2', semanticKey: 'ipsec-ike-init' },
            { text: 'ike 0:to_Branch:42: src 0:10.10.1.0-10.10.1.255:0 dst 0:10.20.2.0-10.20.2.255:0', semanticKey: 'ipsec-ike-ts' },
            { text: 'ike 0:to_Branch:42: received informational notification NO-PROPOSAL-CHOSEN (no proposal chosen)', semanticKey: 'ipsec-ike-noprop' }
          ]
        }
      }
    ],
    snifferCaptures: [
      {
        interfaces: ['port1', 'to_branch', 'wan1'],
        hosts: ['10.10.1.50', '10.20.5.10', '203.0.113.2', '198.51.100.1'],
        protocols: ['tcp', 'udp'],
        ports: [443, 500, 4500],
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517',
        linesVerbose4: [
          { text: '0.112004 port1 in 10.10.1.50.54112 -> 10.20.5.10.443: syn 99123401', semanticKey: 'ipsec-sniff-in' },
          { text: '0.114910 wan1 out 198.51.100.1.500 -> 203.0.113.2.500: udp 188', semanticKey: 'ipsec-sniff-ike' },
          { text: '0.141220 wan1 in 203.0.113.2.500 -> 198.51.100.1.500: udp 80', semanticKey: 'ipsec-sniff-ike' }
        ],
        linesVerbose1: [
          { text: '0.112004 10.10.1.50.54112 -> 10.20.5.10.443: syn 99123401', semanticKey: 'ipsec-sniff-in' },
          { text: '0.114910 198.51.100.1.500 -> 203.0.113.2.500: udp 188', semanticKey: 'ipsec-sniff-ike' }
        ]
      }
    ],
    sessions: [],
    outputs: {
      'vpn.ike.gateway.list': {
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands',
        lines: [
          'vd: root/0',
          'name: to_Branch',
          'version: 1',
          'interface: wan1 3',
          'addr: 198.51.100.1:500 -> 203.0.113.2:500',
          { text: 'IKE SA: created 1/1  established 1/1  time 10/10/10 ms', semanticKey: 'ipsec-gw-p1' },
          { text: 'IPsec SA: created 0/4  established 0/0  time 0/0/0 ms', semanticKey: 'ipsec-gw-p2zero' },
          '    direction: initiator',
          '    status: established 640-640s ago = 10ms',
          '    proposal: aes256-sha256',
          '    DPD sent/recv: 00000012/00000012'
        ]
      },
      'vpn.tunnel.list': {
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands',
        lines: [
          'name=to_Branch ver=1 serial=3 198.51.100.1:0->203.0.113.2:0 tun_id=203.0.113.2',
          'stat: rxp=0 txp=0 rxb=0 txb=0',
          'dpd: mode=on-demand on=1 idle=20000ms retry=3 count=0 seqno=12',
          { text: 'proxyid=to_Branch_p2 proto=0 sa=0 ref=1 serial=1', semanticKey: 'ipsec-tun-sa0' },
          { text: '    src: 0:10.10.1.0-10.10.1.255:0', semanticKey: 'ipsec-tun-src' },
          { text: '    dst: 0:10.20.2.0-10.20.2.255:0', semanticKey: 'ipsec-tun-dst' }
        ]
      },
      'vpn.ike.status': {
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands',
        lines: [
          'connection: 1/1',
          'IKE SA: created 1/1  established 1/1  times 10/10/10 ms',
          'IPsec SA: created 0/4  established 0/0  times 0/0/0 ms'
        ]
      },
      'router.table.all': {
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts',
        lines: [
          'Routing table for VRF=0',
          'S*      0.0.0.0/0 [10/0] via 198.51.100.254, wan1',
          'C       10.10.1.0/24 is directly connected, port1',
          'S       10.20.5.0/24 [10/0] is directly connected, to_Branch',
          'C       198.51.100.0/24 is directly connected, wan1'
        ]
      },
      'show.firewall.policy.6': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517',
        lines: [
          'config firewall policy',
          '    edit 6',
          '        set name "HQ-to-Branch-VPN"',
          '        set srcintf "port1"',
          '        set dstintf "to_Branch"',
          '        set action accept',
          '        set srcaddr "HQ_10.10.1.0_24"',
          '        set dstaddr "Branch_10.20.5.0_24"',
          '        set service "ALL"',
          '    next',
          'end'
        ]
      },
      'show.firewall.policy': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517',
        lines: [
          'config firewall policy',
          '    edit 6',
          '        set name "HQ-to-Branch-VPN"',
          '        set srcintf "port1"',
          '        set dstintf "to_Branch"',
          '        set action accept',
          '        set srcaddr "HQ_10.10.1.0_24"',
          '        set dstaddr "Branch_10.20.5.0_24"',
          '        set service "ALL"',
          '    next',
          'end'
        ]
      },
      'show.vpn.phase2': {
        provenance: 'synthetic',
        note: 'Synthesized Phase 2 config matching tunnel list selectors.',
        lines: [
          'config vpn ipsec phase2-interface',
          '    edit "to_Branch_p2"',
          '        set phase1name "to_Branch"',
          '        set proposal aes256-sha256',
          '        set src-subnet 10.10.1.0 255.255.255.0',
          '        set dst-subnet 10.20.2.0 255.255.255.0',
          '    next',
          'end'
        ]
      }
    },
    rootCause: {
      category: 'ipsec-p2',
      semanticKeys: ['ipsec-flow-drop', 'ipsec-ike-noprop', 'ipsec-tun-sa0', 'ipsec-tun-dst'],
      summary: 'Phase 1 is up, but Phase 2 quick-mode selector dst-subnet is misconfigured as 10.20.2.0/24 instead of 10.20.5.0/24—causing Phase 2 negotiation to fail (sa=0, no proposal chosen) and debug flow to drop packets with "No matching IPsec selector, drop".',
      fix: 'Update the local Phase 2 dst-subnet on to_Branch_p2 to 10.20.5.0/24 to match the Branch peer (or align both peers on 0.0.0.0/0 route-based selectors), verify proposals/PFS match, and confirm sa=1 in diagnose vpn tunnel list.',
      provenance: 'kb',
      sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517'
    },
    keyLineSemanticKeys: ['ipsec-gw-p1', 'ipsec-gw-p2zero', 'ipsec-flow-pol'],
    pipeline: {
      type: 'packet',
      failingHopId: 'fgt-hq',
      dropStage: 'egress',
      stages: [
        { id: 'ingress', label: 'Ingress (port1)', status: 'passed', detail: 'Packet arrived from HQ-PC1 (10.10.1.50).' },
        { id: 'dnat', label: 'DNAT (VIP)', status: 'passed', detail: 'No VIP matched; destination stays 10.20.5.10.' },
        { id: 'route-rpf', label: 'Routing & RPF', status: 'passed', detail: 'RPF passed on port1; static route sends 10.20.5.0/24 via to_Branch.' },
        { id: 'policy', label: 'Forward Policy', status: 'passed', detail: 'Allowed by Policy-6 (route-based VPN accept policy).' },
        { id: 'snat', label: 'SNAT', status: 'passed', detail: 'No SNAT on VPN policy (correct).' },
        { id: 'egress', label: 'Egress: IPsec P2', status: 'drop', statusLabel: 'DROP', detail: 'No matching Phase 2 selector (dst configured 10.20.2.0/24 vs 10.20.5.0/24); sa=0.' }
      ]
    },
    hints: [
      {
        title: 'Where to look',
        text: 'Check Phase 1 vs Phase 2 SA status first—confirm whether the tunnel is failing in IKE Phase 1, Phase 2 selectors/proposals, routing, or policy.'
      },
      {
        title: 'Which command',
        text: 'Run diagnose vpn ike gateway list and diagnose vpn tunnel list, then use either diagnose debug flow or diagnose vpn ike log filter rem-addr4 + diagnose debug application ike -1.'
      },
      {
        title: 'Which line',
        text: 'Compare the proxyid sa= state and dst selector in tunnel list against 10.20.5.10, and look for "No matching IPsec selector, drop" in debug flow or "no proposal chosen" in IKE debug.'
      }
    ],
    decodes: {
      'ipsec-gw-p1': {
        sampleLine: 'IKE SA: created 1/1  established 1/1',
        preCommit: 'Phase 1 IKE SA creation and establishment counters.',
        postCommit: 'Phase 1 is healthy and established—rules out UDP 500/4500 reachability and Phase 1 PSK/proposal mismatches.',
        wrongSelectionHint: 'This line shows Phase 1 IKE SA is healthy (1/1 established); Phase 1 is not the failure.',
        normalLooksLike: 'Both IKE SA and IPsec SA should show established >= 1.',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands'
      },
      'ipsec-gw-p2zero': {
        sampleLine: 'IPsec SA: created 0/4  established 0/0',
        preCommit: 'Phase 2 IPsec SA counters showing created vs established counts.',
        postCommit: 'Phase 2 SAs are not established (0/0) despite Phase 1 being up—points squarely to a Phase 2 selector, proposal, or PFS mismatch.',
        wrongSelectionHint: 'This gateway summary shows Phase 2 SA count is 0/0, which is a symptom rather than the detailed selector or negotiation failure.',
        normalLooksLike: 'IPsec SA: created 1/1 established 1/1.',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands'
      },
      'ipsec-tun-sa0': {
        sampleLine: 'proxyid=to_Branch_p2 proto=0 sa=0 ref=1 serial=1',
        preCommit: 'Phase 2 proxy-ID entry reporting its Security Association (sa=) state.',
        postCommit: 'ROOT CAUSE EVIDENCE: sa=0 means Phase 2 SA is down. Combined with the dst selector 10.20.2.0/24 below, traffic for 10.20.5.10 cannot match.',
        normalLooksLike: 'sa=1 with active enc/dec packet counters.',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands'
      },
      'ipsec-tun-src': {
        sampleLine: 'src: 0:10.10.1.0-10.10.1.255:0',
        preCommit: 'Configured Phase 2 local (source) traffic selector range.',
        postCommit: 'Local source selector 10.10.1.0/24 correctly includes HQ-PC1 (10.10.1.50).',
        wrongSelectionHint: 'This local source selector (10.10.1.0/24) already covers HQ-PC1 (10.10.1.50) correctly.',
        normalLooksLike: 'src: 0:10.10.1.0-10.10.1.255:0 (matches HQ LAN).',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands'
      },
      'ipsec-tun-dst': {
        sampleLine: 'dst: 0:10.20.2.0-10.20.2.255:0',
        preCommit: 'Configured Phase 2 remote (destination) traffic selector range.',
        postCommit: 'ROOT CAUSE CONFIG: Destination selector covers 10.20.2.0/24 instead of the target subnet 10.20.5.0/24.',
        normalLooksLike: 'dst: 0:10.20.5.0-10.20.5.255:0 (or 0.0.0.0/0 on both peers).',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands'
      },
      'ipsec-flow-pol': {
        sampleLine: 'msg="Allowed by Policy-6:"',
        preCommit: 'Firewall policy decision permitting the flow toward tunnel interface to_Branch.',
        postCommit: 'Routing and firewall Policy 6 both succeeded—the drop happens after policy during IPsec tunnel handoff.',
        wrongSelectionHint: 'This line shows Policy 6 allowed the packet; forward policy did not drop it.',
        normalLooksLike: 'Followed by "enter IPsec tunnel-..." and "encrypted, and send to ...".',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'
      },
      'ipsec-flow-drop': {
        sampleLine: 'msg="No matching IPsec selector, drop"',
        preCommit: 'IPsec output check inside ipsec_common_output4.',
        postCommit: 'ROOT CAUSE: Packet entered tunnel to_Branch, but destination 10.20.5.10 does not match any active Phase 2 selector (dst selector is 10.20.2.0/24 and sa=0).',
        normalLooksLike: 'Working traffic prints: msg="encrypted, and send to 203.0.113.2 with source 198.51.100.1".',
        provenance: 'kb',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826'
      },
      'ipsec-ike-noprop': {
        sampleLine: 'received informational notification NO-PROPOSAL-CHOSEN (no proposal chosen)',
        preCommit: 'IKEv1 Quick Mode peer notification message.',
        postCommit: 'ROOT CAUSE: "no proposal chosen" (as opposed to "no SA proposal chosen" for Phase 1) indicates Phase 2 mismatch—here caused by mismatched Phase 2 selectors.',
        normalLooksLike: 'Peer accepts Quick Mode and installs inbound/outbound ESP SPIs.',
        provenance: 'kb',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-understanding-message-no-proposal-chosen-and-no-sa-proposal-chosen-in-ike-debug-log-127896'
      }
    },
    expectedSequence: [
      { command: 'diagnose vpn ike gateway list', matchPatterns: ['diagnose vpn ike gateway list'], why: 'Confirm Phase 1 is established and check IPsec SA count.' },
      { command: 'diagnose vpn tunnel list', matchPatterns: ['diagnose vpn tunnel list'], why: 'Inspect Phase 2 sa= status and src/dst quick-mode selectors.' },
      { command: 'diagnose vpn ike log filter rem-addr4 203.0.113.2', matchPatterns: ['diagnose vpn ike log filter', 'diagnose debug flow filter'], why: 'Filter IKE debug (7.4.1+ syntax) or debug flow before enabling debug.' },
      { command: 'diagnose debug application ike -1', matchPatterns: ['diagnose debug application ike -1', 'diagnose debug flow trace start'], why: 'Arm IKE debug or flow trace.' },
      { command: 'diagnose debug enable', matchPatterns: ['diagnose debug enable'], why: 'Enable console debug before triggering traffic.' },
      { command: 'diagnose debug disable', matchPatterns: ['diagnose debug disable'], why: 'Stop printing debug output to the console.' },
      { command: 'diagnose debug reset', matchPatterns: ['diagnose debug reset'], why: 'Stop and reset all background debugs cleanly.' }
    ],
    interview: {
      modelAnswer: 'I start with diagnose vpn ike gateway list to separate Phase 1 from Phase 2: Phase 1 is established (1/1), while IPsec SA is 0/0. Next, diagnose vpn tunnel list shows proxyid to_Branch_p2 has sa=0 and a dst selector of 10.20.2.0/24 instead of 10.20.5.0/24. Filtering with diagnose vpn ike log filter rem-addr4 203.0.113.2 (FortiOS 7.4.1+ syntax) and diagnose debug application ike -1 confirms "no proposal chosen", and diagnose debug flow confirms Policy 6 allows the packet before dropping with "No matching IPsec selector, drop". I would update the local Phase 2 dst-subnet to 10.20.5.0/24 to match the Branch peer, verify sa=1, and run diagnose debug disable and diagnose debug reset.',
      selfCheckPoints: [
        'Separated Phase 1 (established) from Phase 2 (sa=0) using ike gateway list & tunnel list',
        'Used FortiOS 7.4.1+ syntax (diagnose vpn ike log filter rem-addr4, not old log-filter dst-addr4)',
        'Distinguished "no proposal chosen" (Phase 2) vs "no SA proposal chosen" (Phase 1)',
        'Spotted the wrong dst selector 10.20.2.0/24 vs 10.20.5.0/24 and "No matching IPsec selector, drop"',
        'Mentioned debug cleanup (disable + reset)'
      ],
      followUps: [
        'What is the difference between "no SA proposal chosen" and "no proposal chosen" in FortiGate IKE debug?',
        'What else causes "No matching IPsec selector, drop" when selectors DO look right? (Hint: NAT accidentally enabled on the VPN firewall policy!)',
        'In diagnose vpn tunnel list, if enc packets are increasing but dec stays 0, where is the fault?'
      ]
    }
  };

  root.FGT_SCENARIOS = root.FGT_SCENARIOS || [];
  root.FGT_SCENARIOS.push(SCENARIO);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SCENARIO;
  }
})(typeof window !== 'undefined' ? window : globalThis);
