# TKT-005 conserve-mode: New downloads fail every afternoon while open sessions keep working

Explored with Playwright (Guided mode) on 2026-12-09. Category: Resources, difficulty 2, prompt `FGT-EDGE #`.

## Summary

- Auto-detected bugs: 2
- Auto-detected gaps: 5
- Ticket outputs reachable and correct: 6/6
- Battery commands unsupported (parse error): 26/73

## Findings

- [gap] traffic "download" has no flowOutput lines
- [gap] Confirm diagnosis stayed disabled after selecting a line: "Mark at least 1 output line first." (selectable lines in terminal: 0)
- [bug] cannot enable Confirm diagnosis even after a fresh command output
- [gap] key line not found among 0 selectable lines
- [gap] Confirm diagnosis stayed disabled after selecting a line: "Mark at least 1 output line first." (selectable lines in terminal: 0)
- [bug] cannot enable Confirm diagnosis even after a fresh command output
- [gap] debrief does not say plainly whether the diagnosis was correct (check wording)

## Ticket outputs

| action key | command | parsed as | printed expected line |
|---|---|---|---|
| hardware.conserve | `diagnose hardware sysinfo conserve` | hardware.conserve | yes |
| debug.crashlog.read | `diagnose debug crashlog read` | debug.crashlog.read | yes |
| show.system.global | `show system global` | show.system.global | yes |
| get.system.perf | `get system performance status` | get.system.perf | yes |
| sys.top | `diagnose sys top` | sys.top | yes |
| show.firewall.policy | `show firewall policy` | show.firewall.policy | yes |

## Debug flow and traffic

### download: User-PC (10.0.1.20) -> 198.51.100.80 TCP/80 new download

**saddr + daddr filters**: flow lines expected 0, missing 0.

```
diagnose debug reset
  FGT-EDGE # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter saddr 10.0.1.20
  FGT-EDGE # diagnose debug flow filter saddr 10.0.1.20
  Synthetic
  Flow filter set: saddr = 10.0.1.20
diagnose debug flow filter daddr 198.51.100.80
  FGT-EDGE # diagnose debug flow filter daddr 198.51.100.80
  Synthetic
  Flow filter set: daddr = 198.51.100.80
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
Traffic generated: User-PC (10.0.1.20) -> 198.51.100.80 TCP/80 new download 16:45:02
Synthetic
Traffic sent (User-PC (10.0.1.20) -> 198.51.100.80 TCP/80 new download), but terminal printed nothing because this ticket simulates no trace output for this traffic.
```

**addr filter**: flow lines expected 0, missing 0.

```
diagnose debug reset
  FGT-EDGE # diagnose debug reset
  Synthetic
  All active debug flags stopped and reset.
diagnose debug flow filter addr 198.51.100.80
  FGT-EDGE # diagnose debug flow filter addr 198.51.100.80
  Synthetic
  Flow filter set: addr = 198.51.100.80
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
Traffic generated: User-PC (10.0.1.20) -> 198.51.100.80 TCP/80 new download 16:45:03
Synthetic
Traffic sent (User-PC (10.0.1.20) -> 198.51.100.80 TCP/80 new download), but terminal printed nothing because this ticket simulates no trace output for this traffic.
```

With a non-matching filter the terminal showed: Traffic generated: User-PC (10.0.1.20) -> 198.51.100.80 TCP/80 new download 16:45:03 \| Synthetic \| Traffic sent (User-PC (10.0.1.20) -> 198.51.100.80 TCP/80 new download), but terminal printed nothing because this ticket simulates no trace output for this traffic.

## Sniffer

No sniffer capture defined for this ticket.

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
- Wrong category dialog: (none)
- Right category dialog: (none)

```
Locked. The debrief opens after you confirm a diagnosis.
```

## Command battery

Status is the parser result. `ok` commands still need a human read of the output.

| command | parser | action | output (first 300 chars) |
|---|---|---|---|
| `?` | unknown |  | FGT-EDGE # ? ⏎ Synthetic ⏎   diagnose             Diagnostic and troubleshooting commands ⏎   get                  Display runtime system and routing state ⏎   show                 Display configuration blocks ⏎   execute              Run operational tools (ping, traceroute) ⏎   clear                Clear termi …[clipped] |
| `get system status` | ok | get.system.status | FGT-EDGE # get system status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get sys stat` | ok | get.system.status | FGT-EDGE # get sys stat ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system performance status` | ok | get.system.perf | FGT-EDGE # get system performance status ⏎ Synthetic ⏎ CPU states: 3% user 4% system 0% nice 93% idle ⏎ Memory: 1020928k total, 906240k used (88.8%), 72192k free (7.1%) ⏎ Average sessions: 1840 sessions in 1 minute |
| `get system interface` | ok | get.system.interface | FGT-EDGE # get system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system ha status` | ok | get.system.ha | FGT-EDGE # get system ha status ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall policy` | ok | show.firewall.policy | FGT-EDGE # show firewall policy ⏎ Synthetic ⏎ config firewall policy ⏎     edit 3 ⏎         set srcintf "port2" ⏎         set dstintf "port1" ⏎         set action accept ⏎         set inspection-mode proxy ⏎         set utm-status enable ⏎         set av-profile "default" ⏎         set nat enable ⏎     next ⏎ end |
| `show firewall policy \| grep name` | ok | show.firewall.policy | FGT-EDGE # show firewall policy \| grep name ⏎ Synthetic ⏎ (no lines matched grep filter) |
| `show firewall vip` | ok | show.firewall.vip | FGT-EDGE # show firewall vip ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system interface` | ok | show.system.interface | FGT-EDGE # show system interface ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show router static` | ok | show.router.static | FGT-EDGE # show router static ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show system global` | ok | show.system.global | FGT-EDGE # show system global ⏎ Synthetic ⏎ config system global ⏎     set hostname "FGT-EDGE" ⏎     set av-failopen off ⏎ end |
| `get router info routing-table all` | ok | router.table.all | FGT-EDGE # get router info routing-table all ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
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
| `diagnose hardware sysinfo conserve` | ok | hardware.conserve | FGT-EDGE # diagnose hardware sysinfo conserve ⏎ Adapted ⏎ memory conserve mode:                        on ⏎ total RAM:                                          997 MB ⏎ memory used:                                        885 MB   88% of total RAM ⏎ memory freeable:                                     41 MB    …[clipped] |
| `diagnose sys top` | ok | sys.top | FGT-EDGE # diagnose sys top ⏎ Synthetic ⏎ Run Time:  12 days, 3 hours and 11 minutes ⏎ wad        1822      S       0.9    31.4 ⏎ scanunitd   188      S <     0.4    12.2 |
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
| `get system status \| grep Version` | ok | get.system.status | FGT-EDGE # get system status \| grep Version ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `get system status \| grep nomatchxyz` | ok | get.system.status | FGT-EDGE # get system status \| grep nomatchxyz ⏎ Synthetic ⏎ (no output simulated for this command in this ticket) |
| `show firewall policy 999` | ok | show.firewall.policy | FGT-EDGE # show firewall policy 999 ⏎ Synthetic ⏎ (no firewall policy 999 simulated in this ticket) |
| `get router info routing-table details notanip` | invalid-arg |  | FGT-EDGE # get router info routing-table details notanip ⏎ Synthetic ⏎ error: Invalid IPv4 address 'notanip'. Expected format like 10.10.1.50. |
| `diagnose sys session list 9.9.9.9` | unknown |  | FGT-EDGE # diagnose sys session list 9.9.9.9 ⏎ Synthetic ⏎ error: Command parse error before '9.9.9.9' (Unknown action 0) |
| `execute ping` | incomplete |  | FGT-EDGE # execute ping ⏎ Synthetic ⏎ error: Incomplete command after 'execute ping'. Expected: <target> (IP address or FQDN) |
| `execute ping 999.1.1.1` | ok | exec.ping | FGT-EDGE # execute ping 999.1.1.1 ⏎ Synthetic ⏎ (ping to 999.1.1.1 is not simulated in this ticket) |
| `diagnose debug flow trace start 0` | ok | debug.flow.trace.start | FGT-EDGE # diagnose debug flow trace start 0 ⏎ Synthetic ⏎ Flow trace armed for next 10 matching packet(s). |
| `diagnose sniffer packet nosuchif "icmp" 4 3` | ok | sniffer.packet | FGT-EDGE # diagnose sniffer packet nosuchif "icmp" 4 3 ⏎ Synthetic ⏎ interfaces=[nosuchif] ⏎ filters=[icmp] ⏎ Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop. |
