(function (root) {
  'use strict';

  const { S, M, X, O, addGroup, bank } = root.FGT_EXAM_TOOLS || require('./helpers.js');
  const add = (task, source, qs) => addGroup('deployment', 'dp', task, source, qs);
  const A = 'fortigate/8.0.2/administration-guide/';
  const C = 'fortigate/8.0.0/cli-reference/';
  const CHEAT = 'fortigate/8.0.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet';

  add('HA cluster', `${A}996846/ha-primary-unit-selection-criteria`, [
    O('HA override is disabled. Order the primary unit selection criteria as they are evaluated.', ['Number of working monitored interfaces', 'HA uptime', 'Device priority', 'Serial number'], 'With override disabled the order is monitored interfaces, uptime, priority, serial number (MUPS).'),
    O('HA override is enabled. Order the primary unit selection criteria as they are evaluated.', ['Number of working monitored interfaces', 'Device priority', 'HA uptime', 'Serial number'], 'Override moves priority ahead of uptime (MPUS).'),
    S('Two cluster members differ in HA uptime by two minutes. How is the uptime criterion treated?', 'As a tie, so the next criterion is evaluated', ['The older unit wins', 'The newer unit wins', 'Negotiation is delayed until the difference is five minutes'], 'Uptime only counts when the difference is more than 300 seconds.'),
    S('What is the default HA priority?', '128', ['0', '100', '255'], 'Priority ranges from 0 to 255 with a default of 128. Higher is preferred.'),
    S('A monitored interface fails on the primary unit. What happens to the HA uptime of that unit?', 'It is reset to zero', ['It is doubled', 'It is copied to the secondary', 'It is unchanged'], 'A monitored interface failure, or a restart, resets HA uptime.'),
    S('Which HA setting is not synchronized between cluster members, so it can differ per unit?', 'priority', ['mode', 'group-name', 'password'], 'Priority identifies each unit and is not synchronized.'),
    S('With override enabled, which setting delays a higher-priority unit from taking over immediately after boot?', 'override-wait-time', ['hello-holddown', 'session-pickup-delay', 'ha-uptime-diff-margin'], 'override-wait-time allows the unit to synchronize before taking over. Its default is 0.'),
    M('Which two events trigger a primary unit selection?', ['A new unit joins the cluster', 'A monitored interface status changes'], ['A firewall policy is edited', 'An administrator logs in to the secondary'], 'Selection happens when membership changes or a monitored interface changes state.')
  ]);

  add('HA cluster', `${A}900885/ha-active-passive-cluster-setup`, [
    M('Which two settings must be identical on all members of a cluster?', ['Group ID and group name', 'HA mode and password'], ['Device priority', 'Host name'], 'Except for priority, the HA settings in the setup example must be the same on all units.'),
    S('What can happen to management connectivity while the cluster is first negotiating?', 'It may be lost temporarily because FGCP changes interface MAC addresses', ['It moves permanently to the heartbeat port', 'It is upgraded to a faster speed', 'It is unaffected in every case'], 'FGCP assigns virtual MAC addresses during negotiation.')
  ]);

  add('HA cluster', `${A}63913/check-ha-synchronization-status`, [
    S('What should be verified on both units before advanced synchronization troubleshooting?', 'That both run the identical firmware version', ['That both have the same serial number', 'That override differs between them', 'That the secondary has no heartbeat link'], 'Identical firmware is the first check, using get system status.'),
    S('Which command, run on the primary, opens the CLI of another cluster member?', 'execute ha manage <id> <username>', ['execute ssh ha-secondary', 'diagnose sys ha login <id>', 'config system ha-mgmt <id>'], 'execute ha manage logs in to a specific member.')
  ]);

  add('HA cluster', CHEAT, [
    X('Match each command to its output.', [['get system ha status', 'HA status and information'], ['diagnose sys ha checksum cluster', 'Checksums of all cluster members'], ['diagnose sys ha checksum show <vdom>', 'Detailed checksums for a VDOM'], ['execute ha manage <index> <username>', 'A login to a specific member']], 'Compare checksums to find what is out of synchronization.')
  ]);

  add('HA cluster', `${C}857448677/config-system-ha`, [
    S('What is the default HA mode?', 'standalone', ['a-p', 'a-a', 'cluster'], 'HA is off until a mode is set.'),
    S('Which setting reduces session downtime at failover and is disabled by default?', 'session-pickup', ['override', 'group-id', 'ha-eth-type'], 'session-pickup synchronizes sessions.')
  ]);

  add('Resource and connectivity issues', `${A}194558/conserve-mode`, [
    S('At what default memory usage does a FortiGate enter conserve mode?', '88%', ['82%', '95%', '75%'], 'The red threshold defaults to 88%.'),
    S('At what default memory usage does a FortiGate leave conserve mode?', '82%', ['88%', '80%', '70%'], 'The green threshold defaults to 82%.'),
    S('What happens at the extreme memory threshold, 95% by default?', 'New sessions are dropped', ['The unit reboots', 'Only logging is disabled', 'HA failover is forced'], 'Above the extreme threshold new sessions are dropped.'),
    X('Match each av-failopen setting to the behaviour in conserve mode.', [['pass', 'Bypass the antivirus proxy and let traffic continue'], ['off', 'Block new sessions that use the antivirus proxy'], ['one-shot', 'Keep bypassing even after conserve mode ends']], 'pass is the default. one-shot lasts until the setting is changed or the unit restarts.'),
    S('Conserve mode is active with av-failopen off. A policy uses only IPS scanning. What happens to its traffic?', 'It continues normally', ['It is blocked', 'It is queued until memory recovers', 'It is sent to the secondary unit'], 'off affects traffic that needs the antivirus proxy. An IPS-only policy does not.'),
    S('Where is the failopen behaviour of flow-based inspection configured?', 'set fail-open under config ips global', ['set av-failopen under config ips global', 'set fail-open under config system ha', 'set conserve under config firewall policy'], 'Flow-based behaviour follows the IPS failopen setting.')
  ]);

  add('Resource and connectivity issues', CHEAT, [
    S('Which command lists the busiest processes at a set refresh interval?', 'diagnose sys top', ['diagnose sys process list all', 'get system cpu', 'diagnose hardware sysinfo memory top'], 'diagnose sys top takes a delay, a line count and iterations.'),
    S('Which command shows system and application crashes?', 'diagnose debug crashlog read', ['diagnose debug application crash -1', 'get log crash', 'execute log display crash'], 'The crash log records daemon crashes.'),
    S('Which command produces a report to attach to a support ticket?', 'execute tac report', ['diagnose sys report', 'execute backup logs', 'get system support'], 'execute tac report collects diagnostic output.'),
    O('Order the use of the session table commands to inspect and then remove the sessions of one host.', ['diagnose sys session filter <filter>', 'diagnose sys session list', 'diagnose sys session clear'], 'Set the filter first, confirm what matches, then clear. Clearing without a filter affects all sessions.')
  ]);

  add('Resource and connectivity issues', `${A}680228/performing-a-sniffer-trace-or-packet-capture`, [
    S('Which sniffer verbosity prints packet headers with the interface name?', '4', ['1', '3', '2'], 'Level 4 is headers plus interface name.'),
    S('Which sniffer timestamp option shows absolute local time?', 'l', ['a', 'r', 'u'], 'a is absolute UTC, l is absolute local, otherwise the time is relative.'),
    S('The sniffer is started without a packet count. When does it stop?', 'Only when interrupted with Ctrl+C', ['After 10 packets', 'After 60 seconds', 'When the session expires'], 'Without a count the sniffer runs until stopped.'),
    S('What may be required before sniffing on interfaces that offload traffic to a network processor?', 'Disabling offloading on those interfaces', ['Rebooting the unit', 'Enabling conserve mode', 'Changing the sniffer verbosity to 1'], 'Offloaded packets change what the sniffer sees.')
  ]);

  add('Resource and connectivity issues', `${A}54688/debugging-the-packet-flow`, [
    O('Order the commands to start a debug flow trace for one address.', ['diagnose debug enable', 'diagnose debug flow filter addr 203.160.224.97', 'diagnose debug flow show function-name enable', 'diagnose debug flow trace start 100'], 'This is the order used in the documented example.'),
    S('Why might debug flow show nothing for a busy established session on hardware with network processors?', 'Offloaded traffic is not seen by flow monitoring', ['Debug flow only shows UDP', 'Sessions must be older than an hour', 'The filter cannot use addresses'], 'Traffic offloaded to NP6 or NP7 is not traced. ICMP is not offloaded and can be used to test.')
  ]);

  add('Logs', `${A}250999/log-settings-and-targets`, [
    M('Which two are valid remote log destinations?', ['FortiAnalyzer', 'A syslog server'], ['A RADIUS server', 'A DHCP server'], 'Logs can go to FortiAnalyzer, FortiAnalyzer Cloud, FortiGate Cloud or syslog.'),
    S('Which statement about local traffic logging is correct?', 'It is disabled by default because of the log volume', ['It cannot be enabled', 'It is required for HA', 'It logs only forwarded traffic'], 'Local traffic logging is off by default.'),
    S('By default, after how many days are logs deleted from the local disk?', 'Seven', ['One', 'Thirty', 'Ninety'], 'Logs older than seven days are deleted by default.')
  ]);

  add('Logs', `${C}269170403/config-log-fortianalyzer-setting`, [
    S('What is the default upload-option for FortiAnalyzer logging?', '5-minute', ['realtime', 'store-and-upload', '1-minute'], 'The default uploads every five minutes.'),
    S('Which FortiAnalyzer setting is disabled by default and provides reliable log delivery?', 'reliable', ['enc-algorithm', 'upload-day', 'access-config'], 'reliable defaults to disable.')
  ]);

  add('Initial configuration', `${A}747452/basic-configuration`, [
    S('An interface has the address 172.20.120.230 and a DHCP server is enabled in the GUI. What is the default address range?', '172.20.120.231 to 172.20.120.254', ['172.20.120.1 to 172.20.120.254', '172.20.120.100 to 172.20.120.200', 'No range is created'], 'The default range is derived from the interface address.'),
    S('Which DHCP mode forwards client requests to another DHCP server?', 'Relay', ['Server', 'Proxy ARP', 'IPsec'], 'In relay mode you enter the address of the real DHCP server.')
  ]);

  add('Initial configuration', `${A}18007/fortiai-assistant-and-cli-code-lab`, [
    M('Which two providers can an administrator choose for FortiAI in FortiOS?', ['FortiAI', 'OpenAI'], ['RADIUS', 'FortiClient EMS'], 'Either FortiAI or OpenAI can serve the assistant and CLI Code Lab.'),
    S('What controls which administrators may use FortiAI?', 'Administrator profiles', ['Firewall policies', 'Web filter profiles', 'The HA priority'], 'Access is set in the administrator profile.')
  ]);

  add('FortiGate VM and public cloud', `${A}441460/permanent-trial-mode-for-fortigate-vm`, [
    M('Which two limits apply to the permanent FortiGate-VM evaluation licence?', ['At most 1 CPU and 2 GB of memory', 'At most three firewall policies'], ['Expiry after 15 days', 'No support for any VDOM'], 'The licence is permanent but small, and supports up to two VDOMs.'),
    S('Which services are missing from the FortiGate-VM evaluation licence?', 'FortiCare and FortiGuard support', ['CLI access', 'Firewall policies', 'Static routing'], 'There is no FortiCare or FortiGuard support.')
  ]);

  add('FortiGate VM and public cloud', 'fortigate-public-cloud/8.0.0/azure-administration-guide/752225/order-types', [
    S('Which public cloud order type is an hourly subscription from the marketplace?', 'PAYG', ['BYOL', 'Perpetual v-series', 'Evaluation'], 'PAYG is billed as a subscription through the marketplace listing.'),
    S('A PAYG FortiGate-VM must move to a BYOL licence. What is true?', 'A BYOL licence cannot be injected into the same PAYG instance', ['The licence is uploaded in the GUI', 'A reboot converts it automatically', 'Only the CLI can convert it'], 'The two models are not interchangeable.'),
    S('Which design needs a BYOL instance rather than PAYG on Azure?', 'One that uses virtual domains', ['One that uses static routes', 'One that uses a single firewall policy', 'One that uses the marketplace'], 'PAYG instances do not support VDOMs.')
  ]);

  add('FortiSASE', 'https://docs.fortinet.com/document/fortisase/7.4.0/administration-guide/756835/introduction', [
    S('What is FortiSASE?', 'A cloud-delivered service that secures internet access for clients wherever they are', ['A hardware module inside a FortiGate', 'A local log server', 'A replacement for Active Directory'], 'FortiSASE applies FortiOS protection to remote and on-net users as a cloud service.'),
    M('Which two security features does FortiSASE offer?', ['DNS filter', 'Data loss prevention'], ['BGP route reflection', 'FortiSwitch management'], 'The listed features include antivirus, application control, DLP, DNS filter, IPS, file filter, web filter and SSL inspection.'),
    X('Match each FortiSASE use case to what it secures.', [['Secure Internet Access', 'Internet and web applications'], ['Secure Private Access', 'Private applications through an SPA hub'], ['Secure SaaS Access', 'SaaS applications through CASB']], 'These are the three access use cases.'),
    S('Which steering method requires software installed on the endpoint?', 'Agent mode with FortiClient', ['Agentless proxy', 'Branch On-Ramp with IPsec', 'Thin Edge routing'], 'Agent mode uses FortiClient.')
  ]);

  if (typeof module !== 'undefined' && module.exports) module.exports = bank;
})(typeof window !== 'undefined' ? window : globalThis);
