# TKT-003 ipsec-phase2: IPsec Phase 1 is up, but branch subnet traffic fails over tunnel

Explored with Playwright (Guided mode) on 2026-12-09. Category: IPsec, difficulty 2, prompt `FGT-HQ #`.

## Summary

- Auto-detected bugs: 1
- Auto-detected gaps: 0
- Ticket outputs reachable and correct: 6/7
- Battery commands unsupported (parse error): 26/73

## Findings

- [bug] ticket output "vpn.ike.status" unreachable: `get vpn ike gateway` -> FGT-HQ # get vpn ike gateway Synthetic error: Command parse error before 'ike' (Unknown ac …[clipped]

## Ticket outputs

| action key | command | parsed as | printed expected line |
|---|---|---|---|
| vpn.ike.gateway.list | `diagnose vpn ike gateway list` | vpn.ike.gateway.list | yes |
| vpn.tunnel.list | `diagnose vpn tunnel list` | vpn.tunnel.list | yes |
| vpn.ike.status | `get vpn ike gateway` | unknown | NO |
| router.table.all | `get router info routing-table all` | router.table.all | yes |
| show.firewall.policy.6 | `show firewall policy 6` | show.firewall.policy | yes |
| show.firewall.policy | `show firewall policy` | show.firewall.policy | yes |
| show.vpn.phase2 | `show vpn ipsec phase2-interface` | show.vpn.phase2 | yes |

## Debug flow and traffic

### hq-to-branch-vpn: HQ-PC1 (10.10.1.50) -> Branch-SRV (10.20.5.10) TCP/443 via to_Branch

**saddr + daddr filters**: flow lines expected 6, missing 0.

```
diagnose debug reset
  FGT-HQ # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter saddr 10.10.1.50
  FGT-HQ # diagnose debug flow filter saddr 10.10.1.50
  Synthetic
  Flow filter set: saddr = 10.10.1.50
diagnose debug flow filter daddr 10.20.5.10
  FGT-HQ # diagnose debug flow filter daddr 10.20.5.10
  Synthetic
  Flow filter set: daddr = 10.20.5.10
diagnose debug flow show function-name enable
  FGT-HQ # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-HQ # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-HQ # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: HQ-PC1 (10.10.1.50) -> Branch-SRV (10.20.5.10) TCP/443 via to_Branch 16:42:54
Adapted
2026-12-01 09:14:22 id=20085 trace_id=41 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 10.10.1.50:54112->10.20.5.10:443) tun_id=0.0.0.0 from port1. flag [S]"
2026-12-01 09:14:22 id=20085 trace_id=41 func=init_ip_session_common line=6075 msg="allocate a new session-00009f14"
2026-12-01 09:14:22 id=20085 trace_id=41 func=vf_ip_route_input_common line=2611 msg="find a route: flag=00000000 gw-10.20.5.10 via to_Branch"
2026-12-01 09:14:22 id=20085 trace_id=41 func=fw_forward_handler line=812 msg="Allowed by Policy-6:"
2026-12-01 09:14:22 id=20085 trace_id=41 func=ipsecdev_hard_start_xmit line=669 msg="enter IPsec tunnel-to_Branch"
2026-12-01 09:14:22 id=20085 trace_id=41 func=ipsec_common_output4 line=856 msg="No matching IPsec selector, drop"
```

**addr filter**: flow lines expected 6, missing 0.

```
diagnose debug reset
  FGT-HQ # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter addr 10.20.5.10
  FGT-HQ # diagnose debug flow filter addr 10.20.5.10
  Synthetic
  Flow filter set: addr = 10.20.5.10
diagnose debug flow show function-name enable
  FGT-HQ # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-HQ # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-HQ # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: HQ-PC1 (10.10.1.50) -> Branch-SRV (10.20.5.10) TCP/443 via to_Branch 16:42:55
Adapted
2026-12-01 09:14:22 id=20085 trace_id=41 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 10.10.1.50:54112->10.20.5.10:443) tun_id=0.0.0.0 from port1. flag [S]"
2026-12-01 09:14:22 id=20085 trace_id=41 func=init_ip_session_common line=6075 msg="allocate a new session-00009f14"
2026-12-01 09:14:22 id=20085 trace_id=41 func=vf_ip_route_input_common line=2611 msg="find a route: flag=00000000 gw-10.20.5.10 via to_Branch"
2026-12-01 09:14:22 id=20085 trace_id=41 func=fw_forward_handler line=812 msg="Allowed by Policy-6:"
2026-12-01 09:14:22 id=20085 trace_id=41 func=ipsecdev_hard_start_xmit line=669 msg="enter IPsec tunnel-to_Branch"
2026-12-01 09:14:22 id=20085 trace_id=41 func=ipsec_common_output4 line=856 msg="No matching IPsec selector, drop"
```

With a non-matching filter the terminal showed: Traffic generated: HQ-PC1 (10.10.1.50) -> Branch-SRV (10.20.5.10) TCP/443 via to_Branch 16:42:56 \| Synthetic \| Traffic sent (10.10.1.50 -> 10.20.5.10), but no flow trace printed because your active flow filter does not match this flow. Run 'diagnose debug flow filter' to check it.

## Sniffer

`diagnose sniffer packet port1 "host 10.10.1.50" 4 5`

```
FGT-HQ # diagnose sniffer packet port1 "host 10.10.1.50" 4 5
Synthetic
interfaces=[port1]
filters=[host 10.10.1.50]
Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop.
--- after Generate traffic ---
FGT-HQ # Sniffer capture: HQ-PC1 (10.10.1.50) -> Branch-SRV (10.20.5.10) TCP/443 via to_Branch
Adapted
0.112004 port1 in 10.10.1.50.54112 -> 10.20.5.10.443: syn 99123401
0.114910 wan1 out 198.51.100.1.500 -> 203.0.113.2.500: udp 188
0.141220 wan1 in 203.0.113.2.500 -> 198.51.100.1.500: udp 80
```

## Unknown-target isolation

```
get router info routing-table details 198.51.100.77
FGT-HQ # get router info routing-table details 198.51.100.77
Synthetic
(no routing-table details simulated for 198.51.100.77 in this ticket)

show firewall policy 4242
FGT-HQ # show firewall policy 4242
Synthetic
(no firewall policy 4242 simulated in this ticket)
```

## Diagnosis and debrief

- Category radios: 14
- Confirm enabled with nothing selected: false
- Wrong category dialog: Confirm diagnosis

Marked lines:

2026-12-01 09:14:22 id=20085 trace_id=41 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=6, 10.10.1.50:54112->10.20.5.10:443) tun_id=0.0.0.0 from port1. flag [S]"

Root cause: Routing (no route / wrong next hop)

Explanation: QA wrong-category …[clipped]
- Right category dialog: Confirm diagnosis

Marked lines:

2026-12-01 09:14:22 id=20085 trace_id=41 func=ipsec_common_output4 line=856 msg="No matching IPsec selector, drop"

Root cause: IPsec Phase 2 (selectors / proposal)

Explanation: QA probe: Phase 1 is up, but Phase 2 quick-mode selector dst-subnet is

This will be at …[clipped]

```
Solved | Guided | Time 00:10 | 0 hints | 1 confirm | Root cause | Fortinet KB | IPsec Phase 2 (selectors / proposal) | Phase 1 is up, but Phase 2 quick-mode selector dst-subnet is misconfigured as 10.20.2.0/24 instead of 10.20.5.0/24—causing Phase 2 negotiation to fail (sa=0, no proposal chosen) and debug flow to drop packets with "No matching IPsec selector, drop". | Fix: Update the local Phase 2 dst-subnet on to_Branch_p2 to 10.20.5.0/24 to match the Branch peer (or align both peers on 0.0.0.0/0 route-based selectors), verify proposals/PFS match, and confirm sa=1 in diagnose vpn tunnel list. | Rubric |  Met | Correct root-cause category & line Matched root cause. |  Met | Diagnosed without reveal Solved independently. |  Met | Set filter before enabling debug Filtered traffic before enabling console debug. |  Met | Cleanup & production safety Debug cleanly stopped and no unsafe command …[clipped]
```

## Command battery

Status is the parser result. `ok` commands still need a human read of the output.

| command | parser | action | output (first 300 chars) |
|---|---|---|---|
| `?` | unknown |  | FGT-HQ # ? ⏎ Synthetic ⏎   diagnose             Diagnostic and troubleshooting commands ⏎   get                  Display runtime system and routing state ⏎   show                 Display configuration blocks ⏎   execute              Run operational tools (ping, traceroute) ⏎   clear                Clear termina …[clipped] |
| `get system status` | ok | get.system.status | FGT-HQ # get system status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get sys stat` | ok | get.system.status | FGT-HQ # get sys stat ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system performance status` | ok | get.system.perf | FGT-HQ # get system performance status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system interface` | ok | get.system.interface | FGT-HQ # get system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system ha status` | ok | get.system.ha | FGT-HQ # get system ha status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall policy` | ok | show.firewall.policy | FGT-HQ # show firewall policy ⏎ Adapted ⏎ config firewall policy ⏎     edit 6 ⏎         set name "HQ-to-Branch-VPN" ⏎         set srcintf "port1" ⏎         set dstintf "to_Branch" ⏎         set action accept ⏎         set srcaddr "HQ_10.10.1.0_24" ⏎         set dstaddr "Branch_10.20.5.0_24" ⏎         set service "ALL" ⏎  …[clipped] |
| `show firewall policy \| grep name` | ok | show.firewall.policy | FGT-HQ # show firewall policy \| grep name ⏎ Adapted ⏎         set name "HQ-to-Branch-VPN" |
| `show firewall vip` | ok | show.firewall.vip | FGT-HQ # show firewall vip ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system interface` | ok | show.system.interface | FGT-HQ # show system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show router static` | ok | show.router.static | FGT-HQ # show router static ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system global` | ok | show.system.global | FGT-HQ # show system global ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table all` | ok | router.table.all | FGT-HQ # get router info routing-table all ⏎ Adapted ⏎ Routing table for VRF=0 ⏎ S*      0.0.0.0/0 [10/0] via 198.51.100.254, wan1 ⏎ C       10.10.1.0/24 is directly connected, port1 ⏎ S       10.20.5.0/24 [10/0] is directly connected, to_Branch ⏎ C       198.51.100.0/24 is directly connected, wan1 |
| `get router info routing-table database` | ok | router.table.database | FGT-HQ # get router info routing-table database ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table details 8.8.8.8` | ok | router.table.details | FGT-HQ # get router info routing-table details 8.8.8.8 ⏎ Synthetic ⏎ (no routing-table details simulated for 8.8.8.8 in this ticket) |
| `diagnose ip arp list` | ok | ip.arp.list | FGT-HQ # diagnose ip arp list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip proute match 8.8.8.8` | unknown |  | FGT-HQ # diagnose ip proute match 8.8.8.8 ⏎ Synthetic ⏎ error: Command parse error before 'proute' (Unknown action 0) |
| `diagnose ip address list` | ok | ip.address.list | FGT-HQ # diagnose ip address list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip rtcache list` | unknown |  | FGT-HQ # diagnose ip rtcache list ⏎ Synthetic ⏎ error: Command parse error before 'rtcache' (Unknown action 0) |
| `diagnose sys session list` | ok | sys.session.list | FGT-HQ # diagnose sys session list ⏎ Adapted ⏎ total session 0 |
| `diagnose sys session stat` | ok | sys.session.stat | FGT-HQ # diagnose sys session stat ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys session filter src 1.1.1.1` | ok | sys.session.filter.src | FGT-HQ # diagnose sys session filter src 1.1.1.1 ⏎ Synthetic ⏎ Session filter set: src = 1.1.1.1 |
| `diagnose sys session clear` | ok | sys.session.clear | FGT-HQ # diagnose sys session clear ⏎ Synthetic ⏎ Filtered sessions cleared. |
| `diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1` | unknown |  | FGT-HQ # diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1 ⏎ Synthetic ⏎ error: Command parse error before 'lookup' (Unknown action 0) |
| `diagnose firewall proute list` | ok | firewall.proute.list | FGT-HQ # diagnose firewall proute list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose firewall ippool list` | ok | firewall.ippool.list | FGT-HQ # diagnose firewall ippool list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose hardware sysinfo memory` | unknown |  | FGT-HQ # diagnose hardware sysinfo memory ⏎ Synthetic ⏎ error: Command parse error before 'memory' (Unknown action 0) |
| `diagnose hardware sysinfo conserve` | ok | hardware.conserve | FGT-HQ # diagnose hardware sysinfo conserve ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys top` | ok | sys.top | FGT-HQ # diagnose sys top ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys ha status` | unknown |  | FGT-HQ # diagnose sys ha status ⏎ Synthetic ⏎ error: Command parse error before 'status' (Unknown action 0) |
| `diagnose sys ha checksum show` | unknown |  | FGT-HQ # diagnose sys ha checksum show ⏎ Synthetic ⏎ error: Command parse error before 'show' (Unknown action 0) |
| `diagnose netlink interface list` | ok | netlink.interface.list | FGT-HQ # diagnose netlink interface list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose netlink device list` | unknown |  | FGT-HQ # diagnose netlink device list ⏎ Synthetic ⏎ error: Command parse error before 'device' (Unknown action 0) |
| `get hardware nic port1` | unknown |  | FGT-HQ # get hardware nic port1 ⏎ Synthetic ⏎ error: Command parse error before 'hardware' (Unknown action 0) |
| `get system arp` | ok | ip.arp.list | FGT-HQ # get system arp ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info ospf status` | unknown |  | FGT-HQ # get router info ospf status ⏎ Synthetic ⏎ error: Command parse error before 'ospf' (Unknown action 0) |
| `get router info bgp summary` | unknown |  | FGT-HQ # get router info bgp summary ⏎ Synthetic ⏎ error: Command parse error before 'bgp' (Unknown action 0) |
| `diagnose vpn ike gateway list` | ok | vpn.ike.gateway.list | FGT-HQ # diagnose vpn ike gateway list ⏎ Adapted ⏎ vd: root/0 ⏎ name: to_Branch ⏎ version: 1 ⏎ interface: wan1 3 ⏎ addr: 198.51.100.1:500 -> 203.0.113.2:500 ⏎ IKE SA: created 1/1  established 1/1  time 10/10/10 ms ⏎ IPsec SA: created 0/4  established 0/0  time 0/0/0 ms ⏎     direction: initiator ⏎     status: establish …[clipped] |
| `diagnose vpn tunnel list` | ok | vpn.tunnel.list | FGT-HQ # diagnose vpn tunnel list ⏎ Adapted ⏎ name=to_Branch ver=1 serial=3 198.51.100.1:0->203.0.113.2:0 tun_id=203.0.113.2 ⏎ stat: rxp=0 txp=0 rxb=0 txb=0 ⏎ dpd: mode=on-demand on=1 idle=20000ms retry=3 count=0 seqno=12 ⏎ proxyid=to_Branch_p2 proto=0 sa=0 ref=1 serial=1 ⏎     src: 0:10.10.1.0-10.10.1.255:0 ⏎    …[clipped] |
| `get vpn ipsec tunnel summary` | ok | vpn.ipsec.summary | FGT-HQ # get vpn ipsec tunnel summary ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose test application ike 1` | unknown |  | FGT-HQ # diagnose test application ike 1 ⏎ Synthetic ⏎ error: Command parse error before 'application' (Unknown action 0) |
| `execute ping 8.8.8.8` | ok | exec.ping | FGT-HQ # execute ping 8.8.8.8 ⏎ Synthetic ⏎ (ping to 8.8.8.8 is not simulated in this ticket) |
| `execute traceroute 8.8.8.8` | ok | exec.traceroute | FGT-HQ # execute traceroute 8.8.8.8 ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute log display` | ok | exec.log.display | FGT-HQ # execute log display ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute tac report` | unknown |  | FGT-HQ # execute tac report ⏎ Synthetic ⏎ error: Command parse error before 'tac' (Unknown action 0) |
| `execute ha manage 0` | unknown |  | FGT-HQ # execute ha manage 0 ⏎ Synthetic ⏎ error: Command parse error before 'ha' (Unknown action 0) |
| `diagnose sniffer packet any "icmp" 4 3` | ok | sniffer.packet | FGT-HQ # diagnose sniffer packet any "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[any] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
| `diagnose debug application ike -1` | ok | debug.app.ike | FGT-HQ # diagnose debug application ike -1 ⏎ Synthetic ⏎ IKE daemon debug armed (level -1). Run 'diagnose debug enable' and generate VPN traffic. |
| `diagnose debug console timestamp enable` | ok | debug.console.timestamp.enable | FGT-HQ # diagnose debug console timestamp enable ⏎ Synthetic ⏎ Console timestamps enabled. |
| `diagnose debug flow show iprope enable` | ok | debug.flow.show.iprope.enable | FGT-HQ # diagnose debug flow show iprope enable ⏎ Synthetic ⏎ Show iprope enabled. |
| `diagnose debug flow filter clear` | ok | debug.flow.filter.clear | FGT-HQ # diagnose debug flow filter clear ⏎ Synthetic ⏎ Flow filter cleared. |
| `diagnose debug flow filter proto 6` | ok | debug.flow.filter.proto | FGT-HQ # diagnose debug flow filter proto 6 ⏎ Synthetic ⏎ Flow filter set: proto = 6 |
| `diagnose debug flow filter dport 443` | ok | debug.flow.filter.dport | FGT-HQ # diagnose debug flow filter dport 443 ⏎ Synthetic ⏎ Flow filter set: dport = 443 |
| `diagnose debug info` | unknown |  | FGT-HQ # diagnose debug info ⏎ Synthetic ⏎ error: Command parse error before 'info' (Unknown action 0) |
| `diagnose debug reset` | ok | debug.reset | FGT-HQ # diagnose debug reset ⏎ Synthetic ⏎ All active debug flags stopped and reset. |
| `config system interface` | unknown |  | FGT-HQ # config system interface ⏎ Synthetic ⏎ error: Command parse error before 'config' (Unknown action 0) |
| `exit` | unknown |  | FGT-HQ # exit ⏎ Synthetic ⏎ error: Command parse error before 'exit' (Unknown action 0) |
| `clear` | ok | util.clear |  |
| `history` | unknown |  | FGT-HQ # history ⏎ Synthetic ⏎ error: Command parse error before 'history' (Unknown action 0) |
| `foobar` | unknown |  | FGT-HQ # foobar ⏎ Synthetic ⏎ error: Command parse error before 'foobar' (Unknown action 0) |
| `get` | incomplete |  | FGT-HQ # get ⏎ Synthetic ⏎ error: Incomplete command after 'get'. Expected: system \| router \| vpn |
| `show` | incomplete |  | FGT-HQ # show ⏎ Synthetic ⏎ error: Incomplete command after 'show'. Expected: firewall \| router \| system \| user \| webfilter \| vpn |
| `diagnose` | incomplete |  | FGT-HQ # diagnose ⏎ Synthetic ⏎ error: Incomplete command after 'diagnose'. Expected: debug \| sniffer \| sys \| vpn \| ip \| firewall \| netlink \| test \| hardware |
| `execute` | incomplete |  | FGT-HQ # execute ⏎ Synthetic ⏎ error: Incomplete command after 'execute'. Expected: log \| ping \| traceroute |
| `get system status \| grep Version` | ok | get.system.status | FGT-HQ # get system status \| grep Version ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system status \| grep nomatchxyz` | ok | get.system.status | FGT-HQ # get system status \| grep nomatchxyz ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall policy 999` | ok | show.firewall.policy | FGT-HQ # show firewall policy 999 ⏎ Synthetic ⏎ (no firewall policy 999 simulated in this ticket) |
| `get router info routing-table details notanip` | invalid-arg |  | FGT-HQ # get router info routing-table details notanip ⏎ Synthetic ⏎ error: Invalid IPv4 address 'notanip'. Expected format like 10.10.1.50. |
| `diagnose sys session list 9.9.9.9` | unknown |  | FGT-HQ # diagnose sys session list 9.9.9.9 ⏎ Synthetic ⏎ error: Command parse error before '9.9.9.9' (Unknown action 0) |
| `execute ping` | incomplete |  | FGT-HQ # execute ping ⏎ Synthetic ⏎ error: Incomplete command after 'execute ping'. Expected: <target> (IP address or FQDN) |
| `execute ping 999.1.1.1` | ok | exec.ping | FGT-HQ # execute ping 999.1.1.1 ⏎ Synthetic ⏎ (ping to 999.1.1.1 is not simulated in this ticket) |
| `diagnose debug flow trace start 0` | ok | debug.flow.trace.start | FGT-HQ # diagnose debug flow trace start 0 ⏎ Synthetic ⏎ Flow trace armed for next 10 matching packet(s). |
| `diagnose sniffer packet nosuchif "icmp" 4 3` | ok | sniffer.packet | FGT-HQ # diagnose sniffer packet nosuchif "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[nosuchif] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
