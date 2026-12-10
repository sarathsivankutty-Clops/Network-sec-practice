# Enterprise topologies and troubleshooting scenarios

These topologies and scenarios are original proposals for this app. Hostnames and addresses are lab values. They were informed by the pages saved under `.firecrawl/net/` (list at the end).

## Topology T1: headquarters campus

```
ISP1 --- RTR-EDGE1 ---+                +--- DMZ-SW --- WEB01 (Linux)
                      +--- FGT-HQ ----+
ISP2 --- RTR-EDGE2 ---+   (HA pair)    +--- CORE-SW1 === CORE-SW2   (HSRP, EtherChannel)
                                              |   \     /   |
                                           ACC-SW1        ACC-SW2
                                           PC-FIN         PC-HR
                                    SRV-SW: DC01 (AD, DNS, DHCP), FS01, NPS01, SYSLOG (Linux)
```

| VLAN | Purpose | Subnet | Gateway |
|---|---|---|---|
| 10 | Finance | 10.1.10.0/24 | 10.1.10.1 (HSRP) |
| 20 | HR | 10.1.20.0/24 | 10.1.20.1 |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 |
| 50 | Servers | 10.1.50.0/24 | 10.1.50.1 |
| 99 | Management and native | 10.1.99.0/24 | 10.1.99.1 |
| transit | Core to FortiGate | 10.1.254.0/29 | |
| DMZ | Published servers | 172.16.1.0/24 | 172.16.1.1 |

## Topology T2: headquarters and two branches

```
FGT-HQ (T1) === IPsec / SD-WAN === FGT-BR1 --- BR1-SW --- PC-BR1
      \\
       === IPsec === RTR-BR2 (Cisco) --- BR2-SW --- PC-BR2
BR1 uses two ISPs. OSPF or BGP runs over the tunnels.
```

BR1: 10.2.0.0/16. BR2: 10.3.0.0/16.

## Topology T3: data centre

```
RTR-WAN1, RTR-WAN2 --- FGT-DC (HA) --- DC-CORE1 === DC-CORE2 --- web, app and database tiers (Linux)
```

Web 10.4.10.0/24, application 10.4.20.0/24, database 10.4.30.0/24.

## Scenarios

Level 1 has one fault on one device. Level 2 needs evidence from several devices. Level 3 has two faults or a misleading symptom.

| ID | Level | Topology | Symptom | Root cause | Devices and key commands |
|---|---|---|---|---|---|
| E01 | 1 | T1 | One finance PC gets a 169.254 address | Access port in the wrong VLAN | PC `ipconfig /all`; ACC-SW1 `show vlan brief`, `show interfaces switchport` |
| E02 | 1 | T1 | Whole finance VLAN has no network | VLAN 10 missing from the trunk allowed list | ACC-SW1, CORE-SW1 `show interfaces trunk` |
| E03 | 1 | T1 | New PC port stays down | Port security violation, port err-disabled | ACC-SW1 `show interfaces status err-disabled`, `show port-security interface` |
| E04 | 2 | T1 | HR PCs get no lease; static addresses work | `ip helper-address` missing on the VLAN 20 interface | PC `ipconfig /renew`; CORE-SW1 `show ip interface`; DC01 `Get-DhcpServerv4ScopeStatistics` |
| E05 | 2 | T1 | Leases fail for some users | DHCP scope exhausted | DC01 `Get-DhcpServerv4ScopeStatistics`, `Get-DhcpServerv4Lease` |
| E06 | 2 | T1 | Intermittent slowness between core switches | EtherChannel member suspended by a mode mismatch | `show etherchannel summary`, `show lacp neighbor` |
| E07 | 2 | T1 | Native VLAN warnings; management unreachable | Native VLAN mismatch | `show logging`, `show interfaces trunk` |
| E08 | 3 | T1 | Whole network slow, high CPU on switches | Layer 2 loop: a rogue switch and no BPDU guard | `show spanning-tree`, `show processes cpu`, `show mac address-table` |
| E09 | 2 | T1 | Traffic takes a long path | Wrong STP root bridge | `show spanning-tree vlan` |
| E10 | 2 | T1 | Gateway fails when CORE-SW1 reboots | HSRP group or priority mismatch | `show standby brief`; PC `arp -a` |
| E11 | 1 | T1 | Users cannot browse; ping to 8.8.8.8 works | PC points at the wrong DNS server | PC `nslookup`, `ipconfig /all` |
| E12 | 2 | T1 | Internet works, internal names fail | DNS forwarder or zone record wrong on DC01 | DC01 `Get-DnsServerResourceRecord`, `Get-DnsServerForwarder` |
| E13 | 2 | T1 | No Internet from the server VLAN | Missing return route on the core for the FortiGate transit | FGT `diagnose sniffer packet`, `get router info routing-table all`; core `show ip route` |
| E14 | 2 | T1 | One VLAN cannot reach the Internet | No firewall policy or NAT for that subnet | PC `tracert`; FGT `diagnose debug flow` |
| E15 | 2 | T1 | Published web site down from outside | VIP not used in the policy, or web service stopped | FGT `show firewall vip`, debug flow; WEB01 `ss -tulpn`, `systemctl status nginx` |
| E16 | 3 | T1 | Web site down although the policy is correct | Host firewall on WEB01 blocks 443 | FGT sniffer shows SYN without reply; WEB01 `tcpdump`, `iptables -L -n -v` |
| E17 | 2 | T1 | Outbound Internet fails after an ISP change | Edge router NAT ACL or default route wrong | RTR-EDGE1 `show ip nat translations`, `show access-lists`, `show ip route` |
| E18 | 3 | T1 | Domain logon slow or failing for one PC | Time skew breaks Kerberos | PC `w32tm /query /status`, `klist`; DC01 `dcdiag` |
| E19 | 2 | T1 | Users of one group lose access after a change | FortiGate LDAP group filter or AD membership wrong | FGT `diagnose test authserver ldap`; DC01 `Get-ADGroupMember` |
| E20 | 3 | T1 | New accounts work at one site only | AD replication failing, blocked by a firewall port | `repadmin /replsummary`, `repadmin /showrepl`; FGT debug flow |
| E21 | 3 | T1 | Wired 802.1X users rejected | RADIUS shared secret or NPS policy mismatch | ACC-SW1 `show authentication sessions`, `show aaa servers`; FGT sniffer; NPS01 event log |
| E22 | 2 | T2 | Branch tunnel down after maintenance | IKE proposal or pre-shared key mismatch (FortiGate to Cisco) | FGT `diagnose debug application ike -1`; RTR-BR2 `show crypto ikev2 sa` |
| E23 | 2 | T2 | Tunnel up, no traffic | Phase 2 selectors or encryption ACL mismatch | FGT `diagnose vpn tunnel list`; RTR-BR2 `show crypto ipsec sa`, `show access-lists` |
| E24 | 3 | T2 | Small pings work, file copies hang | MTU problem on the tunnel | PC `ping -f -l`; FGT sniffer; router `show interfaces tunnel` |
| E25 | 2 | T2 | OSPF neighbor stuck in EXSTART | MTU mismatch | `show ip ospf neighbor`, `show ip ospf interface`; FGT `get router info ospf neighbor` |
| E26 | 2 | T2 | OSPF neighbor never appears | Area, timer or passive-interface mismatch | `show ip ospf interface`, `debug ip ospf hello` |
| E27 | 3 | T2 | One direction of branch traffic dropped | Asymmetric routing and reverse path check | FGT debug flow, `get router info routing-table database` |
| E28 | 2 | T2 | Calls choppy when one ISP degrades | SD-WAN health check or rule wrong | FGT `diagnose sys sdwan health-check`, `diagnose sys sdwan service` |
| E29 | 3 | T2 | BGP up, branch prefix missing | Route map or prefix list filters it | `show ip bgp summary`, `show ip prefix-list`, `show route-map` |
| E30 | 3 | T3 | Application cannot reach the database after failover | Stale ARP, or HA peers out of sync | FGT `diagnose sys ha checksum cluster`; switch `show mac address-table`; app `ip neigh` |
| E31 | 2 | T3 | API calls time out between tiers | Missing policy between application and database VLANs | app `nc -zv`; FGT debug flow; db `ss -tulpn` |
| E32 | 3 | T3 | HTTPS errors for internal users only | SSL inspection CA not trusted on clients | PC `certutil -store`; Linux `openssl s_client`; FGT `show firewall ssl-ssh-profile` |

## Simulator capabilities these need

| Capability | Scenarios |
|---|---|
| VLAN, trunk, native VLAN, port state | E01 to E03, E07 |
| EtherChannel, spanning tree, HSRP | E06, E08 to E10 |
| DHCP, DNS | E04, E05, E11, E12 |
| Routing, ACL, NAT, firewall policy, VIP | E13 to E17, E31 |
| Host service and host firewall | E15, E16, E31 |
| AD, Kerberos, time, LDAP, RADIUS | E18 to E21 |
| IPsec, MTU | E22 to E24 |
| OSPF, BGP, SD-WAN, reverse path check | E25 to E29 |
| HA, ARP, TLS trust | E30, E32 |

Suggested first slice: E01, E02, E04, E11, E14 and E16 on T1. They use all device types with only VLAN, DHCP, DNS, routing and policy behaviour.

## Pages consulted

- <https://networklessons.com/switching/troubleshooting-vlans-trunks>
- <https://dev.to/netengineerlabcom/vlan-trunk-troubleshooting-7-checks-before-you-blame-the-switch-3f3j>
- <https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/13684-12.html>
- <https://aaanetworkx.com/ospf-neighbor-stuck-in-exstart/>
- <https://community.fortinet.com/support-forum-92/trunk-between-cisco-switch-and-fortigate-using-lacp-154911>
- <https://community.fortinet.com/fortigate-3/troubleshooting-tip-lacp-issue-between-fortigate-and-cisco-switch-227495>
- <https://www.cisco.com/c/en/us/support/docs/lan-switching/8021x/220919-troubleshoot-dot1x-on-catalyst-9000-seri.html>
- <https://www.cisco.com/c/en/us/td/docs/solutions/Enterprise/Campus/campover.html>
- <https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/ad-ds-troubleshooting>
- <https://www.dell.com/support/kbdoc/en-kg/000178954/windows-server-troubleshooting-active-directory-and-dns-replication>
