(function (root) {
  'use strict';

  const { ticket, out, DOCS } = root.FGT_TICKETS || require('./helpers.js');
  const SRC = `${DOCS}57664/configuring-web-filter-to-exempt-urls-from-other-security-profiles`;

  const SCENARIO = ticket({
    id: 'webfilter-block',
    ticketCode: 'TKT-012',
    title: 'A partner documentation site is suddenly blocked',
    category: 'Web filter',
    difficulty: 2,
    estimatedMinutes: 8,
    prompt: 'FGT-HQ # ',
    reportedAt: '15:20',
    impact: 'Staff cannot read partner documentation',
    symptom: 'Users get a block page for http://docs.partner-bank.com since yesterday. The site\'s web category is allowed in the profile, and other business sites load.',
    nodes: [
      ['pc', 'User-PC', 'host', '10.10.1.60', 'LAN'],
      ['fgt', 'FGT-HQ', 'firewall', 'port2: 10.10.1.1', 'Web filter on policy 2'],
      ['web', 'docs.partner-bank.com', 'server', '198.51.100.120', 'TCP/80']
    ],
    links: ['port2', 'port1'],
    traffic: [{ id: 'browse', label: 'User-PC (10.10.1.60) -> docs.partner-bank.com TCP/80', packet: { src: '10.10.1.60', dst: '198.51.100.120', proto: 6, sport: 56010, dport: 80 } }],
    outputs: {
      'exec.log.display': out('synthetic', SRC, [['type="utm" subtype="webfilter" eventtype="urlfilter" action="blocked" srcip=10.10.1.60 hostname="docs.partner-bank.com" urlfilteridx=3 msg="URL was blocked because it is in the URL filter list"', 'wf-log']], 'Illustrative log wording written for this simulator.'),
      'show.webfilter.profile': out('synthetic', SRC, ['config webfilter profile', '    edit "corp"', '        config web', ['            set urlfilter-table 2', 'wf-table'], '        end', '    next', 'end']),
      'show.webfilter.urlfilter': out('synthetic', SRC, [
        'config webfilter urlfilter', '    edit 2', '        set name "corp-list"', '        config entries',
        '            edit 3', ['                set url "*bank.com"', 'wf-url'], '                set type wildcard', ['                set action block', 'wf-action'], '            next',
        '        end', '    next', 'end'
      ]),
      'show.firewall.policy': out('synthetic', SRC, ['config firewall policy', '    edit 2', '        set srcintf "port2"', '        set dstintf "port1"', '        set action accept', '        set utm-status enable', '        set webfilter-profile "corp"', '        set nat enable', '    next', 'end']),
      'debug.rating': out('synthetic', SRC, ['Locale       : english', 'Service      : Web-filter', 'Status       : Enable'])
    },
    rootCause: {
      category: 'webfilter',
      semanticKeys: ['wf-url', 'wf-log'],
      summary: 'The block comes from the static URL filter, not from the FortiGuard category: entry 3 blocks the wildcard *bank.com, which also matches docs.partner-bank.com.',
      fix: 'Narrow the wildcard to the hosts that must be blocked, or add an entry for docs.partner-bank.com with the intended action above entry 3. Retest and check the web filter log.',
      provenance: 'synthetic',
      sourceUrl: SRC
    },
    keyLineSemanticKeys: ['wf-table', 'wf-action'],
    pipelineType: 'control',
    failingHopId: 'fgt',
    stages: [
      ['policy', 'Policy match', 'passed', 'Policy 2 accepts and applies web filter "corp".'],
      ['urlfilter', 'Static URL filter', 'drop', 'Wildcard *bank.com matches the host and blocks it.'],
      ['category', 'FortiGuard category', 'not-reached', 'The URL filter decides first.']
    ],
    hints: [
      'The category is allowed, so find out which part of the web filter made the decision.',
      'Run execute log display, show webfilter profile and show webfilter urlfilter.',
      'Match the index in the log to the entry in the URL filter table.'
    ],
    decodes: {
      'wf-log': ['eventtype="urlfilter" action="blocked" urlfilteridx=3', 'Web filter log entry.', 'eventtype urlfilter and the index point at static URL filter entry 3, not a category.', 'No block for this hostname.', 'synthetic', SRC],
      'wf-url': ['set url "*bank.com"', 'Pattern of one URL filter entry.', 'The wildcard is far too broad and catches any host ending in bank.com.', 'A pattern limited to the intended hosts.', 'synthetic', SRC],
      'wf-table': ['set urlfilter-table 2', 'URL filter table used by the profile.', 'Connects the profile to the table that holds the entry.', 'Same.', 'docs', SRC, 'This only links the table. Find the entry that matched.'],
      'wf-action': ['set action block', 'Action of the URL filter entry.', 'Blocking is intended for this list. The pattern is the problem.', 'Depends on the entry.', 'synthetic', SRC, 'The action is only a problem because of what the entry matches.']
    },
    steps: [
      ['execute log display', 'Find which filter blocked the request.'],
      ['show webfilter profile', 'Find the URL filter table used.'],
      ['show webfilter urlfilter', 'Read the matching entry.']
    ],
    interview: {
      modelAnswer: 'Since the category is allowed, I read the web filter log: the event type is urlfilter with an entry index. show webfilter profile shows table 2, and show webfilter urlfilter shows entry 3 blocking the wildcard *bank.com, which matches the partner host. I would narrow the pattern or add a more specific entry above it, then retest and recheck the log.',
      selfCheckPoints: ['Used the log to identify the deciding filter', 'Distinguished URL filter from category filtering', 'Fixed the pattern without disabling the filter', 'Verified in the log'],
      followUps: ['What is the difference between the exempt and allow actions?', 'When would you use a web rating override instead?']
    }
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = SCENARIO;
})(typeof window !== 'undefined' ? window : globalThis);
