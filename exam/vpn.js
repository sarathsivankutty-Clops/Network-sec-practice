(function (root) {
  'use strict';

  const { S, M, X, O, addGroup, bank } = root.FGT_EXAM_TOOLS || require('./helpers.js');
  const add = (task, source, qs) => addGroup('vpn', 'vpn', task, source, qs);
  const A = 'fortigate/8.0.2/administration-guide/';
  const P1 = 'fortigate/8.0.0/cli-reference/305883427/config-vpn-ipsec-phase1-interface';

  add('IPsec troubleshooting', `${A}44240/ipsec-related-diagnose-commands`, [
    X('Match each command to what it shows or does.', [['diagnose vpn ike gateway list', 'Phase 1 IKE SA details per gateway'], ['diagnose vpn tunnel list', 'Phase 2 tunnels, selectors and SAs'], ['diagnose vpn ike status', 'Summary counts of IKE and IPsec SAs'], ['diagnose vpn ipsec status', 'Encrypted and decrypted packet counters per crypto device']], 'Start with the gateway list for phase 1, then the tunnel list for phase 2.'),
    S('Which command turns on real-time IKE negotiation debug output at full detail?', 'diagnose debug application ike -1', ['diagnose vpn ike debug enable', 'diagnose debug flow trace start 100', 'diagnose sniffer packet any ike 6'], 'The IKE daemon is debugged with diagnose debug application ike -1, after which debug output is enabled.'),
    S('A busy hub terminates many tunnels. How do you limit IKE debug output to the peer 11.101.1.1?', 'diagnose vpn ike log filter rem-addr4 11.101.1.1', ['diagnose debug flow filter addr 11.101.1.1', 'diagnose vpn tunnel list 11.101.1.1', 'diagnose debug application ike 11.101.1.1'], 'The IKE log filter restricts the debug to a remote or local IPv4 address.'),
    S('You must flush the phase 2 SAs of one tunnel only. Which command do you use?', 'diagnose vpn tunnel flush <tunnel name>', ['diagnose vpn ike gateway clear with no filter', 'execute vpn sslvpn del-tunnel', 'diagnose sys session clear'], 'diagnose vpn tunnel flush accepts tunnel names. Without a name it flushes all phase 2 SAs.'),
    S('In the output of diagnose vpn tunnel list, a tunnel shows proxyid=fic_fac ... sa=1. What does sa=1 indicate?', 'A phase 2 security association exists for that selector', ['Phase 1 failed once', 'The tunnel uses SHA-1', 'Only one packet has been encrypted'], 'The proxyid line describes a phase 2 selector, and sa=1 means it has an active SA.'),
    S('The gateway list shows "nat: me peer" and the addresses use port 4500. What does this indicate?', 'NAT traversal is in use because NAT was detected on the path', ['The tunnel is carried over TCP', 'The firewall policy has source NAT enabled', 'Dead peer detection has failed'], 'NAT-T moves IKE and ESP to UDP 4500 when NAT is detected between the peers.')
  ]);

  add('Site-to-site VPN', `${A.replace('8.0.2', '8.0.3')}913287/basic-site-to-site-vpn-with-pre-shared-key`, [
    S('A site-to-site tunnel with a pre-shared key does not come up. Which statement reflects the documented requirement?', 'The negotiation settings on both FortiGates should be identical', ['Only the local FortiGate needs a phase 2', 'Both FortiGates must use the same WAN subnet', 'The DH group can differ because the initiator chooses'], 'Options such as the IKE version, proposals, DH groups and key must match for the tunnel to come up.'),
    M('Which two command types verify that a site-to-site tunnel is up and passing traffic between two hosts?', ['diagnose vpn ike gateway list name <tunnel>', "diagnose sniffer packet any 'host <remote host>' 4 0 l"], ['diagnose hardware sysinfo conserve', 'diagnose sys sdwan member'], 'The gateway list confirms establishment, and the sniffer shows packets entering and leaving the tunnel interface.'),
    S('A sniffer on the HQ FortiGate shows an ICMP request entering port2 and leaving on the tunnel interface, then a reply arriving on the tunnel and leaving port2. What does this show?', 'Traffic and replies are routed correctly through the tunnel', ['Return traffic is bypassing the tunnel', 'The tunnel is up but replies are dropped by RPF', 'The packets are being sent unencrypted out of the WAN'], 'Request and reply both traverse the tunnel interface and the LAN interface in the expected directions.'),
    S('Besides the tunnel route, which extra static route does the site-to-site VPN wizard create for the remote subnet?', 'A blackhole route', ['A second default route', 'A policy route to the WAN gateway', 'A BGP aggregate route'], 'The wizard adds a blackhole route so that traffic for the remote subnet is not sent out the default route when the tunnel is down.')
  ]);

  add('IPsec concepts', P1, [
    S('What is the default IKE version of a new phase1-interface in FortiOS 8.0?', 'IKE version 2', ['IKE version 1', 'No default, it must be set', 'IKE version 1 in aggressive mode'], 'The 8.0 CLI reference lists 2 as the default for ike-version.'),
    S('What is the default dead peer detection mode of a phase1-interface?', 'on-demand', ['disable', 'on-idle', 'periodic'], 'dpd defaults to on-demand.'),
    S('What is the default phase 1 key lifetime (keylife) in seconds?', '86400', ['43200', '3600', '28800'], 'Phase 1 keylife defaults to 86400 seconds.'),
    M('Which two phase1-interface defaults are correct?', ['nattraversal is enable', 'peertype is peer'], ['transport is tcp', 'ppk is require'], 'NAT traversal is enabled, the peer type is peer, the transport is udp and post-quantum preshared keys are disabled by default.'),
    S('Which algorithm family can be selected as an additional key exchange group to resist attacks from quantum computers?', 'ML-KEM', ['RSA-4096', '3DES', 'SHA-512'], 'The additional key exchange settings (addke) offer ML-KEM-512, ML-KEM-768 and ML-KEM-1024.')
  ]);

  if (typeof module !== 'undefined' && module.exports) module.exports = bank;
})(typeof window !== 'undefined' ? window : globalThis);
