# Cisco IOS / IOS XE troubleshooting commands (router and switch)

Curated list for the `ios` persona. It covers troubleshooting, not the whole IOS CLI. A `*` after a command means a script did not find it in the pages saved under `.firecrawl/net/`; check it against Cisco documentation before building it.

## Modes and navigation

| Command | Purpose |
|---|---|
| `enable` | Privileged EXEC mode |
| `configure terminal` | Global configuration mode |
| `end` | Return to privileged EXEC |
| `exit` | Leave the current mode |
| `show running-config` | Active configuration |
| `show startup-config` | Saved configuration |
| `write memory` | Save the configuration |
| `copy running-config startup-config` | Save the configuration |
| `show history` | Recent commands |

## Common to router and switch

| Command | Purpose |
|---|---|
| `show version` | Software, uptime, hardware |
| `show inventory`* | Modules and serial numbers |
| `show ip interface brief` | Interface addresses and status |
| `show interfaces` | Counters, errors, duplex, speed |
| `show interfaces description`* | Description and status per port |
| `show logging` | System messages |
| `show clock` | Time |
| `show processes cpu` | CPU use |
| `show memory statistics`* | Memory use |
| `show users` | Logged-in sessions |
| `show cdp neighbors` | Directly connected Cisco devices |
| `show cdp neighbors detail` | Neighbor IP and platform |
| `show lldp neighbors` | Directly connected devices (any vendor) |
| `show arp` | ARP table |
| `ping` | Reachability |
| `traceroute` | Path |
| `telnet` | TCP port test |
| `ssh` | Remote login |
| `show ntp status` | Time synchronisation |

## Router

### Routing

| Command | Purpose |
|---|---|
| `show ip route` | Routing table |
| `show ip protocols` | Running routing protocols |
| `show ip ospf neighbor` | OSPF adjacencies |
| `show ip ospf interface` | Area, timers, network type, MTU |
| `show ip ospf database` | Link-state database |
| `show ip bgp summary` | BGP neighbor state |
| `show ip bgp` | BGP table |
| `show ip bgp neighbors` | Neighbor detail |
| `show ip eigrp neighbors` | EIGRP adjacencies |
| `show ip cef`* | Forwarding table |
| `show route-map`* | Route maps and match counts |
| `show ip prefix-list`* | Prefix lists |
| `show ip policy`* | Policy-based routing |

### Services and security

| Command | Purpose |
|---|---|
| `show access-lists` | ACL entries and hit counts |
| `show ip interface` | ACL applied per direction, helper address |
| `show ip nat translations` | NAT table |
| `show ip nat statistics` | NAT hits and misses |
| `show ip dhcp binding` | Leases |
| `show ip dhcp pool` | Pool use |
| `show ip dhcp conflict` | Address conflicts |
| `show standby brief` | HSRP state |
| `show vrrp brief`* | VRRP state |
| `show crypto isakmp sa` | IKEv1 phase 1 |
| `show crypto ikev2 sa`* | IKEv2 SA |
| `show crypto ipsec sa`* | Phase 2, encrypt and decrypt counters |
| `show interfaces tunnel`* | GRE or VTI status |
| `show policy-map interface`* | QoS counters |
| `show aaa servers` | RADIUS and TACACS+ state |

### Debug

| Command | Purpose |
|---|---|
| `debug ip packet` | Packet processing (use with an ACL) |
| `debug ip icmp`* | ICMP messages |
| `debug ip ospf adj` | OSPF adjacency events |
| `debug ip ospf hello`* | Hello mismatches |
| `debug ip bgp` | BGP events |
| `debug crypto isakmp`* | IKEv1 negotiation |
| `debug crypto ipsec` | IPsec negotiation |
| `debug ip nat` | Translations |
| `debug ip dhcp server packet` | DHCP exchange |
| `terminal monitor`* | Show debug on a remote session |
| `undebug all` | Stop all debugging |

## Switch

### VLAN and trunk

| Command | Purpose |
|---|---|
| `show vlan brief` | VLANs and access ports |
| `show interfaces trunk` | Allowed and native VLANs |
| `show interfaces switchport` | Administrative and operational mode |
| `show interfaces status` | Port state, VLAN, duplex, speed |
| `show vtp status` | VTP mode and revision |
| `show dtp interface` | Trunk negotiation |

### Spanning tree and EtherChannel

| Command | Purpose |
|---|---|
| `show spanning-tree` | Root, port roles and states |
| `show spanning-tree vlan` | One VLAN |
| `show spanning-tree summary` | Mode and guard features |
| `show spanning-tree inconsistentports` | Ports blocked by a guard |
| `show etherchannel summary` | Bundle and member flags |
| `show etherchannel port-channel` | Bundle detail |
| `show lacp neighbor`* | Partner state |
| `show pagp neighbor`* | Partner state |

### Access security and layer 2

| Command | Purpose |
|---|---|
| `show mac address-table` | MAC to port mapping |
| `show port-security` | Violations per port |
| `show port-security interface` | One port |
| `show ip dhcp snooping` | Trusted ports |
| `show ip dhcp snooping binding`* | Snooping table |
| `show ip arp inspection` | Dynamic ARP inspection |
| `show authentication sessions` | 802.1X and MAB sessions |
| `show dot1x all`* | 802.1X state |
| `show errdisable recovery` | Recovery settings |
| `show interfaces status err-disabled`* | Disabled ports and reason |
| `show power inline` | PoE |
| `show monitor session` | SPAN |

## Configuration commands a fix needs

| Command | Purpose |
|---|---|
| `interface` | Select an interface |
| `no shutdown` | Enable it |
| `ip address` | Set an address |
| `switchport mode access` | Access port |
| `switchport access vlan` | Assign VLAN |
| `switchport mode trunk` | Trunk port |
| `switchport trunk allowed vlan` | Allowed list |
| `switchport trunk native vlan` | Native VLAN |
| `channel-group` | Add to EtherChannel |
| `spanning-tree vlan` | Priority and root |
| `spanning-tree portfast` | Edge port |
| `ip route` | Static route |
| `router ospf` | OSPF process |
| `network` | Advertise a network |
| `passive-interface` | Stop hellos |
| `router bgp` | BGP process |
| `neighbor` | BGP peer |
| `ip access-list` | Named ACL |
| `ip access-group` | Apply ACL |
| `ip helper-address` | DHCP relay |
| `ip nat inside` | NAT direction |
| `standby` | HSRP |

## CLI behaviour the simulator must copy

- Unambiguous prefixes are accepted (`sh ip int br`).
- `?` lists the next words; Tab completes.
- `| include`, `| exclude`, `| begin`, `| section` filter output.
- `do` runs an EXEC command from configuration mode.
- Errors: `% Invalid input detected at '^' marker.`, `% Ambiguous command:`, `% Incomplete command.`
