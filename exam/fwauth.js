(function (root) {
  'use strict';

  const { S, M, X, O, addGroup, bank } = root.FGT_EXAM_TOOLS || require('./helpers.js');
  const add = (task, source, qs) => addGroup('fwauth', 'fw', task, source, qs);
  const A = 'fortigate/8.0.2/administration-guide/';
  const A3 = 'fortigate/8.0.3/administration-guide/';
  const CHEAT = 'fortigate/8.0.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet';

  add('SNAT and DNAT', `${A}443514/configuring-vips`, [
    S('A VIP has extintf set to port1. In which firewall policy can this VIP be used?', 'A policy whose source interface is port1', ['A policy whose destination interface is port1', 'Any policy, because extintf is only informational', 'Only a policy from port1 to the same port1'], 'The policy source interface must match the external interface of the VIP, unless it is any.'),
    S('A VIP uses a specific external interface and extip 0.0.0.0. Which external address does it represent?', "The external interface's own IP address", ['Any destination address on the internet', 'No address, so the VIP is disabled', 'The default gateway of that interface'], 'With an external interface other than any, 0.0.0.0 makes the external IP equal to the interface address.'),
    S('A server behind a static NAT VIP starts an outbound session through the VIP external interface, using a policy with NAT enabled. Which source address is used?', 'The external IP address of the VIP', ['The internal address of the server', 'Always the primary IP of the outgoing interface', 'An address from the default IP pool'], 'The VIP external IP is also used to SNAT the outbound traffic of the mapped server when the destination interface matches and NAT is on.'),
    S('Two VIPs are created with the same external interface and external IP. What happens?', 'Both are accepted; the overlap is reported in a security rating report', ['The CLI rejects the second VIP', 'The second VIP silently replaces the first', 'Both VIPs are disabled until one is removed'], 'FortiOS does not check VIPs for overlap, so review the security rating report.'),
    M('Which two statements about VIP port forwarding are correct?', ['It can map an external port to a different internal port', 'The protocol to forward is selected in the VIP'], ['It removes the need for a firewall policy', 'It translates the source address of the client'], 'Port forwarding is destination translation of address and port, and the VIP still has to be used in a policy.')
  ]);

  add('SNAT and DNAT', `${A}728694/destination-nat`, [
    S('Which object performs destination NAT by mapping an external address to an internal address?', 'Virtual IP (VIP)', ['IP pool', 'Central SNAT entry', 'Address group'], 'A VIP is the DNAT object. IP pools are used for source NAT.'),
    X('Match each virtual IP type to its purpose.', [['Static VIP', 'Maps an address or range to another address or range'], ['VIP with port forwarding', 'Hides the internal port or shares one public address among servers'], ['FQDN-based VIP', 'Maps to a destination given as a domain name'], ['Virtual server load balancing', 'Distributes traffic across several real servers']], 'Each VIP type solves a different publishing need.')
  ]);

  add('SNAT and DNAT', `${A}29961/dynamic-snat`, [
    S('Which IP pool type disables port address translation?', 'One-to-one', ['Overload', 'Port block allocation', 'Fixed port range'], 'One-to-one maps one internal address to one external address without PAT.'),
    S('A one-to-one pool holds two external addresses. How many internal addresses can it serve at the same time?', 'Two', ['60,416', '120,832', 'Unlimited'], 'Without PAT each internal address needs its own external address.'),
    S('An overload pool is 203.0.113.1 to 203.0.113.4. Which address is mapped for source 10.0.0.6?', '203.0.113.3', ['203.0.113.1', '203.0.113.2', '203.0.113.4'], 'Y = P1 + X mod R1. The decimal value of 10.0.0.6 modulo 4 is 2, so the third address is used.'),
    S('A port block allocation pool has one external IP, a block size of 128 and 8 blocks per user. How many ports can one internal user use at most?', '1024', ['128', '472', '60416'], '128 ports per block times 8 blocks is 1024 ports.'),
    X('Match each IP pool type to its description.', [['Overload', 'Many internal hosts share the pool using ports'], ['One-to-one', 'Each internal address takes one external address without PAT'], ['Fixed port range', 'Internal and external ranges are both defined so ports can be precomputed'], ['Port block allocation', 'Users receive blocks of ports of a configured size']], 'These are the four IPv4 IP pool types.'),
    S('Which pool type needs both an internal and an external IP range?', 'Fixed port range', ['Overload', 'One-to-one', 'Port block allocation'], 'Fixed port range calculates a port range per internal address, so both ranges are defined.'),
    S('Which setting must be disabled before port-random can be enabled for source NAT?', 'port-preserve', ['nat', 'ippool', 'inspection-mode'], 'port-random is available when port-preserve is disabled, and is disabled by default.'),
    S('Which source address is used when a policy has NAT enabled and no IP pool?', 'The address of the outgoing interface', ['The address of the incoming interface', 'The first address of any configured pool', 'The original client address'], 'IP pools replace the outgoing interface address. Without a pool, the interface address is used.')
  ]);

  add('FSSO', `${A}450337/fsso`, [
    S('Which TCP port does the FSSO collector agent use to communicate with the FortiGate by default?', '8000', ['8002', '389', '445'], 'The collector agent and FortiGate communicate over TCP 8000.'),
    S('On which port does the collector agent listen for updates from DC agents?', 'UDP 8002', ['TCP 8000', 'UDP 1812', 'TCP 636'], 'DC agents send logon events to the collector agent on UDP 8002.'),
    S('In DC agent mode, where must the DC agent be installed?', 'On every domain controller', ['Only on the first domain controller', 'On each user workstation', 'On the FortiGate'], 'Each domain controller sees only its own logon events, so each needs the agent.'),
    S('How can a collector agent obtain logon information without any DC agent?', 'By polling the Active Directory domain controllers', ['By sniffing user traffic on the FortiGate', 'By reading the FortiGate session table', 'It cannot, DC agents are mandatory'], 'In polling mode the collector agent queries the domain controllers, so DC agents are not needed.'),
    S('How many collector agents can a FortiGate list for redundancy?', 'Up to five', ['Up to two', 'Up to ten', 'Only one'], 'The agents are tried in list order until one is contacted.'),
    M('Which two tasks are performed by the FSSO collector agent?', ['DNS lookups and workstation checks', 'Sending logon records to FortiGate units'], ['Terminating SSL inspection', 'Assigning IP addresses to workstations'], 'The collector agent handles DNS lookups, group verification, workstation checks and updating the FortiGates.')
  ]);

  add('Authentication troubleshooting', CHEAT, [
    S('Which command lists the IPv4 users currently authenticated on the FortiGate firewall?', 'diagnose firewall auth list', ['diagnose test authserver list', 'get user local', 'diagnose debug authd users'], 'diagnose firewall auth list shows authenticated IPv4 users, optionally filtered first.'),
    S('Which command tests an LDAP account directly from the CLI?', 'diagnose test authserver ldap <server_name> <user> <password>', ['execute ldap test <user>', 'diagnose test application fnbamd ldap', 'get user ldap <user>'], 'The password is visible in clear text, so take care with logs.'),
    S('What extra argument does the RADIUS version of diagnose test authserver need compared with LDAP?', 'The authentication type', ['The shared secret', 'The NAS port', 'The group name'], 'The syntax is diagnose test authserver radius <server_name> <auth_type> <user> <password>.'),
    S('Which command shows the status of the connection between the FortiGate and the FSSO collector agent?', 'diagnose debug authd fsso server-status', ['diagnose debug fsso-polling summary', 'diagnose firewall auth list', 'diagnose test application lnkmtd 3'], 'server-status reports the collector agent connection. The fsso-polling commands concern polling from the FortiGate itself.'),
    X('Match each debug target to what it covers.', [['diagnose debug application fnbamd -1', 'Remote and local authentication'], ['diagnose debug application fssod -1', 'FortiGate polling the domain controllers'], ['diagnose debug application authd 8256', 'Connection to the collector agent'], ['diagnose wad user list', 'Users authenticated by proxy']], 'Pick the daemon that matches the authentication method in use.')
  ]);

  add('Firewall authentication', `${A3}102264/configuring-an-ldap-server`, [
    M('Which two default ports are correct?', ['LDAP uses 389', 'LDAPS uses 636'], ['LDAP uses 636', 'LDAPS uses 389'], 'LDAP defaults to 389 and LDAPS to 636.'),
    X('Match each LDAP bind type to its behaviour.', [['Simple', 'Uses password authentication with the client name, without searching the subtree'], ['Anonymous', 'Binds without credentials and searches the subtree'], ['Regular', 'Binds with a configured account and searches the subtree']], 'Regular bind is the usual choice for Active Directory.'),
    S('LDAP users cannot be found although the bind works. The common name identifier is set to samaccountname and the directory attribute is sAMAccountName. What is a likely cause?', 'The identifier is case sensitive', ['The identifier must always be cn', 'LDAPS does not support this attribute', 'The port must be 3268'], 'The common name identifier is case sensitive.'),
    S('A secure LDAP connection is configured without selecting a CA certificate. What is the consequence?', 'The server certificate is not validated', ['The connection always fails', 'The FortiGate falls back to RADIUS', 'Only anonymous bind is possible'], 'Without a chosen certificate the FortiGate does not validate the server certificate.')
  ]);

  add('Firewall authentication', `${A}759080/configuring-a-radius-server`, [
    S('The RADIUS authentication method is left at auto. In which order are methods negotiated?', 'PAP, MSCHAPv2, CHAP', ['CHAP, PAP, MSCHAPv2', 'MSCHAPv2, CHAP, PAP', 'PAP, CHAP, MSCHAP'], 'auto negotiates PAP, MSCHAP_v2 and CHAP in that order.'),
    S('nas-ip is not configured on a RADIUS server entry. Which address does the FortiGate use?', 'The address of the interface that communicates with the RADIUS server', ['The management interface address', 'The address of the RADIUS server', 'The loopback address 127.0.0.1'], 'nas-ip is optional and defaults to the communicating interface.'),
    S('What is the default transport protocol of a RADIUS server entry?', 'udp', ['tcp', 'tls', 'sctp'], 'UDP is the default. TCP and TLS can be selected.')
  ]);

  add('Firewall authentication', 'fortigate/8.0.0/cli-reference/328136827/config-user-group', [
    S('A user group has authtimeout set to 0. Which timeout applies?', 'The global user setting auth-timeout', ['No timeout, sessions never expire', 'Zero minutes, so users are logged out at once', 'The policy session TTL'], '0 means the group uses the global auth-timeout. The default group type is firewall.')
  ]);

  if (typeof module !== 'undefined' && module.exports) module.exports = bank;
})(typeof window !== 'undefined' ? window : globalThis);
