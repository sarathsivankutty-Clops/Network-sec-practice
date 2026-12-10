(function (root) {
  'use strict';

  const { S, M, X, O, addGroup, bank } = root.FGT_EXAM_TOOLS || require('./helpers.js');
  const add = (task, source, qs) => addGroup('content', 'ci', task, source, qs);
  const A = 'fortigate/8.0.2/administration-guide/';
  const C = 'fortigate/8.0.0/cli-reference/';
  const NEW = 'fortigate/8.0.0/fortios-release-notes/743723/new-features-or-enhancements';
  const CHEAT = 'fortigate/8.0.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet';

  add('Encrypted traffic', `${A}929997/ssl-ssh-inspection`, [
    M('Which two preloaded SSL/SSH inspection profiles are read-only?', ['certificate-inspection', 'deep-inspection'], ['custom-deep-inspection', 'every profile an administrator creates'], 'certificate-inspection, deep-inspection and no-inspection are read-only. custom-deep-inspection can be edited.'),
    S('You must exempt a web category from deep inspection but the deep-inspection profile cannot be changed. What do you do?', 'Clone it, or edit custom-deep-inspection', ['Edit deep-inspection from the global VDOM', 'Disable utm-status on the policy', 'Set the web filter profile to proxy mode'], 'The preloaded read-only profiles can be cloned, and custom-deep-inspection is editable.'),
    S('Where is deep inspection typically applied?', 'On outbound policies where destinations are unknown', ['On the local-in policy for administrators', 'Only on policies between two internal servers', 'On the HA heartbeat interface'], 'Deep inspection is typically used for users browsing to unknown destinations.'),
    M('Which two items can be set in an SSL inspection profile?', ['The CA certificate used to decrypt traffic', 'Allowlists of addresses or web categories that bypass inspection'], ['The antivirus signature database', 'The administrative distance of the WAN route'], 'The profile controls the signing CA, protocols, ports, invalid certificate handling, SSH and exemptions.'),
    S('What does SSL content scanning allow the FortiGate to do?', 'Apply antivirus, web filtering and email filtering to encrypted traffic', ['Encrypt traffic that arrives in clear text', 'Replace IPsec between two sites', 'Authenticate users without any server'], 'Without inspection, profiles cannot see the encrypted content.')
  ]);

  add('Encrypted traffic', `${C}116695140/config-firewall-ssl-ssh-profile`, [
    S('What is the default caname of a new SSL/SSH inspection profile?', 'Fortinet_CA_SSL', ['Fortinet_Factory', 'Fortinet_Wifi', 'self-sign'], 'Fortinet_CA_SSL is the default CA used to re-sign certificates.'),
    S('What is the default action for an expired server certificate in an HTTPS inspection profile?', 'block', ['allow', 'ignore', 'monitor'], 'Expired server certificates are blocked by default.'),
    S('What is the default action for an untrusted server certificate?', 'allow', ['block', 'ignore', 'quarantine'], 'The default for untrusted-server-cert is allow.')
  ]);

  add('Encrypted traffic', NEW, [
    S('Which FortiOS 8.0 enhancement applies to TLS 1.3 in SSL deep inspection?', 'Support for hybrid post-quantum key exchanges', ['Removal of deep inspection for TLS 1.3', 'A requirement for TLS 1.0 fallback', 'Inspection only in transparent mode'], '8.0 adds TLS 1.3 hybrid PQC key exchange support, such as X25519MLKEM768, in both flow and proxy deep inspection.'),
    S('Which traffic type gained security profile inspection as a FortiOS 8.0 enhancement?', 'WebSocket traffic', ['Spanning tree frames', 'HA heartbeat packets', 'ARP replies'], 'WebSocket inspection allows DLP, antivirus, IPS and file filter to act on that traffic.'),
    S('What do the new AI and ML DNS capabilities in 8.0 try to identify?', 'DNS tunneling used for data exfiltration or command and control', ['Duplicate DHCP leases', 'Expired SSL certificates', 'Asymmetric routing'], 'The feature detects potential tunneling hidden in DNS traffic.')
  ]);

  add('Inspection modes', `${A}721410/inspection-modes`, [
    S('How does proxy-based inspection work?', 'It reconstructs the content passing through the FortiGate and inspects it', ['It samples only the first packet of each session', 'It inspects packet headers only', 'It forwards files to the client before checking them'], 'Proxy mode rebuilds the content before inspecting.'),
    S('How does flow-based inspection identify threats?', 'It takes snapshots of content packets and uses pattern matching', ['It buffers every complete file before forwarding', 'It terminates every session as a full proxy', 'It relies only on destination IP reputation'], 'Flow mode inspects the stream with pattern matching.')
  ]);

  add('Inspection modes', `${A}922096/inspection-mode-feature-comparison`, [
    M('Which two features are not available in a flow-mode inspection policy?', ['Video filter', 'Web application firewall'], ['Antivirus', 'Application control'], 'Video filter, inline CASB, ICAP, WAF and SSH filter need proxy mode.'),
    S('A security profile feature requires ICAP. Which inspection mode must the policy use?', 'Proxy-based', ['Flow-based', 'Either mode', 'Certificate inspection only'], 'ICAP is a proxy-only profile.'),
    S('Which CLI setting must be enabled on a firewall policy before security profiles can be configured on it?', 'utm-status', ['nat', 'av-failopen', 'inspection-offload'], 'Profiles in a policy are configured after set utm-status enable.'),
    S('Which limitation applies to some proxy-only profiles?', 'They are not supported on models with 2 GB of RAM or less', ['They work only on virtual machines', 'They cannot log', 'They need an HA cluster'], 'Proxy-only UTM profiles are not supported on small-memory models.')
  ]);

  add('Antivirus', `${A}922423/configuring-an-antivirus-profile`, [
    S('A flow-based firewall policy needs antivirus. Which profile can be used?', 'A profile whose feature set is flow-based', ['Any profile, the feature set is ignored', 'Only a proxy-based profile', 'Only the profile of the implicit deny policy'], 'The profile feature set must match the policy inspection mode.'),
    M('Which two protocols can antivirus inspect only in proxy-based mode?', ['MAPI', 'SSH'], ['HTTP', 'FTP'], 'Proxy-based profiles also support MAPI and SSH.'),
    S('Which antivirus option, available in proxy-based mode, removes active content from files?', 'Content disarm and reconstruction', ['Protocol options reset', 'Certificate inspection', 'Rate-based signature'], 'CDR is a proxy-mode antivirus option.')
  ]);

  add('Antivirus', `${C}110338989/config-antivirus-profile`, [
    S('Under a protocol of an antivirus profile, what is the default value of av-scan?', 'disable', ['block', 'monitor', 'quarantine'], 'Scanning has to be switched on per protocol. The default is disable.'),
    S('What is the default feature set of a new antivirus profile?', 'flow', ['proxy', 'hybrid', 'none'], 'feature-set defaults to flow.')
  ]);

  add('Web filtering', `${A}267887/configuring-a-web-filter-profile`, [
    M('Which two profiles must both be selected on a policy that does web filtering?', ['A web filter profile', 'An SSL inspection profile'], ['A DNS filter profile', 'An antivirus profile'], 'The policy needs the web filter profile and an SSL inspection profile such as certificate-inspection.'),
    S('Which web filter option blocks sites whose certificate CN field lacks a valid domain name?', 'Block invalid URLs', ['Safe Search', 'Category usage quota', 'Web profile override'], 'The option checks the CN field of the certificate.'),
    S('The Feature set option is hidden in the web filter GUI. Which setting shows it?', 'set gui-proxy-inspection enable under config system settings', ['set utm-status enable under config system global', 'set feature-visibility all under config webfilter profile', 'set inspection-mode proxy under config system interface'], 'gui-proxy-inspection in system settings exposes the option.'),
    M('In proxy-based mode, a category usage quota can be applied to categories set to which three actions?', ['Monitor', 'Warning', 'Authenticate'], ['Block', 'Allow'], 'The quota option is proxy-based and applies to categories set to Monitor, Warning or Authenticate.')
  ]);

  add('Web filtering', `${C}333203621/config-webfilter-urlfilter`, [
    S('What is the default action of a new URL filter entry in the CLI?', 'exempt', ['block', 'monitor', 'allow'], 'The default action is exempt, so a blocking entry must set action block.'),
    M('Which two match types can a URL filter entry use?', ['wildcard', 'regex'], ['category', 'signature'], 'Entries are simple, regex or wildcard.')
  ]);

  add('Web filtering', `${A}57664/configuring-web-filter-to-exempt-urls-from-other-security-profiles`, [
    S('A file filter blocks all executables, but one trusted site must be allowed. What can you use?', 'A web filter static URL filter that exempts that URL', ['A higher IPS severity', 'A second SSL profile on the same policy', 'An address group in the file filter'], 'A static URL filter exemption stops further processing by other security profiles.')
  ]);

  add('Intrusion prevention', `${A}583477/configuring-an-ips-sensor`, [
    X('Match each IPS action to its effect.', [['Monitor', 'Allows the traffic and logs it'], ['Block', 'Drops the matching traffic'], ['Reset', 'Resets the session'], ['Quarantine', 'Blocks the traffic and quarantines the attacker']], 'The Default action instead uses the action defined in the signature.'),
    S('What is an IPS filter?', 'A set of signature attributes; signatures meeting all of them are included', ['A list of blocked source countries', 'A sniffer filter for IPS captures', 'A policy that disables inspection'], 'Filters select signatures dynamically by attributes such as target, severity and protocol.'),
    M('Which two options exist for scanning outgoing connections to botnet sites?', ['Block', 'Monitor'], ['Redirect', 'Encrypt'], 'The options are Disable, Block and Monitor.'),
    S('Which signature status uses the status defined by the signature itself?', 'Default', ['Enable', 'Monitor', 'Inherit'], 'Status can be Enable, Disable or Default.')
  ]);

  add('Intrusion prevention', `${A}419589/ips-configuration-options`, [
    S('What does block-malicious-url in an IPS sensor use?', 'A local database of malicious URLs to help detect drive-by exploits', ['The web filter static URL table', 'The DNS cache of the client', 'A RADIUS attribute'], 'It is a local malicious URL database.'),
    S('Which rate-based setting must be configured before the other rate settings?', 'rate-count', ['rate-duration', 'rate-mode', 'rate-track'], 'rate-count must be set first.'),
    S('With rate-mode continuous and rate-count 10, when is a blocking action engaged?', 'As soon as the signature has triggered 10 times', ['Only after 10 minutes', 'After 10 different signatures', 'On the first trigger'], 'continuous, the default, engages as soon as the count is reached.'),
    M('Which two kinds of items can have rate-based settings?', ['IPS signatures in a sensor entry', 'Entries that track by src-ip'], ['IPS filters', 'URL filter entries'], 'Only IPS signatures have rate-based settings, not filters. The rate can be tracked by fields such as source IP.')
  ]);

  add('Intrusion prevention', CHEAT, [
    S('Which command shows information about the IPS engines?', 'diagnose test application ipsmonitor 1', ['diagnose sys session list ips', 'get ips sensor status', 'diagnose ips anomaly clear'], 'ipsmonitor test levels report on and control the IPS engine.')
  ]);

  add('Application control', `${A}679448/protecting-genai-access-using-application-control`, [
    M('Which two pieces of information can GenAI monitoring logs record?', ['The AI model', 'The prompt'], ['The routing table', 'The HA group ID'], 'GenAI log fields include the user, model, data center location, use case, prompt and application.'),
    S('Which inspection is needed for the detailed visibility into GenAI activity?', 'Deep packet inspection', ['No inspection', 'DNS filtering only', 'Reverse path inspection'], 'The documentation states that the insight is offered with deep inspection enabled.'),
    S('Which command checks the version of the GenAI application definitions?', 'diagnose autoupdate versions | grep -A 6 GenAI', ['get application list GenAI', 'diagnose test application ipsmonitor 13', 'execute update-genai'], 'The definitions appear in the autoupdate versions output.')
  ]);

  add('Application control', `${C}117262721/config-application-list`, [
    S('What is the default action of a new entry in an application list in the CLI?', 'block', ['pass', 'reset', 'monitor'], 'An application list entry defaults to block.'),
    S('What is the default unknown-application-action of an application list?', 'pass', ['block', 'reset', 'quarantine'], 'Unknown applications pass by default.')
  ]);

  add('Data loss prevention', `${A}153498/data-loss-prevention`, [
    X('Match each DLP component to its role.', [['Data type', 'Defines the kind of pattern to match'], ['Dictionary', 'A collection of data type entries'], ['Sensor', 'Chooses which dictionaries or EDM templates to check'], ['DLP profile', 'Applies sensors to file types or messages with an action']], 'The profile is what you attach to a firewall policy.'),
    M('Which two label types does DLP support?', ['Microsoft Information Protection', 'FortiData'], ['Active Directory', 'SNMP community'], 'MPIP and FortiData labels classify sensitive information.'),
    S('What does an exact data match (EDM) template do?', 'Pairs data from an external file with built-in data types', ['Copies the policy table to FortiAnalyzer', 'Matches the exact packet length', 'Blocks all unknown applications'], 'EDM templates match records from an external file or feed.')
  ]);

  if (typeof module !== 'undefined' && module.exports) module.exports = bank;
})(typeof window !== 'undefined' ? window : globalThis);
