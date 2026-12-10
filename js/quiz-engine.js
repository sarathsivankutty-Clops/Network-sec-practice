(function (root) {
  'use strict';

  function getCLITree() {
    if (root.FGTLab && root.FGTLab.CLITree) return root.FGTLab.CLITree;
    if (typeof require === 'function') return require('./cli-tree.js');
    throw new Error('FGTLab.CLITree must be loaded before quiz-engine.js');
  }

  function getStorage() {
    if (root.FGTLab && root.FGTLab.Storage) return root.FGTLab.Storage;
    if (typeof require === 'function') return require('./storage.js').Storage;
    return null;
  }

  // detail: the quoted msg= text or command that tells otherwise identical stems apart.
  function withDetail(q) {
    const m = /msg="([^"]*)"/.exec(q.codeLine || '');
    return { ...q, detail: m ? m[1] : (q.codeLine || q.displayAnswer || '') };
  }

  const BASE_QUESTIONS = [
    {
      id: 'df-rpf',
      set: 'debug-flow',
      type: 'mcq',
      prompt: 'What does this debug flow message mean?',
      codeLine: 'msg="reverse path check fail, drop"',
      options: [
        'No firewall policy matched the ingress/egress interfaces',
        'No route back to the source subnet via the ingress interface (RPF / anti-spoofing)',
        'Phase 2 IPsec quick-mode selector mismatch',
        'Traffic shaper exceeded maximum bandwidth quota'
      ],
      correctIndex: 1,
      explanation: 'FortiGate RPF requires a route back to the packet source through the ingress interface. Usually caused by asymmetric routing or a stale static route.',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/technical-tip-details-about-fortios-rpf-reverse-path-forwarding-also-called-anti-spoofing-92809' }
    },
    {
      id: 'df-policy0',
      set: 'debug-flow',
      type: 'mcq',
      prompt: 'What does this debug flow message mean?',
      codeLine: 'msg="Denied by forward policy check (policy 0)"',
      options: [
        'Packet reached FortiGate management interface and allowaccess refused it',
        'No active route to the destination IP exists in the FIB',
        'No matching forward firewall policy (implicit deny) or an explicit deny rule',
        'Hardware NPU offloaded the session'
      ],
      correctIndex: 2,
      explanation: 'Policy 0 is the FortiGate implicit deny rule (also seen with explicit deny rules or unaccepted captive-portal disclaimers).',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826' }
    },
    {
      id: 'df-iprope-in',
      set: 'debug-flow',
      type: 'mcq',
      prompt: 'What does this debug flow message mean?',
      codeLine: 'msg="iprope_in_check() check failed, drop"',
      options: [
        'Forwarding policy between LAN and WAN is missing',
        'Traffic destined to the FortiGate itself was refused (allowaccess, trusted hosts, local-in policy, or VIP/policy-route IP conflict)',
        'IKE Phase 1 pre-shared key mismatch',
        'Memory conserve mode is active'
      ],
      correctIndex: 1,
      explanation: 'iprope_in_check governs local-in traffic destined to the FortiGate itself: check interface allowaccess, admin trusted hosts, and local-in policies.',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826' }
    },
    {
      id: 'df-ipsec-sel',
      set: 'debug-flow',
      type: 'mcq',
      prompt: 'What does this debug flow message mean?',
      codeLine: 'msg="No matching IPsec selector, drop"',
      options: [
        'UDP 500 is blocked upstream by the ISP',
        'The packet does not match any active Phase 2 selector (or NAT is mistakenly enabled on the VPN policy)',
        'ARP resolution failed on the WAN gateway',
        'TCP SYN flood protection dropped the connection'
      ],
      correctIndex: 1,
      explanation: 'Packet entered the tunnel interface, but no active Phase 2 quick-mode selector matches its source/destination subnet (or SNAT changed its source IP before encryption).',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826' }
    },
    {
      id: 'df-cmd-filter',
      set: 'debug-flow',
      type: 'typed',
      prompt: 'Filter debug flow to trace traffic involving IP 10.10.20.15:',
      acceptedCanonicals: [
        'diagnose debug flow filter addr 10.10.20.15',
        'diagnose debug flow filter saddr 10.10.20.15',
        'diagnose debug flow filter daddr 10.10.20.15'
      ],
      displayAnswer: 'diagnose debug flow filter addr 10.10.20.15',
      explanation: 'Always filter debug flow before enabling console debug so you do not flood the terminal on a busy firewall.',
      provenance: { tier: 'docs', label: 'From Fortinet docs', sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow' }
    },
    {
      id: 'df-cmd-trace',
      set: 'debug-flow',
      type: 'typed',
      prompt: 'Start a debug flow trace for the next 10 matching packets:',
      acceptedCanonicals: ['diagnose debug flow trace start 10'],
      displayAnswer: 'diagnose debug flow trace start 10',
      explanation: 'trace start <N> arms tracing for N matching packets; pair with diagnose debug enable to print to console.',
      provenance: { tier: 'docs', label: 'From Fortinet docs', sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow' }
    },
    {
      id: 'sn-proto-state',
      set: 'session-nat',
      type: 'mcq',
      prompt: 'In diagnose sys session list for TCP (proto=6), what does proto_state=02 mean?',
      codeLine: 'session info: proto=6 proto_state=02 duration=8 expire=2 timeout=10',
      options: [
        'ESTABLISHED (handshake complete)',
        'SYN_SENT (SYN sent, waiting for SYN-ACK reply)',
        'FIN_WAIT (connection closing)',
        'TIME_WAIT (closed cleanly)'
      ],
      correctIndex: 1,
      explanation: 'For TCP sessions, second digit 1 = ESTABLISHED, 2 = SYN_SENT, 3 = SYN/SYN-ACK, 4 = FIN_WAIT, 5 = TIME_WAIT.',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621' }
    },
    {
      id: 'sn-act-snat',
      set: 'session-nat',
      type: 'mcq',
      prompt: 'In this session tuple, what is the post-SNAT source IP leaving the FortiGate?',
      codeLine: 'hook=post dir=org act=snat 10.10.1.40:51240->198.51.100.25:443(203.0.113.10:51240)',
      options: [
        '10.10.1.40',
        '198.51.100.25',
        '203.0.113.10',
        'No NAT was applied'
      ],
      correctIndex: 2,
      explanation: 'On hook=post dir=org act=snat, the IP:port inside parentheses (203.0.113.10:51240) is the translated source IP.',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621' }
    },
    {
      id: 'sn-cmd-filter',
      set: 'session-nat',
      type: 'typed',
      prompt: 'Filter the session table for source IP 10.10.1.40 before listing sessions:',
      acceptedCanonicals: ['diagnose sys session filter src 10.10.1.40'],
      displayAnswer: 'diagnose sys session filter src 10.10.1.40',
      explanation: 'Always filter sessions first so diagnose sys session list does not dump millions of lines and session clear never wipes all sessions.',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621' }
    },
    {
      id: 'ipsec-noprop',
      set: 'ipsec',
      type: 'mcq',
      prompt: 'In IKE debug, what is the difference between "no SA proposal chosen" and "no proposal chosen"?',
      codeLine: 'ike 0:to_Branch:42: received notify type NO_PROPOSAL_CHOSEN (no proposal chosen)',
      options: [
        '"no SA proposal chosen" = Phase 1 mismatch; "no proposal chosen" = typically Phase 2 / selector / PFS mismatch',
        '"no SA proposal chosen" = Phase 2; "no proposal chosen" = Phase 1',
        'Both mean UDP 500 is blocked upstream',
        'Both mean the interface is administratively down'
      ],
      correctIndex: 0,
      explanation: 'Fortinet KB 127896: "no SA proposal chosen" indicates Phase 1 mismatch; "no proposal chosen" indicates proposal/PFS/selector mismatch, commonly in Phase 2.',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-understanding-message-no-proposal-chosen-and-no-sa-proposal-chosen-in-ike-debug-log-127896' }
    },
    {
      id: 'ipsec-sa0',
      set: 'ipsec',
      type: 'mcq',
      prompt: 'In diagnose vpn tunnel list, what does sa=0 mean?',
      codeLine: 'proxyid=to_Branch_p2 proto=0 sa=0 ref=1 serial=1',
      options: [
        'Phase 2 SA is up and hardware offloaded',
        'Phase 2 SA is down / not negotiated',
        'DPD is disabled on the tunnel',
        'Tunnel is using IKEv2'
      ],
      correctIndex: 1,
      explanation: 'sa=1 means Phase 2 IPsec SA is established; sa=0 means Phase 2 has not negotiated (check selectors, proposals, PFS, or firewall policy).',
      provenance: { tier: 'docs', label: 'From Fortinet docs', sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/44240/ipsec-related-diagnose-commands' }
    },
    {
      id: 'ipsec-cmd-filter74',
      set: 'ipsec',
      type: 'typed',
      prompt: 'Set the FortiOS 7.4.1+ IKE debug log filter for remote peer 203.0.113.2:',
      acceptedCanonicals: ['diagnose vpn ike log filter rem-addr4 203.0.113.2'],
      displayAnswer: 'diagnose vpn ike log filter rem-addr4 203.0.113.2',
      explanation: 'FortiOS 7.4.1 replaced "diagnose vpn ike log-filter dst-addr4" with "diagnose vpn ike log filter rem-addr4".',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517' }
    },
    {
      id: 'cl-disable-vs-reset',
      set: 'cleanup',
      type: 'mcq',
      prompt: 'Why is running only "diagnose debug disable" NOT enough after finishing a debug session?',
      codeLine: 'diagnose debug disable',
      options: [
        'It reboots the FortiGate',
        'It stops printing to console, but armed debug flags keep running in the background until diagnose debug reset',
        'It clears all firewall policies',
        'It deletes active IPsec tunnels'
      ],
      correctIndex: 1,
      explanation: 'Always follow diagnose debug disable with diagnose debug reset (and flow trace stop / filter clear) so background debugs stop consuming CPU.',
      provenance: { tier: 'docs', label: 'From Fortinet docs', sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet' }
    },
    {
      id: 'cl-cmd-reset',
      set: 'cleanup',
      type: 'typed',
      prompt: 'Stop and reset all foreground and background debugs on FortiGate:',
      acceptedCanonicals: ['diagnose debug reset'],
      displayAnswer: 'diagnose debug reset',
      explanation: 'diagnose debug reset stops all active application and flow debugs.',
      provenance: { tier: 'docs', label: 'From Fortinet docs', sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet' }
    },
    {
      id: 'cl-cmd-ike-clear',
      set: 'cleanup',
      type: 'typed',
      prompt: 'Clear active IKE log filters on FortiOS 7.4.1+:',
      acceptedCanonicals: ['diagnose vpn ike log filter clear'],
      displayAnswer: 'diagnose vpn ike log filter clear',
      explanation: 'On FortiOS 7.4.1+, clear IKE log filters with "diagnose vpn ike log filter clear" (no hyphen).',
      provenance: { tier: 'kb', label: 'Fortinet KB', sourceUrl: 'https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517' }
    }
  ].map(withDetail);

  const QUIZ_SETS = [
    { id: 'mixed', label: 'Mixed (Due & Missed)' },
    { id: 'debug-flow', label: 'Debug flow messages' },
    { id: 'session-nat', label: 'Session & NAT fields' },
    { id: 'ipsec', label: 'IPsec states & 7.4 syntax' },
    { id: 'cleanup', label: 'Cleanup & production safety' },
    { id: 'exam-misses', label: 'Missed exam questions' }
  ];

  function buildMissedCommandQuestions(storage) {
    if (!storage) return [];
    const missed = storage.getMissedCommands() || [];
    const cliTree = getCLITree();
    return missed
      .filter((item) => !item.command.includes('&&'))
      .map((item, idx) => ({
        id: `missed-${idx}-${item.command.replace(/[^a-z0-9]/gi, '_').slice(0, 24)}`,
        set: 'mixed',
        type: 'typed',
        prompt: `From your recent lab misses — type the command to: ${item.why}`,
        acceptedCanonicals: [cliTree.normalizeCommand(item.command)],
        displayAnswer: item.command,
        explanation: `Missed ${item.missCount} time(s) in previous runs (${item.category}).`,
        provenance: { tier: 'adapted', label: 'From your missed runs', sourceUrl: '' }
      }))
      .map(withDetail);
  }

  // shortcut: only single-answer exam misses fit the quiz card; the others are reviewed in the exam report.
  function buildExamMissQuestions(storage) {
    if (!storage) return [];
    return (root.FGT_EXAM || [])
      .filter((q) => q.type === 'single' && storage.getQuizBox(q.id).missCount > 0)
      .map((q) => {
        const options = q.answer.concat(q.wrong).sort();
        return {
          id: q.id,
          set: 'exam-misses',
          type: 'mcq',
          prompt: q.prompt,
          options,
          correctIndex: options.indexOf(q.answer[0]),
          explanation: q.explanation,
          provenance: { tier: 'adapted', label: 'Written from Fortinet docs', sourceUrl: q.sourceUrl }
        };
      })
      .map(withDetail);
  }

  function getQuestionsForSet(setId, storageOverride) {
    const storage = storageOverride || getStorage();
    const missedQs = buildMissedCommandQuestions(storage);
    const examQs = buildExamMissQuestions(storage);
    if (setId === 'exam-misses') return examQs;
    const all = BASE_QUESTIONS.concat(missedQs, examQs);

    if (setId && setId !== 'mixed') {
      return BASE_QUESTIONS.filter((q) => q.set === setId);
    }

    const now = Date.now();
    const due = all.filter((q) => {
      if (!storage) return true;
      const box = storage.getQuizBox(q.id);
      return box.nextDueAt <= now;
    });
    return due.length ? due : all;
  }

  function getDueCount(storageOverride) {
    const storage = storageOverride || getStorage();
    if (!storage) return BASE_QUESTIONS.length;
    const now = Date.now();
    const all = BASE_QUESTIONS.concat(buildMissedCommandQuestions(storage), buildExamMissQuestions(storage));
    return all.filter((q) => storage.getQuizBox(q.id).nextDueAt <= now).length;
  }

  function gradeAnswer(question, userAnswer, storageOverride) {
    const storage = storageOverride || getStorage();
    const cliTree = getCLITree();
    let isCorrect = false;
    let correctAnswer = '';

    if (question.type === 'mcq') {
      isCorrect = Number(userAnswer) === Number(question.correctIndex);
      correctAnswer = question.options[question.correctIndex];
    } else {
      const normalized = cliTree.normalizeCommand(String(userAnswer || ''));
      const accepted = (question.acceptedCanonicals || []).map((c) => cliTree.normalizeCommand(c));
      isCorrect = accepted.includes(normalized);
      correctAnswer = question.displayAnswer;
    }

    const boxInfo = storage ? storage.recordQuizResult(question.id, isCorrect) : { box: isCorrect ? 2 : 1 };

    return {
      isCorrect,
      correctAnswer,
      explanation: question.explanation,
      provenance: question.provenance,
      box: boxInfo.box
    };
  }

  const QuizEngine = {
    QUIZ_SETS,
    BASE_QUESTIONS,
    getQuestionsForSet,
    getDueCount,
    gradeAnswer
  };

  root.FGTLab = root.FGTLab || {};
  root.FGTLab.QuizEngine = QuizEngine;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = QuizEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
