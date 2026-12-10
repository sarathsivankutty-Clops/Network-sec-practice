# ADR-0002: Full FortiOS CLI and multi-device scenarios

**Status:** Accepted
**Date:** 2026-12-10
**Deciders:** Project owner

## Context

The owner wants two things:

1. Every command a real FortiGate accepts is accepted here. Output comes from documentation (approach A). A command with no sample says its output is not simulated.
2. Complicated scenarios that span a FortiGate, a Cisco router, a Cisco switch, a Windows PC, a Windows Server and Linux hosts, each with its own CLI.

Today `js/cli-tree.js` is a hand-written tree of about 100 FortiOS commands, tickets replay authored output, and only labs derive output from state (ADR-0001). The app must stay offline on `file://` with no dependencies and no build step for the app itself.

These are two projects. The first stands alone. The second needs a new model.

## Decision

### 1. FortiOS coverage: generate the command tree from documentation

- A dev-time script turns the FortiOS 8.0 CLI Reference (Fortinet publishes it as one PDF, 8.0.3) into `data/fortios-schema.js`: tables, fields, types, allowed values, help text.
- One generic engine, grown from `js/config-engine.js`, gives `config`, `edit`, `set`, `unset`, `show`, `get`, `?` and Tab for every table in the schema.
- `diagnose` and `execute` come from the same CLI Reference, which lists 4538 `diagnose` and 691 `execute` commands (`docs/research/`). It gives syntax, not sample output; samples come from cheat sheets and articles, each with its source URL.
- Existing renderers and ticket outputs keep priority over the generic engine.

### 2. Multi-device: one network model, one persona per operating system

- A scenario describes devices, interfaces, links and each device's configuration and service state. The fault is a wrong value in that model.
- One simulator (`net-sim`) answers questions about the model: which VLAN, which next hop, is the packet permitted, does the name resolve, does the login succeed.
- Each persona owns its parser, prompt and output: `fortios`, `ios` (router and switch), `windows` (PC and Server), `linux`. A persona never computes network behaviour itself.
- The learner switches device by tab. All tabs share one model, so a fix on the switch changes the ping on the PC.
- The 12 existing tickets and 15 labs stay on their current engines. Migrating them is a later, separate decision.

## Options considered

### Option A: Authored output per device

| Dimension | Assessment |
|---|---|
| Complexity | Low engine, high authoring |
| Cost | Every command on every device is written by hand |
| Scalability | Poor: cost grows with devices times commands times scenarios |
| Team familiarity | Same as current tickets |

**Pros:** fast to start; output can be copied from real samples.
**Cons:** a fix on one device does not change output on another, so multi-step troubleshooting feels false.

### Option B: Shared network model with per-OS personas (chosen)

| Dimension | Assessment |
|---|---|
| Complexity | High: a simulator and four parsers |
| Cost | High once, low per later scenario |
| Scalability | New scenarios are data; new protocols need simulator code |
| Team familiarity | Same style as `lab-sim` |

**Pros:** devices always agree; any correct fix passes; extends ADR-0001.
**Cons:** simulated behaviour can differ from real equipment and must be tested.

### Option C: Real virtual devices (GNS3, EVE-NG, containers)

| Dimension | Assessment |
|---|---|
| Complexity | High operational, low code |
| Cost | Images, licences and hardware |
| Scalability | Limited by RAM |
| Team familiarity | New tooling |

**Pros:** every command and output is real.
**Cons:** not offline `file://`, no built-in grading, vendor images need licences. It is a different product.

## Trade-off analysis

The scenarios only teach something if the devices agree with each other, which rules out A. C is the honest way to get complete real behaviour, but it replaces this app. B is chosen.

**Every command applies to every CLI** (owner decision, 2026-12-10), independent of any scenario. Each persona gets a documented command tree, built like the FortiOS one:

| Persona | Source of the command list |
|---|---|
| IOS router | Cisco IOS XE command references |
| IOS switch | Cisco Catalyst 9300 command reference |
| Windows | SS64 CMD index and the Microsoft Windows commands list; PowerShell cmdlets that touch networking and AD |
| Linux | SS64 bash index (a Linux system can run any program, so "all" means this index plus installed network tools) |

Acceptance is not output. A command the network model cannot answer is accepted and says its output is not simulated.

## Consequences

- Easier: FortiOS `?` and Tab match the documented tree; new multi-device scenarios are mostly data.
- Harder: each protocol (STP, OSPF, DNS, Kerberos) needs simulator code before a scenario can use it.
- The schema file may be large. Its size and load time on `file://` are not yet measured.
- PDF parsing may lose structure (nested tables, value lists). If so, scrape the per-command HTML pages instead.
- The no-spoiler rule becomes stricter: the UI must not read any device configuration from the scenario model directly.
- `docs/ui-contract.md` and `CLAUDE.md` need a section for the new session type.

## Action items

Each phase gets its own design and plan, and ends with a usable app.

1. [x] Spike: parse the CLI reference PDF; report table count, field count, file size and error rate.
2. [x] FortiOS tree: `?`, Tab and syntax validation for all documented commands.
3. [ ] FortiOS `config`, `show` and `get` over the schema.
4. [ ] `diagnose` and `execute` trees from `docs/research/`, plus sample outputs from collected sources.
5. [ ] `net-sim` plus `fortios` and `linux` personas, with one end-to-end scenario.
6. [ ] `ios` persona: interfaces, VLANs, trunks, static routes, ACLs, then OSPF and STP.
7. [ ] `windows` persona: `ipconfig`, `ping`, `tracert`, `nslookup`, `route`, `netstat`, then server services (DNS, DHCP, AD).
8. [ ] Complex scenarios.
