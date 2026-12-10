(function (root) {
  'use strict';

  const { ticket, out, DOCS } = root.FGT_TICKETS || require('./helpers.js');
  const KB = 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-understanding-message-no-proposal-chosen-and-no-sa-proposal-chosen-in-ike-debug-log-127896';
  const IKE = `${DOCS}44240/ipsec-related-diagnose-commands`;

  const SCENARIO = ticket({
    id: 'ipsec-phase1',
    ticketCode: 'TKT-008',
    title: 'Tunnel to the new data centre never comes up',
    category: 'IPsec',
    difficulty: 2,
    estimatedMinutes: 10,
    prompt: 'FGT-HQ # ',
    reportedAt: '10:30',
    impact: 'No connectivity from HQ to the data centre subnet',
    symptom: 'Tunnel to_DC (peer 203.0.113.77) was configured this morning and has never established. The data centre team says their side expects AES256 with SHA256 and DH group 14.',
    ikeTunnelMeta: { name: 'to_DC', localGw: '198.51.100.1', remoteGw: '203.0.113.77' },
    nodes: [
      ['fgt', 'FGT-HQ', 'firewall', 'wan1: 198.51.100.1', 'Tunnel: to_DC'],
      ['dc', 'DC peer', 'router', '203.0.113.77', 'AES256-SHA256, DH 14']
    ],
    links: ['IPsec: to_DC'],
    debugSequence: true,
    traffic: [{
      id: 'bring-up',
      label: 'HQ host (10.10.1.50) -> DC host (10.30.1.10), triggers IKE',
      packet: { src: '10.10.1.50', dst: '10.30.1.10', proto: 6, sport: 52000, dport: 443 },
      ikeOutput: {
        provenance: 'adapted',
        sourceUrl: KB,
        note: 'Adapted from the Fortinet KB Phase 1 proposal error.',
        lines: [
          { text: 'ike 0:to_DC:7: initiator: main mode is sending 1st message...', semanticKey: 'p1-send' },
          { text: 'ike 0:to_DC:7: received informational notification NO-PROPOSAL-CHOSEN', semanticKey: 'p1-notify' },
          { text: 'ike 0:to_DC:7: no SA proposal chosen', semanticKey: 'p1-noprop' }
        ]
      }
    }],
    outputs: {
      'vpn.ike.gateway.list': out('adapted', IKE, ['vd: root/0', 'name: to_DC', 'version: 1', 'interface: wan1 3', 'addr: 198.51.100.1:500 -> 203.0.113.77:500', ['IKE SA: created 0/9  established 0/0', 'p1-zero'], 'IPsec SA: created 0/0  established 0/0']),
      'vpn.ipsec.summary': out('synthetic', IKE, ["'to_DC' 203.0.113.77:0  selectors(total,up): 1/0  rx(pkt,err): 0/0  tx(pkt,err): 0/0"]),
      'show.vpn.phase1': out('synthetic', `${DOCS}790613/phase-1-configuration`, [
        'config vpn ipsec phase1-interface', '    edit "to_DC"', '        set interface "wan1"',
        ['        set proposal aes128-sha1', 'p1-cfg'],
        ['        set dhgrp 14', 'p1-dh'],
        '        set remote-gw 203.0.113.77', '        set psksecret ENC ********', '    next', 'end'
      ]),
      'router.table.all': out('synthetic', IKE, ['Routing table for VRF=0', 'S*      0.0.0.0/0 [10/0] via 198.51.100.254, wan1', 'C       198.51.100.0/24 is directly connected, wan1'])
    },
    rootCause: {
      category: 'ipsec-p1',
      semanticKeys: ['p1-noprop', 'p1-cfg'],
      summary: 'Phase 1 proposals do not match: HQ offers aes128-sha1 while the peer expects aes256-sha256, so the IKE debug reports "no SA proposal chosen".',
      fix: 'config vpn ipsec phase1-interface, edit to_DC, set proposal aes256-sha256. Keep DH group 14. Confirm IKE SA established in diagnose vpn ike gateway list.',
      provenance: 'kb',
      sourceUrl: KB
    },
    keyLineSemanticKeys: ['p1-zero', 'p1-notify'],
    pipelineType: 'control',
    failingHopId: 'dc',
    stages: [
      ['reach', 'IKE reachability', 'passed', 'The peer answers on UDP 500.'],
      ['p1', 'Phase 1 proposal', 'drop', 'Encryption and authentication proposals do not match.'],
      ['p2', 'Phase 2', 'not-reached', 'Phase 2 cannot start without Phase 1.']
    ],
    hints: [
      'Find out which IKE phase fails before reading any selector.',
      'Run diagnose vpn ike gateway list, filter IKE debug on the peer, then show vpn ipsec phase1-interface.',
      'Read the notification text exactly, then compare the proposal with what the peer expects.'
    ],
    decodes: {
      'p1-zero': ['IKE SA: created 0/9 established 0/0', 'Phase 1 SA counters.', 'Attempts are made but none establishes, so the failure is in Phase 1.', 'established 1/1', 'docs', IKE, 'This shows Phase 1 is down, not why.'],
      'p1-send': ['initiator: main mode is sending 1st message...', 'First IKE message from the initiator.', 'The local unit starts negotiating.', 'Followed by negotiation result.', 'synthetic', KB, 'Sending the first message is normal.'],
      'p1-notify': ['received informational notification NO-PROPOSAL-CHOSEN', 'Notification returned by the peer.', 'The peer rejects the offer.', 'No notification.', 'kb', KB, 'Close. Mark the line that names the phase through its wording, or the setting that causes it.'],
      'p1-noprop': ['no SA proposal chosen', 'IKE daemon verdict on the negotiation.', '"no SA proposal chosen" is the Phase 1 wording, so encryption, hash or DH group differ.', 'negotiation result with a matched proposal.', 'kb', KB],
      'p1-cfg': ['set proposal aes128-sha1', 'Encryption and hash offered by Phase 1.', 'The peer expects aes256-sha256, so this offer is rejected.', 'set proposal aes256-sha256', 'synthetic', `${DOCS}790613/phase-1-configuration`],
      'p1-dh': ['set dhgrp 14', 'Diffie-Hellman group offered.', 'DH group already matches the peer.', 'Same group on both peers.', 'synthetic', `${DOCS}790613/phase-1-configuration`, 'The DH group matches what the peer expects.']
    },
    steps: [
      ['diagnose vpn ike gateway list', 'Check whether Phase 1 establishes.'],
      ['diagnose vpn ike log filter rem-addr4 203.0.113.77', 'Limit IKE debug to this peer (7.4.1+ and 8.0 syntax).'],
      ['diagnose debug application ike -1', 'Arm IKE debug.'],
      ['diagnose debug enable', 'Start printing, then trigger traffic.'],
      ['show vpn ipsec phase1-interface', 'Compare the offered proposal with the peer.'],
      ['diagnose debug disable', 'Stop debug output.'],
      ['diagnose debug reset', 'Reset debug settings.']
    ],
    interview: {
      modelAnswer: 'diagnose vpn ike gateway list shows no established IKE SA, so I stay in Phase 1. I filter IKE debug to the peer, enable it and trigger traffic: the debug says no SA proposal chosen. show vpn ipsec phase1-interface shows aes128-sha1 while the peer expects aes256-sha256. I change the proposal, verify the SA establishes, then disable and reset debug.',
      selfCheckPoints: ['Identified Phase 1 as the failing phase', 'Filtered IKE debug with current syntax', 'Matched the message to the proposal setting', 'Cleaned up debug'],
      followUps: ['Which message wording points to Phase 2 instead?', 'How would a wrong pre-shared key look different?']
    }
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = SCENARIO;
})(typeof window !== 'undefined' ? window : globalThis);
