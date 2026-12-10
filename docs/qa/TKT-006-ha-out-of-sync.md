# TKT-006 ha-out-of-sync: Monitoring raises a cluster warning after a maintenance window

Explored with Playwright (Guided mode) on 2026-12-09. Category: HA, difficulty 2, prompt `FGT-A #`.

## Summary

- Auto-detected bugs: 1
- Auto-detected gaps: 3
- Ticket outputs reachable and correct: 3/4
- Battery commands unsupported (parse error): 26/73

## Findings

- [bug] ticket output "sys.ha.checksum" unreachable: `diagnose sys ha checksum show` -> FGT-A # diagnose sys ha checksum show Synthetic error: Command parse error before 'show' ( …[clipped]
- [gap] traffic "monitor" has no flowOutput lines
- [gap] key line not found among 1 selectable lines
- [gap] debrief does not say plainly whether the diagnosis was correct (check wording)

## Ticket outputs

| action key | command | parsed as | printed expected line |
|---|---|---|---|
| get.system.ha | `get system ha status` | get.system.ha | yes |
| sys.ha.checksum | `diagnose sys ha checksum show` | unknown | NO |
| get.system.status | `get system status` | get.system.status | yes |
| show.system.ha | `show system ha` | show.system.ha | yes |

## Debug flow and traffic

### monitor: Any user flow through the cluster

**saddr + daddr filters**: flow lines expected 0, missing 0.

```
diagnose debug reset
  FGT-A # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter saddr 10.0.1.20
  FGT-A # diagnose debug flow filter saddr 10.0.1.20
  Synthetic
  Flow filter set: saddr = 10.0.1.20
diagnose debug flow filter daddr 198.51.100.80
  FGT-A # diagnose debug flow filter daddr 198.51.100.80
  Synthetic
  Flow filter set: daddr = 198.51.100.80
diagnose debug flow show function-name enable
  FGT-A # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-A # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-A # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: Any user flow through the cluster 16:43:28
Synthetic
Traffic sent (Any user flow through the cluster), but terminal printed nothing because this ticket simulates no trace output for this traffic.
```

**addr filter**: flow lines expected 0, missing 0.

```
diagnose debug reset
  FGT-A # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter addr 198.51.100.80
  FGT-A # diagnose debug flow filter addr 198.51.100.80
  Synthetic
  Flow filter set: addr = 198.51.100.80
diagnose debug flow show function-name enable
  FGT-A # diagnose debug flow show function-name enable
  Synthetic
  Show function-name enabled.
diagnose debug flow trace start 20
  FGT-A # diagnose debug flow trace start 20
  Synthetic
  Flow trace armed for next 20 matching packet(s).
diagnose debug enable
  FGT-A # diagnose debug enable
  Synthetic
  Debug output enabled.
--- after Generate traffic ---
Traffic generated: Any user flow through the cluster 16:43:29
Synthetic
Traffic sent (Any user flow through the cluster), but terminal printed nothing because this ticket simulates no trace output for this traffic.
```

With a non-matching filter the terminal showed: Traffic generated: Any user flow through the cluster 16:43:30 \| Synthetic \| Traffic sent (Any user flow through the cluster), but terminal printed nothing because this ticket simulates no trace output for this traffic.

## Sniffer

No sniffer capture defined for this ticket.

## Unknown-target isolation

```
get router info routing-table details 198.51.100.77
FGT-A # get router info routing-table details 198.51.100.77
Synthetic
(no routing-table details simulated for 198.51.100.77 in this ticket)

show firewall policy 4242
FGT-A # show firewall policy 4242
Synthetic
(no firewall policy 4242 simulated in this ticket)
```

## Diagnosis and debrief

- Category radios: 14
- Confirm enabled with nothing selected: false
- Wrong category dialog: Confirm diagnosis

Marked lines:

Version: FortiGate-VM64-HV v8.0.2

Root cause: Routing (no route / wrong next hop)

Explanation: QA wrong-category probe

This will be attempt 1 of 3.

Keep investigating
Confirm diagnosis
- Right category dialog: Confirm diagnosis

Marked lines:

Version: FortiGate-VM64-HV v8.0.2

Root cause: HA cluster sync / heartbeat

Explanation: QA probe: The heartbeat is up and the cluster has two members, but the

This will be attempt 1 of 3.

Keep investigating
Confirm diagnosis

```
Locked. The debrief opens after you confirm a diagnosis.
```

## Command battery

Status is the parser result. `ok` commands still need a human read of the output.

| command | parser | action | output (first 300 chars) |
|---|---|---|---|
| `?` | unknown |  | FGT-A # ? ⏎ Synthetic ⏎   diagnose             Diagnostic and troubleshooting commands ⏎   get                  Display runtime system and routing state ⏎   show                 Display configuration blocks ⏎   execute              Run operational tools (ping, traceroute) ⏎   clear                Clear terminal …[clipped] |
| `get system status` | ok | get.system.status | FGT-A # get system status ⏎ Synthetic ⏎ Version: FortiGate-VM64-HV v8.0.2 ⏎ Serial-Number: FGVMXXXX00000007 ⏎ Current HA mode: a-p, primary |
| `get sys stat` | ok | get.system.status | FGT-A # get sys stat ⏎ Synthetic ⏎ Version: FortiGate-VM64-HV v8.0.2 ⏎ Serial-Number: FGVMXXXX00000007 ⏎ Current HA mode: a-p, primary |
| `get system performance status` | ok | get.system.perf | FGT-A # get system performance status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system interface` | ok | get.system.interface | FGT-A # get system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system ha status` | ok | get.system.ha | FGT-A # get system ha status ⏎ Adapted ⏎ HA Health Status: OK ⏎ Model: FortiGate-VM64-HV ⏎ Mode: HA A-P ⏎ Group Name: docs ⏎ Group ID: 7 ⏎ ses_pickup: disable ⏎ override: disable ⏎ Configuration Status: ⏎     FGVMXXXX00000007(updated 5 seconds ago): in-sync ⏎ FGVMXXXX00000007 chksum dump: 93 e1 51 4f f4 05 09 d6 ff 31 41 …[clipped] |
| `show firewall policy` | ok | show.firewall.policy | FGT-A # show firewall policy ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall policy \| grep name` | ok | show.firewall.policy | FGT-A # show firewall policy \| grep name ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall vip` | ok | show.firewall.vip | FGT-A # show firewall vip ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system interface` | ok | show.system.interface | FGT-A # show system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show router static` | ok | show.router.static | FGT-A # show router static ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system global` | ok | show.system.global | FGT-A # show system global ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table all` | ok | router.table.all | FGT-A # get router info routing-table all ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table database` | ok | router.table.database | FGT-A # get router info routing-table database ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info routing-table details 8.8.8.8` | ok | router.table.details | FGT-A # get router info routing-table details 8.8.8.8 ⏎ Synthetic ⏎ (no routing-table details simulated for 8.8.8.8 in this ticket) |
| `diagnose ip arp list` | ok | ip.arp.list | FGT-A # diagnose ip arp list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip proute match 8.8.8.8` | unknown |  | FGT-A # diagnose ip proute match 8.8.8.8 ⏎ Synthetic ⏎ error: Command parse error before 'proute' (Unknown action 0) |
| `diagnose ip address list` | ok | ip.address.list | FGT-A # diagnose ip address list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose ip rtcache list` | unknown |  | FGT-A # diagnose ip rtcache list ⏎ Synthetic ⏎ error: Command parse error before 'rtcache' (Unknown action 0) |
| `diagnose sys session list` | ok | sys.session.list | FGT-A # diagnose sys session list ⏎ Adapted ⏎ total session 0 |
| `diagnose sys session stat` | ok | sys.session.stat | FGT-A # diagnose sys session stat ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys session filter src 1.1.1.1` | ok | sys.session.filter.src | FGT-A # diagnose sys session filter src 1.1.1.1 ⏎ Synthetic ⏎ Session filter set: src = 1.1.1.1 |
| `diagnose sys session clear` | ok | sys.session.clear | FGT-A # diagnose sys session clear ⏎ Synthetic ⏎ Filtered sessions cleared. |
| `diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1` | unknown |  | FGT-A # diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1 ⏎ Synthetic ⏎ error: Command parse error before 'lookup' (Unknown action 0) |
| `diagnose firewall proute list` | ok | firewall.proute.list | FGT-A # diagnose firewall proute list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose firewall ippool list` | ok | firewall.ippool.list | FGT-A # diagnose firewall ippool list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose hardware sysinfo memory` | unknown |  | FGT-A # diagnose hardware sysinfo memory ⏎ Synthetic ⏎ error: Command parse error before 'memory' (Unknown action 0) |
| `diagnose hardware sysinfo conserve` | ok | hardware.conserve | FGT-A # diagnose hardware sysinfo conserve ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys top` | ok | sys.top | FGT-A # diagnose sys top ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose sys ha status` | unknown |  | FGT-A # diagnose sys ha status ⏎ Synthetic ⏎ error: Command parse error before 'status' (Unknown action 0) |
| `diagnose sys ha checksum show` | unknown |  | FGT-A # diagnose sys ha checksum show ⏎ Synthetic ⏎ error: Command parse error before 'show' (Unknown action 0) |
| `diagnose netlink interface list` | ok | netlink.interface.list | FGT-A # diagnose netlink interface list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose netlink device list` | unknown |  | FGT-A # diagnose netlink device list ⏎ Synthetic ⏎ error: Command parse error before 'device' (Unknown action 0) |
| `get hardware nic port1` | unknown |  | FGT-A # get hardware nic port1 ⏎ Synthetic ⏎ error: Command parse error before 'hardware' (Unknown action 0) |
| `get system arp` | ok | ip.arp.list | FGT-A # get system arp ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get router info ospf status` | unknown |  | FGT-A # get router info ospf status ⏎ Synthetic ⏎ error: Command parse error before 'ospf' (Unknown action 0) |
| `get router info bgp summary` | unknown |  | FGT-A # get router info bgp summary ⏎ Synthetic ⏎ error: Command parse error before 'bgp' (Unknown action 0) |
| `diagnose vpn ike gateway list` | ok | vpn.ike.gateway.list | FGT-A # diagnose vpn ike gateway list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose vpn tunnel list` | ok | vpn.tunnel.list | FGT-A # diagnose vpn tunnel list ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get vpn ipsec tunnel summary` | ok | vpn.ipsec.summary | FGT-A # get vpn ipsec tunnel summary ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `diagnose test application ike 1` | unknown |  | FGT-A # diagnose test application ike 1 ⏎ Synthetic ⏎ error: Command parse error before 'application' (Unknown action 0) |
| `execute ping 8.8.8.8` | ok | exec.ping | FGT-A # execute ping 8.8.8.8 ⏎ Synthetic ⏎ (ping to 8.8.8.8 is not simulated in this ticket) |
| `execute traceroute 8.8.8.8` | ok | exec.traceroute | FGT-A # execute traceroute 8.8.8.8 ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute log display` | ok | exec.log.display | FGT-A # execute log display ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `execute tac report` | unknown |  | FGT-A # execute tac report ⏎ Synthetic ⏎ error: Command parse error before 'tac' (Unknown action 0) |
| `execute ha manage 0` | unknown |  | FGT-A # execute ha manage 0 ⏎ Synthetic ⏎ error: Command parse error before 'ha' (Unknown action 0) |
| `diagnose sniffer packet any "icmp" 4 3` | ok | sniffer.packet | FGT-A # diagnose sniffer packet any "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[any] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
| `diagnose debug application ike -1` | ok | debug.app.ike | FGT-A # diagnose debug application ike -1 ⏎ Synthetic ⏎ IKE daemon debug armed (level -1). Run 'diagnose debug enable' and generate VPN traffic. |
| `diagnose debug console timestamp enable` | ok | debug.console.timestamp.enable | FGT-A # diagnose debug console timestamp enable ⏎ Synthetic ⏎ Console timestamps enabled. |
| `diagnose debug flow show iprope enable` | ok | debug.flow.show.iprope.enable | FGT-A # diagnose debug flow show iprope enable ⏎ Synthetic ⏎ Show iprope enabled. |
| `diagnose debug flow filter clear` | ok | debug.flow.filter.clear | FGT-A # diagnose debug flow filter clear ⏎ Synthetic ⏎ Flow filter cleared. |
| `diagnose debug flow filter proto 6` | ok | debug.flow.filter.proto | FGT-A # diagnose debug flow filter proto 6 ⏎ Synthetic ⏎ Flow filter set: proto = 6 |
| `diagnose debug flow filter dport 443` | ok | debug.flow.filter.dport | FGT-A # diagnose debug flow filter dport 443 ⏎ Synthetic ⏎ Flow filter set: dport = 443 |
| `diagnose debug info` | unknown |  | FGT-A # diagnose debug info ⏎ Synthetic ⏎ error: Command parse error before 'info' (Unknown action 0) |
| `diagnose debug reset` | ok | debug.reset | FGT-A # diagnose debug reset ⏎ Synthetic ⏎ All active debug flags stopped and reset. |
| `config system interface` | unknown |  | FGT-A # config system interface ⏎ Synthetic ⏎ error: Command parse error before 'config' (Unknown action 0) |
| `exit` | unknown |  | FGT-A # exit ⏎ Synthetic ⏎ error: Command parse error before 'exit' (Unknown action 0) |
| `clear` | ok | util.clear |  |
| `history` | unknown |  | FGT-A # history ⏎ Synthetic ⏎ error: Command parse error before 'history' (Unknown action 0) |
| `foobar` | unknown |  | FGT-A # foobar ⏎ Synthetic ⏎ error: Command parse error before 'foobar' (Unknown action 0) |
| `get` | incomplete |  | FGT-A # get ⏎ Synthetic ⏎ error: Incomplete command after 'get'. Expected: system \| router \| vpn |
| `show` | incomplete |  | FGT-A # show ⏎ Synthetic ⏎ error: Incomplete command after 'show'. Expected: firewall \| router \| system \| user \| webfilter \| vpn |
| `diagnose` | incomplete |  | FGT-A # diagnose ⏎ Synthetic ⏎ error: Incomplete command after 'diagnose'. Expected: debug \| sniffer \| sys \| vpn \| ip \| firewall \| netlink \| test \| hardware |
| `execute` | incomplete |  | FGT-A # execute ⏎ Synthetic ⏎ error: Incomplete command after 'execute'. Expected: log \| ping \| traceroute |
| `get system status \| grep Version` | ok | get.system.status | FGT-A # get system status \| grep Version ⏎ Synthetic ⏎ Version: FortiGate-VM64-HV v8.0.2 |
| `get system status \| grep nomatchxyz` | ok | get.system.status | FGT-A # get system status \| grep nomatchxyz ⏎ Synthetic ⏎ (no lines matched grep filter) |
| `show firewall policy 999` | ok | show.firewall.policy | FGT-A # show firewall policy 999 ⏎ Synthetic ⏎ (no firewall policy 999 simulated in this ticket) |
| `get router info routing-table details notanip` | invalid-arg |  | FGT-A # get router info routing-table details notanip ⏎ Synthetic ⏎ error: Invalid IPv4 address 'notanip'. Expected format like 10.10.1.50. |
| `diagnose sys session list 9.9.9.9` | unknown |  | FGT-A # diagnose sys session list 9.9.9.9 ⏎ Synthetic ⏎ error: Command parse error before '9.9.9.9' (Unknown action 0) |
| `execute ping` | incomplete |  | FGT-A # execute ping ⏎ Synthetic ⏎ error: Incomplete command after 'execute ping'. Expected: <target> (IP address or FQDN) |
| `execute ping 999.1.1.1` | ok | exec.ping | FGT-A # execute ping 999.1.1.1 ⏎ Synthetic ⏎ (ping to 999.1.1.1 is not simulated in this ticket) |
| `diagnose debug flow trace start 0` | ok | debug.flow.trace.start | FGT-A # diagnose debug flow trace start 0 ⏎ Synthetic ⏎ Flow trace armed for next 10 matching packet(s). |
| `diagnose sniffer packet nosuchif "icmp" 4 3` | ok | sniffer.packet | FGT-A # diagnose sniffer packet nosuchif "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[nosuchif] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
