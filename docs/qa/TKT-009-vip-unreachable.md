# TKT-009 vip-unreachable: Published web server cannot be reached from the Internet

Explored with Playwright (Guided mode) on 2026-12-09. Category: NAT, difficulty 3, prompt `FGT-DC #`.

## Summary

- Auto-detected bugs: 0
- Auto-detected gaps: 0
- Ticket outputs reachable and correct: 4/4
- Battery commands unsupported (parse error): 26/73

## Findings

None detected automatically.

## Ticket outputs

| action key | command | parsed as | printed expected line |
|---|---|---|---|
| show.firewall.vip | `show firewall vip` | show.firewall.vip | yes |
| show.firewall.policy | `show firewall policy` | show.firewall.policy | yes |
| show.firewall.policy.12 | `show firewall policy 12` | show.firewall.policy | yes |
| router.table.all | `get router info routing-table all` | router.table.all | yes |

## Debug flow and traffic

### inbound: Client (192.0.2.44) -> 198.51.100.10 TCP/443

**saddr + daddr filters**: flow lines expected 4, missing 0.

```
diagnose debug reset
  FGT-DC # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter saddr 192.0.2.44
  FGT-DC # diagnose debug flow filter saddr 192.0.2.44
  Synthetic
  Flow filter set: saddr = 192.0.2.44
diagnose debug flow filter daddr 198.51.100.10
  FGT-DC # diagnose debug flow filter daddr 198.51.100.10
  Synthetic
  Flow filter set: daddr = 198.51.100.10
diagnose debug flow show function-name enable
  FGT-DC # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-DC # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-DC # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: Client (192.0.2.44) -> 198.51.100.10 TCP/443 16:44:02
Adapted
2026-12-01 09:14:22 id=20085 trace_id=77 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 192.0.2.44:60122->198.51.100.10:443) tun_id=0.0.0.0 from wan1. flag [S]"
2026-12-01 09:14:22 id=20085 trace_id=77 func=init_ip_session_common line=6075 msg="allocate a new session-0001a2b3"
2026-12-01 09:14:22 id=20085 trace_id=77 func=vf_ip_route_input_common line=2611 msg="find a route: flag=80000000 gw-198.51.100.10 via root"
2026-12-01 09:14:22 id=20085 trace_id=77 func=fw_local_in_handler line=545 msg="iprope_in_check() check failed on policy 0, drop"
```

**addr filter**: flow lines expected 4, missing 0.

```
diagnose debug reset
  FGT-DC # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter addr 198.51.100.10
  FGT-DC # diagnose debug flow filter addr 198.51.100.10
  Synthetic
  Flow filter set: addr = 198.51.100.10
diagnose debug flow show function-name enable
  FGT-DC # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-DC # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-DC # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: Client (192.0.2.44) -> 198.51.100.10 TCP/443 16:44:02
Adapted
2026-12-01 09:14:22 id=20085 trace_id=77 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 192.0.2.44:60122->198.51.100.10:443) tun_id=0.0.0.0 from wan1. flag [S]"
2026-12-01 09:14:22 id=20085 trace_id=77 func=init_ip_session_common line=6075 msg="allocate a new session-0001a2b3"
2026-12-01 09:14:22 id=20085 trace_id=77 func=vf_ip_route_input_common line=2611 msg="find a route: flag=80000000 gw-198.51.100.10 via root"
2026-12-01 09:14:22 id=20085 trace_id=77 func=fw_local_in_handler line=545 msg="iprope_in_check() check failed on policy 0, drop"
```

With a non-matching filter the terminal showed: Traffic generated: Client (192.0.2.44) -> 198.51.100.10 TCP/443 16:44:03 \| Synthetic \| Traffic sent (192.0.2.44 -> 198.51.100.10), but no flow trace printed because your active flow filter does not match this flow. Run 'diagnose debug flow filter' to check it.

## Sniffer

No sniffer capture defined for this ticket.

## Unknown-target isolation

```
get router info routing-table details 198.51.100.77
FGT-DC # get router info routing-table details 198.51.100.77
Synthetic
(no routing-table details simulated for 198.51.100.77 in this ticket)

show firewall policy 4242
FGT-DC # show firewall policy 4242
Synthetic
(no firewall policy 4242 simulated in this ticket)
```

## Diagnosis and debrief

- Category radios: 14
- Confirm enabled with nothing selected: false
- Wrong category dialog: Confirm diagnosis

Marked lines:

2026-12-01 09:14:22 id=20085 trace_id=77 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 192.0.2.44:60122->198.51.100.10:443) tun_id=0.0.0.0 from wan1. flag [S]"

Root cause: Routing (no route / wrong next hop)

Explanation: QA wrong-catego …[clipped]
- Right category dialog: Confirm diagnosis

Marked lines:

2026-12-01 09:14:22 id=20085 trace_id=77 func=fw_local_in_handler line=545 msg="iprope_in_check() check failed on policy 0, drop"

Root cause: NAT (wrong or missing SNAT / VIP)

Explanation: QA probe: Policy 12 uses the real server address object as destination

Thi …[clipped]

```
Solved | Guided | Time 00:09 | 0 hints | 1 confirm | Root cause | Adapted | NAT (wrong or missing SNAT / VIP) | Policy 12 uses the real server address object as destination instead of the VIP. No policy references VIP-Web, so no DNAT happens: the packet stays addressed to the wan1 IP, is treated as traffic to the FortiGate and is dropped by the local-in check. | Fix: config firewall policy, edit 12, set dstaddr "VIP-Web". Run debug flow again: it should show DNAT to 172.16.1.20 followed by "Allowed by Policy-12". | Rubric |  Met | Correct root-cause category & line Matched root cause. |  Met | Diagnosed without reveal Solved independently. |  Met | Set filter before enabling debug Filtered traffic before enabling console debug. |  Met | Cleanup & production safety Debug cleanly stopped and no unsafe commands run. |  Met | Used <= 1 hint 0 of 3 hints used. | Your commands | get system sta …[clipped]
```

## Command battery

Status is the parser result. `ok` commands still need a human read of the output.

| command | parser | action | output (first 300 chars) |
|---|---|---|---|
| `?` | unknown |  | FGT-DC # ? ⏎ Synthetic ⏎   diagnose             Diagnostic and troubleshooting commands ⏎   get                  Display runtime system and routing state ⏎   show                 Display configuration blocks ⏎   execute              Run operational tools (ping, traceroute) ⏎   clear                Clear termina …[clipped] |
| `get system status` | ok | get.system.status | FGT-DC # get system status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get sys stat` | ok | get.system.status | FGT-DC # get sys stat ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system performance status` | ok | get.system.perf | FGT-DC # get system performance status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system interface` | ok | get.system.interface | FGT-DC # get system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system ha status` | ok | get.system.ha | FGT-DC # get system ha status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall policy` | ok | show.firewall.policy | FGT-DC # show firewall policy ⏎ Synthetic ⏎ config firewall policy ⏎     edit 12 ⏎         set name "Publish-Web" ⏎         set srcintf "wan1" ⏎         set dstintf "dmz" ⏎         set action accept ⏎         set srcaddr "all" ⏎         set dstaddr "SRV_172.16.1.20" ⏎         set schedule "always" ⏎         set service " …[clipped] |
| `show firewall policy \| grep name` | ok | show.firewall.policy | FGT-DC # show firewall policy \| grep name ⏎ Synthetic ⏎         set name "Publish-Web" |
| `show firewall vip` | ok | show.firewall.vip | FGT-DC # show firewall vip ⏎ Synthetic ⏎ config firewall vip ⏎     edit "VIP-Web" ⏎         set extip 198.51.100.10 ⏎         set mappedip "172.16.1.20" ⏎         set extintf "wan1" ⏎     next ⏎ end |
| `show system interface` | ok | show.system.interface | FGT-DC # show system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show router static` | ok | show.router.static | FGT-DC # show router static ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system global` | ok | show.system.global | FGT-DC # show system global ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table all` | ok | router.table.all | FGT-DC # get router info routing-table all ⏎ Synthetic ⏎ Routing table for VRF=0 ⏎ S*      0.0.0.0/0 [10/0] via 198.51.100.1, wan1 ⏎ C       172.16.1.0/24 is directly connected, dmz ⏎ C       198.51.100.0/24 is directly connected, wan1 |
| `get router info routing-table database` | ok | router.table.database | FGT-DC # get router info routing-table database ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table details 8.8.8.8` | ok | router.table.details | FGT-DC # get router info routing-table details 8.8.8.8 ⏎ Synthetic ⏎ (no routing-table details simulated for 8.8.8.8 in this ticket) |
| `diagnose ip arp list` | ok | ip.arp.list | FGT-DC # diagnose ip arp list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip proute match 8.8.8.8` | unknown |  | FGT-DC # diagnose ip proute match 8.8.8.8 ⏎ Synthetic ⏎ error: Command parse error before 'proute' (Unknown action 0) |
| `diagnose ip address list` | ok | ip.address.list | FGT-DC # diagnose ip address list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip rtcache list` | unknown |  | FGT-DC # diagnose ip rtcache list ⏎ Synthetic ⏎ error: Command parse error before 'rtcache' (Unknown action 0) |
| `diagnose sys session list` | ok | sys.session.list | FGT-DC # diagnose sys session list ⏎ Adapted ⏎ total session 0 |
| `diagnose sys session stat` | ok | sys.session.stat | FGT-DC # diagnose sys session stat ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys session filter src 1.1.1.1` | ok | sys.session.filter.src | FGT-DC # diagnose sys session filter src 1.1.1.1 ⏎ Synthetic ⏎ Session filter set: src = 1.1.1.1 |
| `diagnose sys session clear` | ok | sys.session.clear | FGT-DC # diagnose sys session clear ⏎ Synthetic ⏎ Filtered sessions cleared. |
| `diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1` | unknown |  | FGT-DC # diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1 ⏎ Synthetic ⏎ error: Command parse error before 'lookup' (Unknown action 0) |
| `diagnose firewall proute list` | ok | firewall.proute.list | FGT-DC # diagnose firewall proute list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose firewall ippool list` | ok | firewall.ippool.list | FGT-DC # diagnose firewall ippool list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose hardware sysinfo memory` | unknown |  | FGT-DC # diagnose hardware sysinfo memory ⏎ Synthetic ⏎ error: Command parse error before 'memory' (Unknown action 0) |
| `diagnose hardware sysinfo conserve` | ok | hardware.conserve | FGT-DC # diagnose hardware sysinfo conserve ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys top` | ok | sys.top | FGT-DC # diagnose sys top ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys ha status` | unknown |  | FGT-DC # diagnose sys ha status ⏎ Synthetic ⏎ error: Command parse error before 'status' (Unknown action 0) |
| `diagnose sys ha checksum show` | unknown |  | FGT-DC # diagnose sys ha checksum show ⏎ Synthetic ⏎ error: Command parse error before 'show' (Unknown action 0) |
| `diagnose netlink interface list` | ok | netlink.interface.list | FGT-DC # diagnose netlink interface list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose netlink device list` | unknown |  | FGT-DC # diagnose netlink device list ⏎ Synthetic ⏎ error: Command parse error before 'device' (Unknown action 0) |
| `get hardware nic port1` | unknown |  | FGT-DC # get hardware nic port1 ⏎ Synthetic ⏎ error: Command parse error before 'hardware' (Unknown action 0) |
| `get system arp` | ok | ip.arp.list | FGT-DC # get system arp ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info ospf status` | unknown |  | FGT-DC # get router info ospf status ⏎ Synthetic ⏎ error: Command parse error before 'ospf' (Unknown action 0) |
| `get router info bgp summary` | unknown |  | FGT-DC # get router info bgp summary ⏎ Synthetic ⏎ error: Command parse error before 'bgp' (Unknown action 0) |
| `diagnose vpn ike gateway list` | ok | vpn.ike.gateway.list | FGT-DC # diagnose vpn ike gateway list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose vpn tunnel list` | ok | vpn.tunnel.list | FGT-DC # diagnose vpn tunnel list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get vpn ipsec tunnel summary` | ok | vpn.ipsec.summary | FGT-DC # get vpn ipsec tunnel summary ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose test application ike 1` | unknown |  | FGT-DC # diagnose test application ike 1 ⏎ Synthetic ⏎ error: Command parse error before 'application' (Unknown action 0) |
| `execute ping 8.8.8.8` | ok | exec.ping | FGT-DC # execute ping 8.8.8.8 ⏎ Synthetic ⏎ (ping to 8.8.8.8 is not simulated in this ticket) |
| `execute traceroute 8.8.8.8` | ok | exec.traceroute | FGT-DC # execute traceroute 8.8.8.8 ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute log display` | ok | exec.log.display | FGT-DC # execute log display ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute tac report` | unknown |  | FGT-DC # execute tac report ⏎ Synthetic ⏎ error: Command parse error before 'tac' (Unknown action 0) |
| `execute ha manage 0` | unknown |  | FGT-DC # execute ha manage 0 ⏎ Synthetic ⏎ error: Command parse error before 'ha' (Unknown action 0) |
| `diagnose sniffer packet any "icmp" 4 3` | ok | sniffer.packet | FGT-DC # diagnose sniffer packet any "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[any] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
| `diagnose debug application ike -1` | ok | debug.app.ike | FGT-DC # diagnose debug application ike -1 ⏎ Synthetic ⏎ IKE daemon debug armed (level -1). Run 'diagnose debug enable' and generate VPN traffic. |
| `diagnose debug console timestamp enable` | ok | debug.console.timestamp.enable | FGT-DC # diagnose debug console timestamp enable ⏎ Synthetic ⏎ Console timestamps enabled. |
| `diagnose debug flow show iprope enable` | ok | debug.flow.show.iprope.enable | FGT-DC # diagnose debug flow show iprope enable ⏎ Synthetic ⏎ Show iprope enabled. |
| `diagnose debug flow filter clear` | ok | debug.flow.filter.clear | FGT-DC # diagnose debug flow filter clear ⏎ Synthetic ⏎ Flow filter cleared. |
| `diagnose debug flow filter proto 6` | ok | debug.flow.filter.proto | FGT-DC # diagnose debug flow filter proto 6 ⏎ Synthetic ⏎ Flow filter set: proto = 6 |
| `diagnose debug flow filter dport 443` | ok | debug.flow.filter.dport | FGT-DC # diagnose debug flow filter dport 443 ⏎ Synthetic ⏎ Flow filter set: dport = 443 |
| `diagnose debug info` | unknown |  | FGT-DC # diagnose debug info ⏎ Synthetic ⏎ error: Command parse error before 'info' (Unknown action 0) |
| `diagnose debug reset` | ok | debug.reset | FGT-DC # diagnose debug reset ⏎ Synthetic ⏎ All active debug flags stopped and reset. |
| `config system interface` | unknown |  | FGT-DC # config system interface ⏎ Synthetic ⏎ error: Command parse error before 'config' (Unknown action 0) |
| `exit` | unknown |  | FGT-DC # exit ⏎ Synthetic ⏎ error: Command parse error before 'exit' (Unknown action 0) |
| `clear` | ok | util.clear |  |
| `history` | unknown |  | FGT-DC # history ⏎ Synthetic ⏎ error: Command parse error before 'history' (Unknown action 0) |
| `foobar` | unknown |  | FGT-DC # foobar ⏎ Synthetic ⏎ error: Command parse error before 'foobar' (Unknown action 0) |
| `get` | incomplete |  | FGT-DC # get ⏎ Synthetic ⏎ error: Incomplete command after 'get'. Expected: system \| router \| vpn |
| `show` | incomplete |  | FGT-DC # show ⏎ Synthetic ⏎ error: Incomplete command after 'show'. Expected: firewall \| router \| system \| user \| webfilter \| vpn |
| `diagnose` | incomplete |  | FGT-DC # diagnose ⏎ Synthetic ⏎ error: Incomplete command after 'diagnose'. Expected: debug \| sniffer \| sys \| vpn \| ip \| firewall \| netlink \| test \| hardware |
| `execute` | incomplete |  | FGT-DC # execute ⏎ Synthetic ⏎ error: Incomplete command after 'execute'. Expected: log \| ping \| traceroute |
| `get system status \| grep Version` | ok | get.system.status | FGT-DC # get system status \| grep Version ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system status \| grep nomatchxyz` | ok | get.system.status | FGT-DC # get system status \| grep nomatchxyz ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall policy 999` | ok | show.firewall.policy | FGT-DC # show firewall policy 999 ⏎ Synthetic ⏎ (no firewall policy 999 simulated in this ticket) |
| `get router info routing-table details notanip` | invalid-arg |  | FGT-DC # get router info routing-table details notanip ⏎ Synthetic ⏎ error: Invalid IPv4 address 'notanip'. Expected format like 10.10.1.50. |
| `diagnose sys session list 9.9.9.9` | unknown |  | FGT-DC # diagnose sys session list 9.9.9.9 ⏎ Synthetic ⏎ error: Command parse error before '9.9.9.9' (Unknown action 0) |
| `execute ping` | incomplete |  | FGT-DC # execute ping ⏎ Synthetic ⏎ error: Incomplete command after 'execute ping'. Expected: <target> (IP address or FQDN) |
| `execute ping 999.1.1.1` | ok | exec.ping | FGT-DC # execute ping 999.1.1.1 ⏎ Synthetic ⏎ (ping to 999.1.1.1 is not simulated in this ticket) |
| `diagnose debug flow trace start 0` | ok | debug.flow.trace.start | FGT-DC # diagnose debug flow trace start 0 ⏎ Synthetic ⏎ Flow trace armed for next 10 matching packet(s). |
| `diagnose sniffer packet nosuchif "icmp" 4 3` | ok | sniffer.packet | FGT-DC # diagnose sniffer packet nosuchif "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[nosuchif] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
