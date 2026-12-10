# CLI gaps (ticket terminal)

Method: 73 real-looking commands typed into the terminal on each of the 12 tickets (Guided mode), each output classified as content, `(no output simulated for this command in this ticket)`, or a parse error. TKT-001 was the baseline, the other 11 were compared against it.

Totals per ticket (content / no-output / parse error): TKT-001 28/25/20, TKT-002 29/24/21, TKT-003 25/28/21, TKT-004 25/28/21, TKT-005 27/26/21, TKT-006 25/28/21, TKT-007 22/31/21, TKT-008 24/29/21, TKT-009 24/29/21, TKT-010 23/30/21, TKT-011 24/29/21, TKT-012 23/30/21. (TKT-001 shows 20 here and 21 elsewhere because `get router info routing-table details notanip` is handled differently on that ticket; the parse-error set is otherwise identical.)

## 1. Rejected on every ticket (parse error)

Each of these is a real FortiOS command. The parser answers `Command parse error before '<token>' (Unknown action 0)`.

| Command tried | Why it matters |
|---|---|
| `diagnose ip proute match 8.8.8.8` | Policy-route lookup. `diagnose ip` is offered by the `diagnose` help, so the user expects it to exist. |
| `diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1` | Shows which policy a packet matches. Common exam command. `diagnose firewall` is offered. |
| `diagnose sys ha status` | First HA command a learner types (TKT-006 is an HA ticket). |
| `diagnose sys ha checksum show` | Used by the TKT-006 fix text (`... show root`). Only `... checksum cluster` exists. |
| `diagnose ip rtcache list` | Route cache. |
| `diagnose ip address list` | Parses but prints no output on TKT-001 (see section 2). |
| `diagnose netlink device list` | `interface list` exists, `device list` does not. |
| `diagnose hardware sysinfo memory` | Memory check. `conserve` exists, `memory` does not. Relevant to TKT-005. |
| `diagnose test application ike 1` | IKE daemon test, relevant to TKT-003 and TKT-008. |
| `diagnose debug info` | Shows which debugs are on. The cleanup flow is built around this. |
| `get hardware nic port1` | `diagnose` help also advertises `hardware`. |
| `get router info ospf status`, `get router info bgp summary` | Routing protocol state. |
| `show firewall address`, `show firewall service custom` | Basic object review. |
| `show system dns`, `show router policy`, `show user local` | Basic config review. |
| `execute tac report`, `execute ha manage 0` | Support and HA tools. |
| `config system interface` | Not modelled in tickets (labs only). Expected, but the error is the same generic parse error. |

Related: `diagnose sys session list 99.99.99.99` fails with a parse error. A filtered list is only possible through `diagnose sys session filter ...` then `list`.

## 2. Parse but print "no output simulated"

The command is recognised, so the learner gets a "Synthetic" block saying nothing is simulated. Which commands answer depends on the ticket. Across all tickets these basic commands are the ones most often empty:

| Command | Empty on |
|---|---|
| `get system status` | TKT-003, 004, 005, 007, 008, 009, 010, 011, 012 (10 of 12 including the baseline pattern; content only on TKT-001, 002, 006) |
| `get system interface` | TKT-002, 003, 004, 005, 006, 008, 009, 010, 011, 012 |
| `get router info routing-table all` | TKT-005, 006, 007, 010, 012 |
| `show firewall policy` | TKT-006, 007, 008 |

Commands that give content only on the ticket that needs them (all others empty): `show router static` (TKT-002), `get router info routing-table database` (TKT-002), `diagnose vpn ike gateway list` and `diagnose vpn tunnel list` (TKT-003, 008), `show firewall vip` (TKT-004, 009), `diagnose firewall ippool list` (TKT-004), `diagnose hardware sysinfo conserve`, `diagnose sys top`, `get system performance status`, `show system global`, `diagnose debug crashlog read` (TKT-005), `get system ha status` (TKT-006), `show system sdwan` (TKT-007), `show vpn ipsec phase1-interface` and `get vpn ipsec tunnel summary` (TKT-008), `diagnose firewall auth list` (TKT-010), `execute log display` (TKT-011, 012).

Impact: a learner who types `get system status` first, as on a real unit, gets nothing on 10 tickets. That hurts more than the missing exotic commands, and makes the "Run at least 1 valid command first" hint gate feel arbitrary.

## 3. Commands named in hints and fixes but not supported

Checked by extracting command text from every hint and root-cause fix and parsing it (plain-prose noise ignored):

- TKT-006 fix: `diagnose sys ha checksum show root`, `diagnose sys ha checksum recalculate`, `execute ha synchronize start`. All rejected.
- TKT-001 hint 2 names `diagnose debug flow filter / trace start / diagnose debug enable` as one phrase. Fine as prose, but not a command.
- Everything else named in hints and fixes parses.

## 4. Input validation

- `diagnose debug flow filter addr undefined` and `diagnose sniffer packet any "host undefined" 4 5` returned a normal Synthetic block (appears accepted). A malformed IP in `get router info routing-table details notanip` is rejected. The error text for the flow filter case was not captured, so confirm before fixing.
- Task 4 result: the flow filter case was an artifact (`validateArg` already returns `Invalid IPv4 address 'undefined'`); test kept. The sniffer `host undefined` case was real: `sniffer.packet` now rejects a `host` token that is a reserved word (undefined/null/nan/true/false), not an IPv4/hostname, or has an octet above 255. Compound filters, `net`, `icmp` and hostnames still pass. Bare `show` in the lab CLI now says it needs a table path.

## 5. Behaviour that is right

- Abbreviations: `get sys stat` resolves. `show firewall poli` resolves.
- `| grep name` filters output. A grep with no match returns an empty block.
- Tab completes `get sys` to `get system `. Arrow-up recalls history.
- `?` lists commands. `diagnose` alone lists valid next keywords.
- Version drift: `diagnose sys sdwan service` returns the 7.4.4+ rename message and `service4` works.
- Unknown IP or policy id does not return another target's data (`get router info routing-table details 198.51.100.77`, `show firewall policy 4242`).
- Provenance badge (Docs, Fortinet KB, Adapted, Synthetic) on every block.
- Generating traffic with no debug armed explains what to run first.
