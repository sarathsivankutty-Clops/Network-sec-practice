# TKT-002 rpf: Branch subnet traffic arrives on port2 but is silently dropped

Explored with Playwright (Guided mode) on 2026-12-09. Category: Routing, difficulty 2, prompt `FGT-CORE #`.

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
| router.table.all | `get router info routing-table all` | router.table.all | yes |
| router.table.database | `get router info routing-table database` | router.table.database | yes |
| router.table.details.172.16.1.10 | `get router info routing-table details 172.16.1.10` | router.table.details | yes |
| router.table.details.192.168.11.20 | `get router info routing-table details 192.168.11.20` | router.table.details | yes |
| show.router.static | `show router static` | show.router.static | yes |
| show.firewall.policy.5 | `show firewall policy 5` | show.firewall.policy | yes |
| show.firewall.policy | `show firewall policy` | show.firewall.policy | yes |

## Debug flow and traffic

### branch-to-hq-icmp: Branch PC (172.16.1.10) -> HQ-SRV (192.168.11.20) ICMP

**saddr + daddr filters**: flow lines expected 3, missing 0.

```
diagnose debug reset
  FGT-CORE # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter saddr 172.16.1.10
  FGT-CORE # diagnose debug flow filter saddr 172.16.1.10
  Synthetic
  Flow filter set: saddr = 172.16.1.10
diagnose debug flow filter daddr 192.168.11.20
  FGT-CORE # diagnose debug flow filter daddr 192.168.11.20
  Synthetic
  Flow filter set: daddr = 192.168.11.20
diagnose debug flow show function-name enable
  FGT-CORE # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-CORE # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-CORE # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: Branch PC (172.16.1.10) -> HQ-SRV (192.168.11.20) ICMP 16:42:42
Adapted
2026-12-01 09:14:22 id=20085 trace_id=5 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=1, 172.16.1.10:1->192.168.11.20:2048) tun_id=0.0.0.0 from port2. type=8, code=0, id=1, seq=1."
2026-12-01 09:14:22 id=20085 trace_id=5 func=init_ip_session_common line=6075 msg="allocate a new session-000018c2"
2026-12-01 09:14:22 id=20085 trace_id=5 func=ip_route_input_slow line=1744 msg="reverse path check fail, drop"
```

**addr filter**: flow lines expected 3, missing 0.

```
diagnose debug reset
  FGT-CORE # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter addr 192.168.11.20
  FGT-CORE # diagnose debug flow filter addr 192.168.11.20
  Synthetic
  Flow filter set: addr = 192.168.11.20
diagnose debug flow show function-name enable
  FGT-CORE # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-CORE # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-CORE # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: Branch PC (172.16.1.10) -> HQ-SRV (192.168.11.20) ICMP 16:42:43
Adapted
2026-12-01 09:14:22 id=20085 trace_id=5 func=print_pkt_detail line=5894 msg="vd-root:0 received a packet(proto=1, 172.16.1.10:1->192.168.11.20:2048) tun_id=0.0.0.0 from port2. type=8, code=0, id=1, seq=1."
2026-12-01 09:14:22 id=20085 trace_id=5 func=init_ip_session_common line=6075 msg="allocate a new session-000018c2"
2026-12-01 09:14:22 id=20085 trace_id=5 func=ip_route_input_slow line=1744 msg="reverse path check fail, drop"
```

With a non-matching filter the terminal showed: Traffic generated: Branch PC (172.16.1.10) -> HQ-SRV (192.168.11.20) ICMP 16:42:44 \| Synthetic \| Traffic sent (172.16.1.10 -> 192.168.11.20), but no flow trace printed because your active flow filter does not match this flow. Run 'diagnose debug flow filter' to check it.

## Sniffer

`diagnose sniffer packet port2 "host 172.16.1.10" 4 5`

```
FGT-CORE # diagnose sniffer packet port2 "host 172.16.1.10" 4 5
Synthetic
interfaces=[port2]
filters=[host 172.16.1.10]
Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to s …[clipped]
--- after Generate traffic ---
FGT-CORE # Sniffer capture: Branch PC (172.16.1.10) -> HQ-SRV (192.168.11.20) ICMP
Adapted
3.415367 port2 in 172.16.1.10 -> 192.168.11.20: icmp: echo request
4.416108 port2 in 172.16.1.10 -> 192.168.11.20: icmp: echo request
```

## Unknown-target isolation

```
get router info routing-table details 198.51.100.77
FGT-CORE # get router info routing-table details 198.51.100.77
Synthetic
(no routing-table details simulated for 198.51.100.77 in this ticket)

show firewall policy 4242
FGT-CORE # show firewall policy 4242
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

2026-12-01 09:14:22 id=20085 trace_id=5 func=ip_route_input_slow line=1744 msg="reverse path check fail, drop"

Root cause: RPF / Asymmetric routing

Explanation: QA probe: Reverse Path Forwarding (RPF / anti-spoofing) dropped the pa

This will be attempt 1 of 3.

K …[clipped]

```
Solved | Guided | Time 00:10 | 0 hints | 1 confirm | Root cause | Fortinet KB | RPF / Asymmetric routing | Reverse Path Forwarding (RPF / anti-spoofing) dropped the packet on port2 because FortiGate only has a route back to source 172.16.1.0/24 via port1 (stale static route). | Fix: Update the static route for 172.16.1.0/24 to point via 10.0.2.1 on port2 (or install an equal/valid route on port2 for loose RPF). Never leave "set asymroute enable" on permanently in production because it bypasses stateful firewall inspection. | Rubric |  Met | Correct root-cause category & line Matched root cause. |  Met | Diagnosed without reveal Solved independently. |  Met | Set filter before enabling debug Filtered traffic before enabling console debug. |  Met | Cleanup & production safety Debug cleanly stopped and no unsafe commands run. |  Met | Used <= 1 hint 0 of 3 hints used. | Your commands | get  …[clipped]
```

## Command battery

Status is the parser result. `ok` commands still need a human read of the output.

| command | parser | action | output (first 300 chars) |
|---|---|---|---|
| `?` | unknown |  | FGT-CORE # ? ⏎ Synthetic ⏎   diagnose             Diagnostic and troubleshooting commands ⏎   get                  Display runtime system and routing state ⏎   show                 Display configuration blocks ⏎   execute              Run operational tools (ping, traceroute) ⏎   clear                Clear termi …[clipped] |
| `get system status` | ok | get.system.status | FGT-CORE # get system status ⏎ Adapted ⏎ Version: FortiGate-VM64-KVM v7.4.4,build2662,240514 (GA.F) ⏎ Serial-Number: FGVM01LAB0000002 ⏎ Operation Mode: NAT ⏎ Current HA mode: standalone |
| `get sys stat` | ok | get.system.status | FGT-CORE # get sys stat ⏎ Adapted ⏎ Version: FortiGate-VM64-KVM v7.4.4,build2662,240514 (GA.F) ⏎ Serial-Number: FGVM01LAB0000002 ⏎ Operation Mode: NAT ⏎ Current HA mode: standalone |
| `get system performance status` | ok | get.system.perf | FGT-CORE # get system performance status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system interface` | ok | get.system.interface | FGT-CORE # get system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system ha status` | ok | get.system.ha | FGT-CORE # get system ha status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall policy` | ok | show.firewall.policy | FGT-CORE # show firewall policy ⏎ Adapted ⏎ config firewall policy ⏎     edit 5 ⏎         set name "Branch-to-HQ" ⏎         set srcintf "port2" ⏎         set dstintf "port3" ⏎         set action accept ⏎         set srcaddr "Branch_172.16.1.0_24" ⏎         set dstaddr "HQ_192.168.11.0_24" ⏎         set service "ALL" ⏎    …[clipped] |
| `show firewall policy \| grep name` | ok | show.firewall.policy | FGT-CORE # show firewall policy \| grep name ⏎ Adapted ⏎         set name "Branch-to-HQ" |
| `show firewall vip` | ok | show.firewall.vip | FGT-CORE # show firewall vip ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system interface` | ok | show.system.interface | FGT-CORE # show system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show router static` | ok | show.router.static | FGT-CORE # show router static ⏎ Synthetic ⏎ config router static ⏎     edit 1 ⏎         set dst 172.16.1.0 255.255.255.0 ⏎         set gateway 10.0.0.1 ⏎         set device "port1" ⏎     next ⏎ end |
| `show system global` | ok | show.system.global | FGT-CORE # show system global ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table all` | ok | router.table.all | FGT-CORE # get router info routing-table all ⏎ Adapted ⏎ Routing table for VRF=0 ⏎ C       10.0.0.0/30 is directly connected, port1 ⏎ C       10.0.2.0/30 is directly connected, port2 ⏎ S       172.16.1.0/24 [10/0] via 10.0.0.1, port1 ⏎ C       192.168.11.0/24 is directly connected, port3 |
| `get router info routing-table database` | ok | router.table.database | FGT-CORE # get router info routing-table database ⏎ Adapted ⏎ C    *> 10.0.0.0/30 is directly connected, port1 ⏎ C    *> 10.0.2.0/30 is directly connected, port2 ⏎ S    *> 172.16.1.0/24 [10/0] via 10.0.0.1, port1 ⏎ C    *> 192.168.11.0/24 is directly connected, port3 |
| `get router info routing-table details 8.8.8.8` | ok | router.table.details | FGT-CORE # get router info routing-table details 8.8.8.8 ⏎ Synthetic ⏎ (no routing-table details simulated for 8.8.8.8 in this ticket) |
| `diagnose ip arp list` | ok | ip.arp.list | FGT-CORE # diagnose ip arp list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip proute match 8.8.8.8` | unknown |  | FGT-CORE # diagnose ip proute match 8.8.8.8 ⏎ Synthetic ⏎ error: Command parse error before 'proute' (Unknown action 0) |
| `diagnose ip address list` | ok | ip.address.list | FGT-CORE # diagnose ip address list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip rtcache list` | unknown |  | FGT-CORE # diagnose ip rtcache list ⏎ Synthetic ⏎ error: Command parse error before 'rtcache' (Unknown action 0) |
| `diagnose sys session list` | ok | sys.session.list | FGT-CORE # diagnose sys session list ⏎ Adapted ⏎ total session 0 |
| `diagnose sys session stat` | ok | sys.session.stat | FGT-CORE # diagnose sys session stat ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys session filter src 1.1.1.1` | ok | sys.session.filter.src | FGT-CORE # diagnose sys session filter src 1.1.1.1 ⏎ Synthetic ⏎ Session filter set: src = 1.1.1.1 |
| `diagnose sys session clear` | ok | sys.session.clear | FGT-CORE # diagnose sys session clear ⏎ Synthetic ⏎ Filtered sessions cleared. |
| `diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1` | unknown |  | FGT-CORE # diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1 ⏎ Synthetic ⏎ error: Command parse error before 'lookup' (Unknown action 0) |
| `diagnose firewall proute list` | ok | firewall.proute.list | FGT-CORE # diagnose firewall proute list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose firewall ippool list` | ok | firewall.ippool.list | FGT-CORE # diagnose firewall ippool list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose hardware sysinfo memory` | unknown |  | FGT-CORE # diagnose hardware sysinfo memory ⏎ Synthetic ⏎ error: Command parse error before 'memory' (Unknown action 0) |
| `diagnose hardware sysinfo conserve` | ok | hardware.conserve | FGT-CORE # diagnose hardware sysinfo conserve ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys top` | ok | sys.top | FGT-CORE # diagnose sys top ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys ha status` | unknown |  | FGT-CORE # diagnose sys ha status ⏎ Synthetic ⏎ error: Command parse error before 'status' (Unknown action 0) |
| `diagnose sys ha checksum show` | unknown |  | FGT-CORE # diagnose sys ha checksum show ⏎ Synthetic ⏎ error: Command parse error before 'show' (Unknown action 0) |
| `diagnose netlink interface list` | ok | netlink.interface.list | FGT-CORE # diagnose netlink interface list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose netlink device list` | unknown |  | FGT-CORE # diagnose netlink device list ⏎ Synthetic ⏎ error: Command parse error before 'device' (Unknown action 0) |
| `get hardware nic port1` | unknown |  | FGT-CORE # get hardware nic port1 ⏎ Synthetic ⏎ error: Command parse error before 'hardware' (Unknown action 0) |
| `get system arp` | ok | ip.arp.list | FGT-CORE # get system arp ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info ospf status` | unknown |  | FGT-CORE # get router info ospf status ⏎ Synthetic ⏎ error: Command parse error before 'ospf' (Unknown action 0) |
| `get router info bgp summary` | unknown |  | FGT-CORE # get router info bgp summary ⏎ Synthetic ⏎ error: Command parse error before 'bgp' (Unknown action 0) |
| `diagnose vpn ike gateway list` | ok | vpn.ike.gateway.list | FGT-CORE # diagnose vpn ike gateway list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose vpn tunnel list` | ok | vpn.tunnel.list | FGT-CORE # diagnose vpn tunnel list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get vpn ipsec tunnel summary` | ok | vpn.ipsec.summary | FGT-CORE # get vpn ipsec tunnel summary ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose test application ike 1` | unknown |  | FGT-CORE # diagnose test application ike 1 ⏎ Synthetic ⏎ error: Command parse error before 'application' (Unknown action 0) |
| `execute ping 8.8.8.8` | ok | exec.ping | FGT-CORE # execute ping 8.8.8.8 ⏎ Synthetic ⏎ (ping to 8.8.8.8 is not simulated in this ticket) |
| `execute traceroute 8.8.8.8` | ok | exec.traceroute | FGT-CORE # execute traceroute 8.8.8.8 ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute log display` | ok | exec.log.display | FGT-CORE # execute log display ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute tac report` | unknown |  | FGT-CORE # execute tac report ⏎ Synthetic ⏎ error: Command parse error before 'tac' (Unknown action 0) |
| `execute ha manage 0` | unknown |  | FGT-CORE # execute ha manage 0 ⏎ Synthetic ⏎ error: Command parse error before 'ha' (Unknown action 0) |
| `diagnose sniffer packet any "icmp" 4 3` | ok | sniffer.packet | FGT-CORE # diagnose sniffer packet any "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[any] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
| `diagnose debug application ike -1` | ok | debug.app.ike | FGT-CORE # diagnose debug application ike -1 ⏎ Synthetic ⏎ IKE daemon debug armed (level -1). Run 'diagnose debug enable' and generate VPN traffic. |
| `diagnose debug console timestamp enable` | ok | debug.console.timestamp.enable | FGT-CORE # diagnose debug console timestamp enable ⏎ Synthetic ⏎ Console timestamps enabled. |
| `diagnose debug flow show iprope enable` | ok | debug.flow.show.iprope.enable | FGT-CORE # diagnose debug flow show iprope enable ⏎ Synthetic ⏎ Show iprope enabled. |
| `diagnose debug flow filter clear` | ok | debug.flow.filter.clear | FGT-CORE # diagnose debug flow filter clear ⏎ Synthetic ⏎ Flow filter cleared. |
| `diagnose debug flow filter proto 6` | ok | debug.flow.filter.proto | FGT-CORE # diagnose debug flow filter proto 6 ⏎ Synthetic ⏎ Flow filter set: proto = 6 |
| `diagnose debug flow filter dport 443` | ok | debug.flow.filter.dport | FGT-CORE # diagnose debug flow filter dport 443 ⏎ Synthetic ⏎ Flow filter set: dport = 443 |
| `diagnose debug info` | unknown |  | FGT-CORE # diagnose debug info ⏎ Synthetic ⏎ error: Command parse error before 'info' (Unknown action 0) |
| `diagnose debug reset` | ok | debug.reset | FGT-CORE # diagnose debug reset ⏎ Synthetic ⏎ All active debug flags stopped and reset. |
| `config system interface` | unknown |  | FGT-CORE # config system interface ⏎ Synthetic ⏎ error: Command parse error before 'config' (Unknown action 0) |
| `exit` | unknown |  | FGT-CORE # exit ⏎ Synthetic ⏎ error: Command parse error before 'exit' (Unknown action 0) |
| `clear` | ok | util.clear |  |
| `history` | unknown |  | FGT-CORE # history ⏎ Synthetic ⏎ error: Command parse error before 'history' (Unknown action 0) |
| `foobar` | unknown |  | FGT-CORE # foobar ⏎ Synthetic ⏎ error: Command parse error before 'foobar' (Unknown action 0) |
| `get` | incomplete |  | FGT-CORE # get ⏎ Synthetic ⏎ error: Incomplete command after 'get'. Expected: system \| router \| vpn |
| `show` | incomplete |  | FGT-CORE # show ⏎ Synthetic ⏎ error: Incomplete command after 'show'. Expected: firewall \| router \| system \| user \| webfilter \| vpn |
| `diagnose` | incomplete |  | FGT-CORE # diagnose ⏎ Synthetic ⏎ error: Incomplete command after 'diagnose'. Expected: debug \| sniffer \| sys \| vpn \| ip \| firewall \| netlink \| test \| hardware |
| `execute` | incomplete |  | FGT-CORE # execute ⏎ Synthetic ⏎ error: Incomplete command after 'execute'. Expected: log \| ping \| traceroute |
| `get system status \| grep Version` | ok | get.system.status | FGT-CORE # get system status \| grep Version ⏎ Adapted ⏎ Version: FortiGate-VM64-KVM v7.4.4,build2662,240514 (GA.F) |
| `get system status \| grep nomatchxyz` | ok | get.system.status | FGT-CORE # get system status \| grep nomatchxyz ⏎ Adapted ⏎ (no lines matched grep filter) |
| `show firewall policy 999` | ok | show.firewall.policy | FGT-CORE # show firewall policy 999 ⏎ Synthetic ⏎ (no firewall policy 999 simulated in this ticket) |
| `get router info routing-table details notanip` | invalid-arg |  | FGT-CORE # get router info routing-table details notanip ⏎ Synthetic ⏎ error: Invalid IPv4 address 'notanip'. Expected format like 10.10.1.50. |
| `diagnose sys session list 9.9.9.9` | unknown |  | FGT-CORE # diagnose sys session list 9.9.9.9 ⏎ Synthetic ⏎ error: Command parse error before '9.9.9.9' (Unknown action 0) |
| `execute ping` | incomplete |  | FGT-CORE # execute ping ⏎ Synthetic ⏎ error: Incomplete command after 'execute ping'. Expected: <target> (IP address or FQDN) |
| `execute ping 999.1.1.1` | ok | exec.ping | FGT-CORE # execute ping 999.1.1.1 ⏎ Synthetic ⏎ (ping to 999.1.1.1 is not simulated in this ticket) |
| `diagnose debug flow trace start 0` | ok | debug.flow.trace.start | FGT-CORE # diagnose debug flow trace start 0 ⏎ Synthetic ⏎ Flow trace armed for next 10 matching packet(s). |
| `diagnose sniffer packet nosuchif "icmp" 4 3` | ok | sniffer.packet | FGT-CORE # diagnose sniffer packet nosuchif "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[nosuchif] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
