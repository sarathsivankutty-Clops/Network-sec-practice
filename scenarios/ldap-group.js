(function (root) {
  'use strict';

  const { ticket, out, DOCS, SHEET } = root.FGT_TICKETS || require('./helpers.js');
  const LDAP = `${DOCS}102264/configuring-an-ldap-server`;
  const GROUP = 'https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/328136827/config-user-group';

  const SCENARIO = ticket({
    id: 'ldap-group',
    ticketCode: 'TKT-010',
    title: 'Finance user signs in but cannot open the finance application',
    category: 'Authentication',
    difficulty: 3,
    estimatedMinutes: 10,
    prompt: 'FGT-HQ # ',
    reportedAt: '09:45',
    impact: 'Finance staff cannot reach the finance application',
    symptom: 'User jdoe (10.10.4.21, test password Lab-Pass1) enters correct credentials on the firewall login page, but policy 8 for group Finance never allows the traffic to 10.50.0.15. The LDAP server is named AD-LDAP.',
    nodes: [
      ['pc', 'jdoe PC', 'host', '10.10.4.21', 'LAN'],
      ['fgt', 'FGT-HQ', 'firewall', 'port3: 10.10.4.1', 'Policy 8 needs group Finance'],
      ['dc', 'AD-LDAP', 'server', '10.10.0.5', 'dc=lab,dc=local']
    ],
    links: ['port3', 'LDAP'],
    traffic: [{ id: 'finance', label: 'jdoe (10.10.4.21) -> finance app (10.50.0.15) TCP/443', packet: { src: '10.10.4.21', dst: '10.50.0.15', proto: 6, sport: 53111, dport: 443 } }],
    outputs: {
      'test.authserver.ldap': out('synthetic', SHEET, [
        ["authenticate 'jdoe' against 'AD-LDAP' succeeded!", 'ld-ok'],
        'Group membership(s) - CN=Domain Users,CN=Users,DC=lab,DC=local',
        ['                      CN=Finance-Staff,OU=Groups,DC=lab,DC=local', 'ld-member']
      ]),
      'show.user.group': out('synthetic', GROUP, [
        'config user group', '    edit "Finance"', '        set member "AD-LDAP"', '        config match', '            edit 1', '                set server-name "AD-LDAP"',
        ['                set group-name "CN=Finance,OU=Groups,DC=lab,DC=local"', 'ld-match'],
        '            next', '        end', '    next', 'end'
      ]),
      'show.user.ldap': out('synthetic', LDAP, ['config user ldap', '    edit "AD-LDAP"', '        set server "10.10.0.5"', '        set cnid "sAMAccountName"', '        set dn "dc=lab,dc=local"', '        set type regular', '    next', 'end']),
      'firewall.auth.list': out('synthetic', SHEET, [['(no authenticated users in group Finance)', 'ld-none']]),
      'show.firewall.policy': out('synthetic', GROUP, ['config firewall policy', '    edit 8', '        set srcintf "port3"', '        set dstintf "port4"', '        set action accept', '        set srcaddr "all"', '        set dstaddr "Finance-App"', '        set groups "Finance"', '    next', 'end'])
    },
    outputArgs: { 'test.authserver.ldap': ['AD-LDAP', 'jdoe', 'Lab-Pass1'] },
    rootCause: {
      category: 'auth',
      semanticKeys: ['ld-match', 'ld-member'],
      summary: 'LDAP authentication succeeds, but the user group matches CN=Finance while the directory reports the user in CN=Finance-Staff. The user therefore never belongs to firewall group Finance and policy 8 does not match.',
      fix: 'config user group, edit Finance, config match, edit 1, set group-name "CN=Finance-Staff,OU=Groups,DC=lab,DC=local". Sign in again and confirm the user and group in diagnose firewall auth list.',
      provenance: 'synthetic',
      sourceUrl: GROUP
    },
    keyLineSemanticKeys: ['ld-ok', 'ld-none'],
    pipelineType: 'control',
    failingHopId: 'fgt',
    stages: [
      ['bind', 'LDAP bind', 'passed', 'The server accepts the credentials.'],
      ['group', 'Group match', 'fault', 'The configured group DN differs from the membership returned.'],
      ['policy', 'Identity policy', 'drop', 'Policy 8 needs group Finance, so it does not match.']
    ],
    hints: [
      'Separate "can the user authenticate" from "which group does the firewall give the user".',
      'Run diagnose test authserver ldap AD-LDAP jdoe Lab-Pass1, then show user group and diagnose firewall auth list.',
      'Compare the distinguished names character by character.'
    ],
    decodes: {
      'ld-ok': ["authenticate 'jdoe' against 'AD-LDAP' succeeded!", 'Result of the direct authentication test.', 'Credentials, bind and search all work.', 'Same.', 'synthetic', SHEET, 'Authentication works. The problem comes after it.'],
      'ld-member': ['CN=Finance-Staff,OU=Groups,DC=lab,DC=local', 'A group the directory returns for the user.', 'This is the real membership. No firewall group rule matches this name.', 'The same DN appears in the user group match.', 'synthetic', SHEET],
      'ld-match': ['set group-name "CN=Finance,OU=Groups,DC=lab,DC=local"', 'Directory group that maps users into a firewall group.', 'The DN is wrong: the directory group is CN=Finance-Staff.', 'The DN returned by the LDAP test.', 'synthetic', GROUP],
      'ld-none': ['(no authenticated users in group Finance)', 'Users the firewall currently knows.', 'The effect: nobody lands in group Finance.', 'The user listed with member of Finance.', 'synthetic', SHEET, 'This shows the effect. Find why the group is empty.']
    },
    steps: [
      ['diagnose test authserver ldap AD-LDAP jdoe Lab-Pass1','Test the credentials and read the returned groups.'],
      ['show user group', 'Compare the configured group match.'],
      ['diagnose firewall auth list', 'Check which users the firewall holds.']
    ],
    interview: {
      modelAnswer: 'I test with diagnose test authserver ldap: it succeeds, so bind and credentials are fine, and it lists the groups returned. show user group matches CN=Finance but the user is a member of CN=Finance-Staff. I correct the match, have the user sign in again and verify with diagnose firewall auth list. The test command shows the password in clear text, so I use a test account and keep it out of captured logs.',
      selfCheckPoints: ['Separated authentication from group mapping', 'Compared group DNs', 'Verified with the authenticated user list', 'Mentioned the clear-text password risk'],
      followUps: ['What is the difference between a regular and a simple bind?', 'What would you check if the LDAP test itself failed?']
    }
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = SCENARIO;
})(typeof window !== 'undefined' ? window : globalThis);
