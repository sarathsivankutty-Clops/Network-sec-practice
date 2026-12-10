(function (root) {
  'use strict';

  const SCENARIO = {
    id: 'wrong-nat',
    ticketCode: 'TKT-004',
    title: 'Billing server cannot complete HTTPS handshake to Partner API',
    category: 'Policy/NAT',
    difficulty: 2,
    estimatedMinutes: 10,
    fortiosVersion: '7.4.4',
    prompt: 'FGT-EDGE # ',
    reportedAt: '14:05',
    impact: 'Internal billing host 10.10.1.40 cannot complete TLS handshake to Partner API 198.51.100.25:443',
    symptom: 'Partner firewall only allows traffic from our dedicated IP pool address 203.0.113.50 (Partner-SNAT-Pool). Billing server 10.10.1.40 times out trying to reach 198.51.100.25:443 even though traffic matches Policy 4.',
    topology: {
      nodes: [
        { id: 'billing-01', label: 'BILLING-01', role: 'host', ip: '10.10.1.40/24', sublabel: 'Internal LAN' },
        { id: 'fgt-edge', label: 'FGT-EDGE', role: 'firewall', ip: 'port1: 10.10.1.1 | wan1: 203.0.113.10', sublabel: 'Pool: 203.0.113.50' },
        { id: 'partner-api', label: 'Partner API', role: 'server', ip: '198.51.100.25:443', sublabel: 'Allows only 203.0.113.50' }
      ],
      links: [
        { from: 'billing-01', to: 'fgt-edge', label: 'port1 (10.10.1.0/24)' },
        { from: 'fgt-edge', to: 'partner-api', label: 'wan1 (ISP -> Partner)' }
      ]
    },
    traffic: [
      {
        id: 'billing-to-partner-443',
        label: 'BILLING-01 (10.10.1.40) -> Partner API (198.51.100.25) TCP/443',
        packet: { src: '10.10.1.40', dst: '198.51.100.25', proto: 6, sport: 51240, dport: 443 },
        flowOutput: {
          provenance: 'adapted',
          sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow',
          note: 'Adapted from Fortinet 7.4 Admin Guide SNAT debug flow output.',
          lines: [
            { text: 'id=20085 trace_id=209 func=resolve_ip_tuple_fast line=2700 msg="vd-root:0 received a packet(proto=6, 10.10.1.40:51240->198.51.100.25:443) from port1. flag [S]"', semanticKey: 'nat-flow-recv' },
            { text: 'id=20085 trace_id=209 func=resolve_ip_tuple line=2799 msg="allocate a new session-00000e90"', semanticKey: 'nat-flow-sess' },
            { text: 'id=20085 trace_id=209 func=vf_ip4_route_input line=1543 msg="find a route: gw-203.0.113.1 via wan1"', semanticKey: 'nat-flow-route' },
            { text: 'id=20085 trace_id=209 func=get_new_addr line=1219 msg="find SNAT: IP-203.0.113.10, port-51240"', semanticKey: 'nat-flow-snat' },
            { text: 'id=20085 trace_id=209 func=fw_forward_handler line=317 msg="Allowed by Policy-4: SNAT"', semanticKey: 'nat-flow-pol' },
            { text: 'id=20085 trace_id=209 func=__ip_session_run_tuple line=1502 msg="SNAT 10.10.1.40->203.0.113.10:51240"', semanticKey: 'nat-flow-applied' }
          ]
        }
      }
    ],
    snifferCaptures: [
      {
        interfaces: ['port1', 'wan1'],
        hosts: ['10.10.1.40', '198.51.100.25', '203.0.113.10'],
        protocols: ['tcp'],
        ports: [443, 51240],
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/680228/performing-a-sniffer-trace-or-packet-capture',
        linesVerbose4: [
          { text: '0.102401 port1 in 10.10.1.40.51240 -> 198.51.100.25.443: syn 41102833', semanticKey: 'nat-sniff-in' },
          { text: '0.102512 wan1 out 203.0.113.10.51240 -> 198.51.100.25.443: syn 41102833', semanticKey: 'nat-sniff-out' }
        ],
        linesVerbose1: [
          { text: '0.102401 10.10.1.40.51240 -> 198.51.100.25.443: syn 41102833', semanticKey: 'nat-sniff-in' },
          { text: '0.102512 203.0.113.10.51240 -> 198.51.100.25.443: syn 41102833', semanticKey: 'nat-sniff-out' }
        ]
      }
    ],
    sessions: [
      {
        src: '10.10.1.40',
        dst: '198.51.100.25',
        sport: 51240,
        dport: 443,
        proto: 6,
        policyId: 4,
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621',
        lines: [
          { text: 'session info: proto=6 proto_state=02 duration=8 expire=2 timeout=10 flags=00000000', semanticKey: 'nat-sess-state' },
          { text: 'state=may_dirty', semanticKey: null },
          { text: 'statistic(bytes/packets/allow_err): org=180/3/1 reply=0/0/0 tuples=2', semanticKey: 'nat-sess-stats' },
          { text: 'orgin->sink: org pre->post, reply pre->post dev=4->3/3->4 gwy=203.0.113.1/10.10.1.40', semanticKey: null },
          { text: 'hook=post dir=org act=snat 10.10.1.40:51240->198.51.100.25:443(203.0.113.10:51240)', semanticKey: 'nat-sess-snat' },
          { text: 'hook=pre dir=reply act=dnat 198.51.100.25:443->203.0.113.10:51240(10.10.1.40:51240)', semanticKey: null },
          { text: 'misc=0 policy_id=4 auth_info=0 chk_client_info=0 vd=0', semanticKey: 'nat-sess-pol' }
        ]
      }
    ],
    outputs: {
      'show.firewall.policy': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884',
        lines: [
          'config firewall policy',
          '    edit 4',
          '        set name "Billing-to-Partner-API"',
          '        set srcintf "port1"',
          '        set dstintf "wan1"',
          '        set action accept',
          '        set srcaddr "BILLING-01_10.10.1.40"',
          '        set dstaddr "Partner_API_198.51.100.25"',
          '        set service "HTTPS"',
          '        set nat enable',
          '    next',
          'end'
        ]
      },
      'show.firewall.policy.4': {
        provenance: 'adapted',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-basic-fortigate-connectivity-diagnostics-94884',
        lines: [
          'config firewall policy',
          '    edit 4',
          '        set name "Billing-to-Partner-API"',
          '        set srcintf "port1"',
          '        set dstintf "wan1"',
          '        set action accept',
          '        set srcaddr "BILLING-01_10.10.1.40"',
          '        set dstaddr "Partner_API_198.51.100.25"',
          '        set service "HTTPS"',
          '        set nat enable',
          '    next',
          'end'
        ]
      },
      'show.firewall.ippool': {
        provenance: 'synthetic',
        note: 'Synthesized IP pool configuration block.',
        lines: [
          'config firewall ippool',
          '    edit "Partner-SNAT-Pool"',
          '        set startip 203.0.113.50',
          '        set endip 203.0.113.50',
          '        set arp-reply enable',
          '    next',
          'end'
        ]
      },
      'firewall.ippool.list': {
        provenance: 'synthetic',
        note: 'Synthesized IP pool runtime list (not found in dataset sources).',
        lines: [
          'ippool Partner-SNAT-Pool: type=overload startip=203.0.113.50 endip=203.0.113.50 active_sessions=0'
        ]
      },
      'show.firewall.vip': {
        provenance: 'synthetic',
        note: 'No inbound VIPs needed for this outbound SNAT flow.',
        lines: ['config firewall vip', 'end']
      },
      'router.table.all': {
        provenance: 'adapted',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/139692/routing-concepts',
        lines: [
          'Routing table for VRF=0',
          'S*      0.0.0.0/0 [10/0] via 203.0.113.1, wan1',
          'C       10.10.1.0/24 is directly connected, port1',
          'C       203.0.113.0/24 is directly connected, wan1'
        ]
      }
    },
    rootCause: {
      category: 'nat',
      semanticKeys: ['nat-sess-snat', 'nat-flow-snat', 'nat-flow-applied', 'nat-sniff-out'],
      summary: 'Policy 4 has "set nat enable" using the outgoing wan1 interface IP (203.0.113.10) instead of the dedicated IP pool Partner-SNAT-Pool (203.0.113.50), so the Partner API drops the unwhitelisted SYN packets.',
      fix: 'Edit firewall policy 4 to enable "set ippool enable" and bind "set poolname Partner-SNAT-Pool", then clear only the filtered stale session (diagnose sys session filter src 10.10.1.40 -> diagnose sys session clear) so new traffic uses 203.0.113.50.',
      provenance: 'kb',
      sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621'
    },
    keyLineSemanticKeys: ['nat-sess-state', 'nat-sess-stats', 'nat-flow-pol'],
    pipeline: {
      type: 'packet',
      failingHopId: 'fgt-edge',
      dropStage: 'snat',
      stages: [
        { id: 'ingress', label: 'Ingress (port1)', status: 'passed', detail: 'TCP SYN received from BILLING-01 (10.10.1.40).' },
        { id: 'dnat', label: 'DNAT (VIP)', status: 'passed', detail: 'No VIP matched; destination stays 198.51.100.25:443.' },
        { id: 'route-rpf', label: 'Routing & RPF', status: 'passed', detail: 'RPF passed on port1; default route matched via wan1 (gw 203.0.113.1).' },
        { id: 'policy', label: 'Forward Policy', status: 'passed', detail: 'Allowed by Policy-4: SNAT.' },
        { id: 'snat', label: 'SNAT', status: 'fault', statusLabel: 'WRONG RESULT', detail: 'Translated to wan1 IP 203.0.113.10 instead of whitelisted pool 203.0.113.50 (not dropped by FortiGate).' },
        { id: 'egress', label: 'Egress (wan1)', status: 'passed', detail: 'Packet left wan1 with wrong source IP; upstream Partner API silently drops SYN (reply=0).' }
      ]
    },
    hints: [
      {
        title: 'Where to look',
        text: 'Traffic is allowed by Policy 4 and leaves wan1, yet reply packets stay 0. Check what source IP FortiGate is translating 10.10.1.40 to.'
      },
      {
        title: 'Which command',
        text: 'Inspect the session table (diagnose sys session filter src 10.10.1.40 -> diagnose sys session list) or run diagnose debug flow, then compare against show firewall policy 4 and show firewall ippool.'
      },
      {
        title: 'Which line',
        text: 'Look at the address inside parentheses on the act=snat line in session list, or the "find SNAT: IP-..." line in debug flow.'
      }
    ],
    decodes: {
      'nat-sess-state': {
        sampleLine: 'session info: proto=6 proto_state=02 duration=8 expire=2 timeout=10',
        preCommit: 'TCP (proto=6) session state: second digit 2 = SYN_SENT (waiting for SYN-ACK).',
        postCommit: 'Confirms TCP handshake never completed (stuck at SYN_SENT because partner never replies).',
        wrongSelectionHint: 'proto_state=02 shows the TCP connection is stuck in SYN_SENT (no reply); that is a symptom rather than the cause.',
        normalLooksLike: 'Established TCP shows proto_state=01 with timeout=3600.',
        provenance: 'kb',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621'
      },
      'nat-sess-stats': {
        sampleLine: 'statistic(bytes/packets/allow_err): org=180/3/1 reply=0/0/0 tuples=2',
        preCommit: 'Packet counters in original (org) vs reply direction.',
        postCommit: '3 SYN packets sent out, 0 reply packets received—consistent with partner firewall silently dropping our unwhitelisted source IP.',
        wrongSelectionHint: 'reply=0/0/0 confirms no return packets arrived, which is a symptom rather than the translation detail causing it.',
        normalLooksLike: 'Both org and reply packet counts increment.',
        provenance: 'kb',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621'
      },
      'nat-sess-snat': {
        sampleLine: 'hook=post dir=org act=snat 10.10.1.40:51240->198.51.100.25:443(203.0.113.10:51240)',
        preCommit: 'Post-routing original-direction NAT tuple; the IP:port in parentheses is the translated source address.',
        postCommit: 'ROOT CAUSE: FortiGate is SNATing 10.10.1.40 to wan1 interface IP 203.0.113.10 instead of Partner-SNAT-Pool 203.0.113.50.',
        normalLooksLike: 'Should show (203.0.113.50:...) inside parentheses.',
        provenance: 'kb',
        sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621'
      },
      'nat-flow-snat': {
        sampleLine: 'func=get_new_addr line=1219 msg="find SNAT: IP-203.0.113.10, port-51240"',
        preCommit: 'SNAT address allocation line showing the chosen translated source IP and port.',
        postCommit: 'ROOT CAUSE: Policy 4 selected wan1 IP 203.0.113.10 instead of IP pool 203.0.113.50.',
        normalLooksLike: 'msg="find SNAT: IP-203.0.113.50, port-..."',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'
      },
      'nat-flow-applied': {
        sampleLine: 'msg="SNAT 10.10.1.40->203.0.113.10:51240"',
        preCommit: 'Packet source address rewritten on egress.',
        postCommit: 'ROOT CAUSE: Confirms the packet left FortiGate sourced from 203.0.113.10 instead of 203.0.113.50.',
        normalLooksLike: 'msg="SNAT 10.10.1.40->203.0.113.50:..."',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'
      },
      'nat-sniff-out': {
        sampleLine: '0.102512 wan1 out 203.0.113.10.51240 -> 198.51.100.25.443: syn 41102833',
        preCommit: 'Sniffer egress line on wan1 showing the post-NAT source IP leaving FortiGate.',
        postCommit: 'ROOT CAUSE: Proves packets exit wan1 with source IP 203.0.113.10 instead of whitelisted pool 203.0.113.50.',
        normalLooksLike: 'wan1 out 203.0.113.50.51240 -> 198.51.100.25.443',
        provenance: 'docs',
        sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/680228/performing-a-sniffer-trace-or-packet-capture'
      }
    },
    expectedSequence: [
      { command: 'diagnose sys session filter src 10.10.1.40', matchPatterns: ['diagnose sys session filter', 'diagnose debug flow filter'], why: 'Scope session table or debug flow to BILLING-01.' },
      { command: 'diagnose sys session list', matchPatterns: ['diagnose sys session list', 'diagnose debug flow trace start'], why: 'Inspect proto_state, reply counters, and the translated act=snat IP.' },
      { command: 'show firewall policy 4', matchPatterns: ['show firewall policy'], why: 'Verify NAT/ippool configuration on Policy 4.' },
      { command: 'show firewall ippool', matchPatterns: ['show firewall ippool', 'diagnose firewall ippool list'], why: 'Confirm Partner-SNAT-Pool (203.0.113.50) exists.', optional: true },
      { command: 'diagnose sys session filter clear', matchPatterns: ['diagnose sys session filter clear', 'diagnose debug disable', 'diagnose debug reset'], why: 'Clean up filters/debugs so leftover filters do not affect later commands.' }
    ],
    interview: {
      modelAnswer: 'I filter the session table with diagnose sys session filter src 10.10.1.40 and run diagnose sys session list (or trace with diagnose debug flow). The session is stuck in proto_state=02 (SYN_SENT) with reply=0/0/0, and hook=post dir=org act=snat shows the address in parentheses is 203.0.113.10—the wan1 interface IP—instead of the whitelisted 203.0.113.50 IP pool. Checking show firewall policy 4 confirms "set nat enable" without "set ippool enable" and "set poolname Partner-SNAT-Pool". I would attach the IP pool on policy 4, confirm arp-reply is enabled on the pool, safely clear only the filtered session (never unfiltered session clear!), and clean up any debug/session filters.',
      selfCheckPoints: [
        'Used session table (filter + list) or debug flow to inspect the exact translated SNAT IP',
        'Read proto_state=02 (SYN_SENT) and reply=0/0/0 as proof of no return handshake',
        'Spotted 203.0.113.10 in parentheses on act=snat / "find SNAT" vs expected 203.0.113.50',
        'Identified missing ippool binding on Policy 4 and verified Partner-SNAT-Pool config',
        'Noted safe filtered session clear & filter/debug cleanup'
      ],
      followUps: [
        'What happens if you run "diagnose sys session clear" without setting a session filter first?',
        'Why does "set arp-reply enable" matter on a FortiGate IP pool or VIP?',
        'What is the difference between policy-based NAT (IP pool on policy) and Central SNAT?'
      ]
    }
  };

  root.FGT_SCENARIOS = root.FGT_SCENARIOS || [];
  root.FGT_SCENARIOS.push(SCENARIO);
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SCENARIO;
  }
})(typeof window !== 'undefined' ? window : globalThis);
