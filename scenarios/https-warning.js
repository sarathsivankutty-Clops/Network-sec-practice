(function (root) {
  'use strict';

  const { ticket, out, DOCS } = root.FGT_TICKETS || require('./helpers.js');
  const SSL = `${DOCS}929997/ssl-ssh-inspection`;
  const CFG = 'https://docs.fortinet.com/document/fortigate/8.0.0/cli-reference/116695140/config-firewall-ssl-ssh-profile';

  const SCENARIO = ticket({
    id: 'https-warning',
    ticketCode: 'TKT-011',
    title: 'Browsers show a security warning on every HTTPS site since this morning',
    category: 'SSL inspection',
    difficulty: 2,
    estimatedMinutes: 8,
    prompt: 'FGT-HQ # ',
    reportedAt: '08:50',
    impact: 'All users on VLAN 10 get certificate warnings',
    symptom: 'Users on 10.10.10.0/24 see "your connection is not private" on every HTTPS site. The certificate shown is issued by the firewall. A security change to policy 4 was made last night.',
    nodes: [
      ['pc', 'User-PC', 'host', '10.10.10.33', 'Managed laptop'],
      ['fgt', 'FGT-HQ', 'firewall', 'port2: 10.10.10.1', 'Policy 4'],
      ['web', 'HTTPS site', 'server', '198.51.100.90', 'TCP/443']
    ],
    links: ['port2', 'port1'],
    traffic: [{ id: 'https', label: 'User-PC (10.10.10.33) -> 198.51.100.90 TCP/443', packet: { src: '10.10.10.33', dst: '198.51.100.90', proto: 6, sport: 55001, dport: 443 } }],
    outputs: {
      'show.firewall.policy': out('synthetic', SSL, ['config firewall policy', '    edit 4', '        set srcintf "port2"', '        set dstintf "port1"', '        set action accept', '        set utm-status enable', ['        set ssl-ssh-profile "deep-inspect-corp"', 'ssl-pol'], '        set av-profile "default"', '        set nat enable', '    next', 'end']),
      'show.firewall.sslssh': out('synthetic', CFG, ['config firewall ssl-ssh-profile', '    edit "deep-inspect-corp"', '        config https', ['            set status deep-inspection', 'ssl-deep'], '        end', ['        set caname "Fortinet_CA_SSL"', 'ssl-ca'], '    next', 'end']),
      'exec.log.display': out('synthetic', SSL, [['type="utm" subtype="ssl" action="blocked" srcip=10.10.10.33 dstip=198.51.100.90 msg="client does not trust the re-signing CA certificate"', 'ssl-log']], 'Illustrative log wording written for this simulator.'),
      'router.table.all': out('synthetic', SSL, ['Routing table for VRF=0', 'S*      0.0.0.0/0 [10/0] via 203.0.113.1, port1', 'C       10.10.10.0/24 is directly connected, port2'])
    },
    rootCause: {
      category: 'ssl',
      semanticKeys: ['ssl-ca', 'ssl-log'],
      summary: 'Policy 4 now uses deep inspection, so the FortiGate re-signs server certificates with Fortinet_CA_SSL. The client laptops do not trust that CA, so every HTTPS site raises a warning.',
      fix: 'Deploy the FortiGate CA certificate (or a company sub-CA set in caname) to the trusted root store of the clients, or use certificate inspection if content inspection is not required.',
      provenance: 'adapted',
      sourceUrl: SSL
    },
    keyLineSemanticKeys: ['ssl-pol', 'ssl-deep'],
    pipelineType: 'control',
    failingHopId: 'pc',
    stages: [
      ['policy', 'Policy match', 'passed', 'Policy 4 accepts the traffic.'],
      ['resign', 'Deep inspection', 'passed', 'The server certificate is re-signed by the FortiGate CA.'],
      ['trust', 'Client trust', 'fault', 'The client does not trust that CA.']
    ],
    hints: [
      'The certificate comes from the firewall. Find which feature makes it issue certificates.',
      'Run show firewall policy, show firewall ssl-ssh-profile and execute log display.',
      'Find the CA used for re-signing and the evidence that clients reject it.'
    ],
    decodes: {
      'ssl-pol': ['set ssl-ssh-profile "deep-inspect-corp"', 'SSL inspection profile applied by the policy.', 'This is what turned inspection on for these users.', 'A profile that matches the intended inspection depth.', 'synthetic', SSL, 'The profile is applied here. Look inside it.'],
      'ssl-deep': ['set status deep-inspection', 'HTTPS inspection depth.', 'Deep inspection decrypts and re-signs, which is expected behaviour.', 'certificate-inspection does not re-sign.', 'docs', SSL, 'Deep inspection works as designed. What must the client have for it?'],
      'ssl-ca': ['set caname "Fortinet_CA_SSL"', 'CA that signs the substitute certificates.', 'Clients must trust this CA. It was never deployed to them.', 'A CA already present in the client trust store.', 'synthetic', CFG],
      'ssl-log': ['msg="client does not trust the re-signing CA certificate"', 'SSL inspection log entry.', 'The client rejects the substitute certificate.', 'No SSL errors for managed clients.', 'synthetic', SSL]
    },
    steps: [
      ['show firewall policy', 'Find the SSL profile on the policy.'],
      ['show firewall ssl-ssh-profile', 'Check the inspection mode and CA.'],
      ['execute log display', 'Look for SSL inspection events.']
    ],
    interview: {
      modelAnswer: 'The warning shows a certificate issued by the firewall, which points at SSL deep inspection. Policy 4 uses a deep inspection profile that re-signs with Fortinet_CA_SSL, and the logs show the client rejecting it. Routing and policy are fine. I would deploy that CA, or a company sub-CA, to managed clients, and consider exemptions or certificate inspection where decryption is not wanted.',
      selfCheckPoints: ['Linked the issuer to deep inspection', 'Contrasted it with certificate inspection', 'Proposed CA deployment rather than ignoring warnings', 'Mentioned exemptions'],
      followUps: ['What can certificate inspection still filter?', 'Which kinds of sites are usually exempted from deep inspection?']
    }
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = SCENARIO;
})(typeof window !== 'undefined' ? window : globalThis);
