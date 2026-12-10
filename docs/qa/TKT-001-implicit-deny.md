# TKT-001 implicit-deny: DMZ host cannot reach internal app server on HTTPS

Explored with Playwright (Guided mode) on 2026-12-09. Category: Policy/NAT, difficulty 1, prompt `FGT-EDGE #`.

## Summary

- Auto-detected bugs: 0
- Auto-detected gaps: 0
- Ticket outputs reachable and correct: 8/8
- Battery commands unsupported (parse error): 26/73

## Findings

None detected automatically.

## Ticket outputs

| action key | command | parsed as | printed expected line |
|---|---|---|---|
| get.system.status | `get system status` | get.system.status | yes |
| get.system.interface | `get system interface` | get.system.interface | yes |
| router.table.all | `get router info routing-table all` | router.table.all | yes |
| router.table.details.172.16.50.10 | `get router info routing-table details 172.16.50.10` | router.table.details | yes |
| show.firewall.policy.1 | `show firewall policy 1` | show.firewall.policy | yes |
| show.firewall.policy.2 | `show firewall policy 2` | show.firewall.policy | yes |
| show.firewall.policy | `show firewall policy` | show.firewall.policy | yes |
| exec.ping.172.16.50.10 | `execute ping 172.16.50.10` | exec.ping | yes |

## Debug flow and traffic

### dmz-to-app-443: DMZ-WEB1 (10.10.20.15) -> APP-01 (172.16.50.10) TCP/443

**saddr + daddr filters**: flow lines expected 4, missing 0.

```
diagnose debug reset
  FGT-EDGE # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter saddr 10.10.20.15
  FGT-EDGE # diagnose debug flow filter saddr 10.10.20.15
  Synthetic
  Flow filter set: saddr = 10.10.20.15
diagnose debug flow filter daddr 172.16.50.10
  FGT-EDGE # diagnose debug flow filter daddr 172.16.50.10
  Synthetic
  Flow filter set: daddr = 172.16.50.10
diagnose debug flow show function-name enable
  FGT-EDGE # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-EDGE # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-EDGE # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: DMZ-WEB1 (10.10.20.15) -> APP-01 (172.16.50.10) TCP/443 16:42:31
Adapted
2026-12-01 09:14:22 id=20085 trace_id=12 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 10.10.20.15:51842->172.16.50.10:443) tun_id=0.0.0.0 from dmz. flag [S], seq 28941102"
2026-12-01 09:14:22 id=20085 trace_id=12 func=init_ip_session_common line=6075 msg="allocate a new session-00004a1b"
2026-12-01 09:14:22 id=20085 trace_id=12 func=vf_ip_route_input_common line=2611 msg="find a route: flag=04000000 gw-172.16.50.10 via port2"
2026-12-01 09:14:22 id=20085 trace_id=12 func=fw_forward_handler line=758 msg="Denied by forward policy check (policy 0)"
```

**addr filter**: flow lines expected 4, missing 0.

```
diagnose debug reset
  FGT-EDGE # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter addr 172.16.50.10
  FGT-EDGE # diagnose debug flow filter addr 172.16.50.10
  Synthetic
  Flow filter set: addr = 172.16.50.10
diagnose debug flow show function-name enable
  FGT-EDGE # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-EDGE # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-EDGE # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: DMZ-WEB1 (10.10.20.15) -> APP-01 (172.16.50.10) TCP/443 16:42:32
Adapted
2026-12-01 09:14:22 id=20085 trace_id=12 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 10.10.20.15:51842->172.16.50.10:443) tun_id=0.0.0.0 from dmz. flag [S], seq 28941102"
2026-12-01 09:14:22 id=20085 trace_id=12 func=init_ip_session_common line=6075 msg="allocate a new session-00004a1b"
2026-12-01 09:14:22 id=20085 trace_id=12 func=vf_ip_route_input_common line=2611 msg="find a route: flag=04000000 gw-172.16.50.10 via port2"
2026-12-01 09:14:22 id=20085 trace_id=12 func=fw_forward_handler line=758 msg="Denied by forward policy check (policy 0)"
```

With a non-matching filter the terminal showed: Traffic generated: DMZ-WEB1 (10.10.20.15) -> APP-01 (172.16.50.10) TCP/443 16:42:33 \| Synthetic \| Traffic sent (10.10.20.15 -> 172.16.50.10), but no flow trace printed because your active flow filter does not match this flow. Run 'diagnose debug flow filter' to check it.

## Sniffer

`diagnose sniffer packet dmz "host 10.10.20.15" 4 5`

```
FGT-EDGE # diagnose sniffer packet dmz "host 10.10.20.15" 4 5
Synthetic
interfaces=[dmz]
filters=[host 10.10.20.15]
Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop.
--- after Generate traffic ---
FGT-EDGE # Sniffer capture: DMZ-WEB1 (10.10.20.15) -> APP-01 (172.16.50.10) TCP/443
Adapted
0.214102 dmz in 10.10.20.15.51842 -> 172.16.50.10.443: syn 28941102
1.215044 dmz in 10.10.20.15.51842 -> 172.16.50.10.443: syn 28941102
```

## Unknown-target isolation

```
get router info routing-table details 198.51.100.77
FGT-EDGE # get router info routing-table details 198.51.100.77
Synthetic
(no routing-table details simulated for 198.51.100.77 in this ticket)

show firewall policy 4242
FGT-EDGE # show firewall policy 4242
Synthetic
(no firewall policy 4242 simulated in this ticket)
```

## Diagnosis and debrief

- Category radios: 14
- Confirm enabled with nothing selected: false
- Wrong category dialog: Confirm diagnosis

Marked lines:

Version: FortiGate-VM64-KVM v7.4.4,build2662,240514 (GA.F)

Root cause: Routing (no route / wrong next hop)

Explanation: QA wrong-category probe

This will be attempt 1 of 3.

Keep investigating
Confirm diagnosis
- Right category dialog: Confirm diagnosis

Marked lines:

2026-12-01 09:14:22 id=20085 trace_id=12 func=fw_forward_handler line=758 msg="Denied by forward policy check (policy 0)"

Root cause: Policy (implicit deny / deny rule)

Explanation: QA probe: No firewall policy permits traffic from dmz (10.10.20.15) to

This will  …[clipped]

```
Solved | Guided | Time 00:10 | 0 hints | 1 confirm | Root cause | Fortinet KB | Policy (implicit deny / deny rule) | No firewall policy permits traffic from dmz (10.10.20.15) to port2 (172.16.50.10:443), so FortiGate hits implicit deny (policy 0). | Fix: Add an accept firewall policy with srcintf "dmz", dstintf "port2", srcaddr DMZ-WEB1 (10.10.20.15/32), dstaddr APP-01 (172.16.50.10/32), service HTTPS, and logging enabled. | Rubric |  Met | Correct root-cause category & line Matched root cause. |  Met | Diagnosed without reveal Solved independently. |  Met | Set filter before enabling debug Filtered traffic before enabling console debug. |  Met | Cleanup & production safety Debug cleanly stopped and no unsafe commands run. |  Met | Used <= 1 hint 0 of 3 hints used. | Your commands | get system status | get system status | get system interface | get router info routing-table all | get rou …[clipped]
```

## Command battery

Status is the parser result. `ok` commands still need a human read of the output.

| command | parser | action | output (first 300 chars) |
|---|---|---|---|
| `?` | unknown |  | FGT-EDGE # ? ⏎ Synthetic ⏎   diagnose             Diagnostic and troubleshooting commands ⏎   get                  Display runtime system and routing state ⏎   show                 Display configuration blocks ⏎   execute              Run operational tools (ping, traceroute) ⏎   clear                Clear termi …[clipped] |
| `get system status` | ok | get.system.status | FGT-EDGE # get system status ⏎ Adapted ⏎ Version: FortiGate-VM64-KVM v7.4.4,build2662,240514 (GA.F) ⏎ Serial-Number: FGVM01LAB0000001 ⏎ License Status: Valid ⏎ Operation Mode: NAT ⏎ Virtual domain configuration: disable ⏎ Current HA mode: standalone |
| `get sys stat` | ok | get.system.status | FGT-EDGE # get sys stat ⏎ Adapted ⏎ Version: FortiGate-VM64-KVM v7.4.4,build2662,240514 (GA.F) ⏎ Serial-Number: FGVM01LAB0000001 ⏎ License Status: Valid ⏎ Operation Mode: NAT ⏎ Virtual domain configuration: disable ⏎ Current HA mode: standalone |
| `get system performance status` | ok | get.system.perf | FGT-EDGE # get system performance status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system interface` | ok | get.system.interface | FGT-EDGE # get system interface ⏎ Synthetic ⏎ == [ port1 ]   ip: 10.10.10.1 255.255.255.0   status: up   (LAN) ⏎ == [ dmz ]     ip: 10.10.20.1 255.255.255.0   status: up   (DMZ) ⏎ == [ port2 ]   ip: 172.16.50.1 255.255.255.0  status: up   (Servers) ⏎ == [ wan1 ]    ip: 203.0.113.10 255.255.255.0 status: up    …[clipped] |
| `get system ha status` | ok | get.system.ha | FGT-EDGE # get system ha status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall policy` | ok | show.firewall.policy | FGT-EDGE # show firewall policy ⏎ Adapted ⏎ config firewall policy ⏎     edit 1 ⏎         set name "LAN-to-Internet" ⏎         set srcintf "port1" ⏎         set dstintf "wan1" ⏎         set action accept ⏎         set srcaddr "LAN_10.10.10.0_24" ⏎         set dstaddr "all" ⏎         set service "ALL" ⏎         set nat en …[clipped] |
| `show firewall policy \| grep name` | ok | show.firewall.policy | FGT-EDGE # show firewall policy \| grep name ⏎ Adapted ⏎         set name "LAN-to-Internet" ⏎         set name "LAN-to-AppServers" |
| `show firewall vip` | ok | show.firewall.vip | FGT-EDGE # show firewall vip ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system interface` | ok | show.system.interface | FGT-EDGE # show system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show router static` | ok | show.router.static | FGT-EDGE # show router static ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system global` | ok | show.system.global | FGT-EDGE # show system global ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table all` | ok | router.table.all | FGT-EDGE # get router info routing-table all ⏎ Adapted ⏎ Routing table for VRF=0 ⏎ S*      0.0.0.0/0 [10/0] via 203.0.113.1, wan1 ⏎ C       10.10.10.0/24 is directly connected, port1 ⏎ C       10.10.20.0/24 is directly connected, dmz ⏎ C       172.16.50.0/24 is directly connected, port2 ⏎ C       203.0.113.0/24 i …[clipped] |
| `get router info routing-table database` | ok | router.table.database | FGT-EDGE # get router info routing-table database ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table details 8.8.8.8` | ok | router.table.details | FGT-EDGE # get router info routing-table details 8.8.8.8 ⏎ Synthetic ⏎ (no routing-table details simulated for 8.8.8.8 in this ticket) |
| `diagnose ip arp list` | ok | ip.arp.list | FGT-EDGE # diagnose ip arp list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip proute match 8.8.8.8` | unknown |  | FGT-EDGE # diagnose ip proute match 8.8.8.8 ⏎ Synthetic ⏎ error: Command parse error before 'proute' (Unknown action 0) |
| `diagnose ip address list` | ok | ip.address.list | FGT-EDGE # diagnose ip address list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip rtcache list` | unknown |  | FGT-EDGE # diagnose ip rtcache list ⏎ Synthetic ⏎ error: Command parse error before 'rtcache' (Unknown action 0) |
| `diagnose sys session list` | ok | sys.session.list | FGT-EDGE # diagnose sys session list ⏎ Adapted ⏎ total session 0 |
| `diagnose sys session stat` | ok | sys.session.stat | FGT-EDGE # diagnose sys session stat ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys session filter src 1.1.1.1` | ok | sys.session.filter.src | FGT-EDGE # diagnose sys session filter src 1.1.1.1 ⏎ Synthetic ⏎ Session filter set: src = 1.1.1.1 |
| `diagnose sys session clear` | ok | sys.session.clear | FGT-EDGE # diagnose sys session clear ⏎ Synthetic ⏎ Filtered sessions cleared. |
| `diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1` | unknown |  | FGT-EDGE # diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1 ⏎ Synthetic ⏎ error: Command parse error before 'lookup' (Unknown action 0) |
| `diagnose firewall proute list` | ok | firewall.proute.list | FGT-EDGE # diagnose firewall proute list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose firewall ippool list` | ok | firewall.ippool.list | FGT-EDGE # diagnose firewall ippool list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose hardware sysinfo memory` | unknown |  | FGT-EDGE # diagnose hardware sysinfo memory ⏎ Synthetic ⏎ error: Command parse error before 'memory' (Unknown action 0) |
| `diagnose hardware sysinfo conserve` | ok | hardware.conserve | FGT-EDGE # diagnose hardware sysinfo conserve ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys top` | ok | sys.top | FGT-EDGE # diagnose sys top ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys ha status` | unknown |  | FGT-EDGE # diagnose sys ha status ⏎ Synthetic ⏎ error: Command parse error before 'status' (Unknown action 0) |
| `diagnose sys ha checksum show` | unknown |  | FGT-EDGE # diagnose sys ha checksum show ⏎ Synthetic ⏎ error: Command parse error before 'show' (Unknown action 0) |
| `diagnose netlink interface list` | ok | netlink.interface.list | FGT-EDGE # diagnose netlink interface list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose netlink device list` | unknown |  | FGT-EDGE # diagnose netlink device list ⏎ Synthetic ⏎ error: Command parse error before 'device' (Unknown action 0) |
| `get hardware nic port1` | unknown |  | FGT-EDGE # get hardware nic port1 ⏎ Synthetic ⏎ error: Command parse error before 'hardware' (Unknown action 0) |
| `get system arp` | ok | ip.arp.list | FGT-EDGE # get system arp ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info ospf status` | unknown |  | FGT-EDGE # get router info ospf status ⏎ Synthetic ⏎ error: Command parse error before 'ospf' (Unknown action 0) |
| `get router info bgp summary` | unknown |  | FGT-EDGE # get router info bgp summary ⏎ Synthetic ⏎ error: Command parse error before 'bgp' (Unknown action 0) |
| `diagnose vpn ike gateway list` | ok | vpn.ike.gateway.list | FGT-EDGE # diagnose vpn ike gateway list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose vpn tunnel list` | ok | vpn.tunnel.list | FGT-EDGE # diagnose vpn tunnel list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get vpn ipsec tunnel summary` | ok | vpn.ipsec.summary | FGT-EDGE # get vpn ipsec tunnel summary ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose test application ike 1` | unknown |  | FGT-EDGE # diagnose test application ike 1 ⏎ Synthetic ⏎ error: Command parse error before 'application' (Unknown action 0) |
| `execute ping 8.8.8.8` | ok | exec.ping | FGT-EDGE # execute ping 8.8.8.8 ⏎ Synthetic ⏎ (ping to 8.8.8.8 is not simulated in this ticket) |
| `execute traceroute 8.8.8.8` | ok | exec.traceroute | FGT-EDGE # execute traceroute 8.8.8.8 ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute log display` | ok | exec.log.display | FGT-EDGE # execute log display ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute tac report` | unknown |  | FGT-EDGE # execute tac report ⏎ Synthetic ⏎ error: Command parse error before 'tac' (Unknown action 0) |
| `execute ha manage 0` | unknown |  | FGT-EDGE # execute ha manage 0 ⏎ Synthetic ⏎ error: Command parse error before 'ha' (Unknown action 0) |
| `diagnose sniffer packet any "icmp" 4 3` | ok | sniffer.packet | FGT-EDGE # diagnose sniffer packet any "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[any] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
| `diagnose debug application ike -1` | ok | debug.app.ike | FGT-EDGE # diagnose debug application ike -1 ⏎ Synthetic ⏎ IKE daemon debug armed (level -1). Run 'diagnose debug enable' and generate VPN traffic. |
| `diagnose debug console timestamp enable` | ok | debug.console.timestamp.enable | FGT-EDGE # diagnose debug console timestamp enable ⏎ Synthetic ⏎ Console timestamps enabled. |
| `diagnose debug flow show iprope enable` | ok | debug.flow.show.iprope.enable | FGT-EDGE # diagnose debug flow show iprope enable ⏎ Synthetic ⏎ Show iprope enabled. |
| `diagnose debug flow filter clear` | ok | debug.flow.filter.clear | FGT-EDGE # diagnose debug flow filter clear ⏎ Synthetic ⏎ Flow filter cleared. |
| `diagnose debug flow filter proto 6` | ok | debug.flow.filter.proto | FGT-EDGE # diagnose debug flow filter proto 6 ⏎ Synthetic ⏎ Flow filter set: proto = 6 |
| `diagnose debug flow filter dport 443` | ok | debug.flow.filter.dport | FGT-EDGE # diagnose debug flow filter dport 443 ⏎ Synthetic ⏎ Flow filter set: dport = 443 |
| `diagnose debug info` | unknown |  | FGT-EDGE # diagnose debug info ⏎ Synthetic ⏎ error: Command parse error before 'info' (Unknown action 0) |
| `diagnose debug reset` | ok | debug.reset | FGT-EDGE # diagnose debug reset ⏎ Synthetic ⏎ All active debug flags stopped and reset. |
| `config system interface` | unknown |  | FGT-EDGE # config system interface ⏎ Synthetic ⏎ error: Command parse error before 'config' (Unknown action 0) |
| `exit` | unknown |  | FGT-EDGE # exit ⏎ Synthetic ⏎ error: Command parse error before 'exit' (Unknown action 0) |
| `clear` | ok | util.clear |  |
| `history` | unknown |  | FGT-EDGE # history ⏎ Synthetic ⏎ error: Command parse error before 'history' (Unknown action 0) |
| `foobar` | unknown |  | FGT-EDGE # foobar ⏎ Synthetic ⏎ error: Command parse error before 'foobar' (Unknown action 0) |
| `get` | incomplete |  | FGT-EDGE # get ⏎ Synthetic ⏎ error: Incomplete command after 'get'. Expected: system \| router \| vpn |
| `show` | incomplete |  | FGT-EDGE # show ⏎ Synthetic ⏎ error: Incomplete command after 'show'. Expected: firewall \| router \| system \| user \| webfilter \| vpn |
| `diagnose` | incomplete |  | FGT-EDGE # diagnose ⏎ Synthetic ⏎ error: Incomplete command after 'diagnose'. Expected: debug \| sniffer \| sys \| vpn \| ip \| firewall \| netlink \| test \| hardware |
| `execute` | incomplete |  | FGT-EDGE # execute ⏎ Synthetic ⏎ error: Incomplete command after 'execute'. Expected: log \| ping \| traceroute |
| `get system status \| grep Version` | ok | get.system.status | FGT-EDGE # get system status \| grep Version ⏎ Adapted ⏎ Version: FortiGate-VM64-KVM v7.4.4,build2662,240514 (GA.F) |
| `get system status \| grep nomatchxyz` | ok | get.system.status | FGT-EDGE # get system status \| grep nomatchxyz ⏎ Adapted ⏎ (no lines matched grep filter) |
| `show firewall policy 999` | ok | show.firewall.policy | FGT-EDGE # show firewall policy 999 ⏎ Synthetic ⏎ (no firewall policy 999 simulated in this ticket) |
| `get router info routing-table details notanip` | invalid-arg |  | FGT-EDGE # get router info routing-table details notanip ⏎ Synthetic ⏎ error: Invalid IPv4 address 'notanip'. Expected format like 10.10.1.50. |
| `diagnose sys session list 9.9.9.9` | unknown |  | FGT-EDGE # diagnose sys session list 9.9.9.9 ⏎ Synthetic ⏎ error: Command parse error before '9.9.9.9' (Unknown action 0) |
| `execute ping` | incomplete |  | FGT-EDGE # execute ping ⏎ Synthetic ⏎ error: Incomplete command after 'execute ping'. Expected: <target> (IP address or FQDN) |
| `execute ping 999.1.1.1` | ok | exec.ping | FGT-EDGE # execute ping 999.1.1.1 ⏎ Synthetic ⏎ (ping to 999.1.1.1 is not simulated in this ticket) |
| `diagnose debug flow trace start 0` | ok | debug.flow.trace.start | FGT-EDGE # diagnose debug flow trace start 0 ⏎ Synthetic ⏎ Flow trace armed for next 10 matching packet(s). |
| `diagnose sniffer packet nosuchif "icmp" 4 3` | ok | sniffer.packet | FGT-EDGE # diagnose sniffer packet nosuchif "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[nosuchif] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
