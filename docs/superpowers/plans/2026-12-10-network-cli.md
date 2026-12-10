# Network Lab CLI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** All five CLI types accept their documented commands, and the troubleshooting commands in `docs/research/` answer from the network model.

**Architecture:** Each persona keeps the `createPersona` contract of plan 1: a catalog decides what is accepted, a handler table decides what is answered.

**Spec:** ADR-0002 ("Every command applies to every CLI"), ADR-0003 rules 5 and 6.

## Global Constraints

- A command in the catalog without a handler prints `(output not simulated)`.
- A handler ships with `tests/golden-net/<handler>.txt` (first line `SOURCE: <url>`) or returns `approximate: true`.
- Generated catalogs are never edited by hand.

## Review Focus

- A real command with unusual arguments is accepted or gives the platform's error, never another device's data.
- Platform rules stay separate: Windows and Linux never accept abbreviations; IOS and FortiOS do.
- A pipe filter with no match prints nothing, as the real CLI does.
- `?` on a node with thousands of children stays readable (paged with `--More--`).
- An unknown address or interface argument returns the platform's "not found" text.

---

### Task 1: Linux terminal
**Files:** `data/catalogs/linux.json` (generator), `core/personas/linux.js`, `tests/net/linux.cjs`; a Linux host `LOG01` in `t1.json`.
- [ ] Handlers: `ip addr`, `ip route`, `ping`, `traceroute`, `ss -tulpn`, `systemctl status|restart`, `cat /etc/resolv.conf`, `dig`. Net model gains `services` and `dns` per host.
- [ ] Test: `Ip addr` is not found (case-sensitive); `ip a` is accepted; `foo` gives `bash: foo: command not found`; stopping a service changes `ss` output.

### Task 2: FortiGate terminal
**Files:** `core/personas/fortios.js` (reuses `js/cli-tree.js` for parsing, `?` and Tab), `tests/net/fortios.cjs`; `FGT-HQ` in `t1.json` with interfaces, static routes and policies.
- [ ] Handlers: `get system status`, `get router info routing-table all`, `show firewall policy`, `diagnose sniffer packet`, `diagnose debug flow` sequence, `config`/`edit`/`set`/`next`/`end` for policy, interface and static route (reuse `js/config-engine.js`).
- [ ] Net model gains routing across the firewall and policy match. Test: removing the policy breaks a ping and debug flow names the drop.

### Task 3: Router and switch depth
**Files:** `core/personas/ios.js`, `core/net-sim.js`, `RTR-EDGE` in `t1.json`.
- [ ] Add static routes, ACLs and NAT to the model; handlers `show ip route`, `show access-lists`, `show ip nat translations`, `show mac address-table`, `show spanning-tree`, `show cdp neighbors`, `traceroute`, and their configuration commands.
- [ ] Test each against its golden sample and one state change.

### Task 4: Server and PowerShell commands
**Files:** `core/personas/windows.js`.
- [ ] Handlers: `nslookup`, `tracert`, `arp -a`, `route print`, `Get-NetIPAddress`, `Test-NetConnection`, `Get-DhcpServerv4ScopeStatistics`, `Get-DnsServerResourceRecord`. Server-only cmdlets on a PC give the real "not recognized" error.

### Task 5: Pipes and help
**Files:** `core/pipe.js`, the four personas.
- [ ] `| include|exclude|begin|section` (IOS), `| findstr` (Windows), `| grep` (Linux, FortiOS); `?`, `/?`, Tab and `--More--` per platform.

### Task 6: Coverage report
**Files:** `tests/net/coverage.cjs`.
- [ ] Prints per platform: commands in catalog, with handler, with golden sample. Fails if a command listed in `docs/research/{cisco-ios,windows,linux}.md` has neither a handler nor an entry in `tests/net/known-gaps.json`.
