# Command coverage and output fidelity: design

Date: 2026-12-09. Status: draft, waiting for approval. Input: `docs/qa/` findings.

## Intent

The learner is practising for NSE 4 (FortiOS 8.0). They want every command in scope to work on every ticket, with output that matches real FortiOS. A learner who types the first command a real admin would type should get a real-looking answer, consistent with the ticket's story.

## Scope: "every command"

Target list (my call, marked as such): the 73 probe commands from `docs/qa/cli-gaps.md`, every command named in ticket hints, fixes and exam questions, and every command in the reference dataset. Not all of FortiOS. A coverage test enforces the list.

## Goals

- Each target command works on all 12 tickets, or returns the real FortiOS error for a feature the ticket does not use.
- Output format matches a cited Fortinet source. Values come from the ticket, so commands agree with each other (`get system interface`, routing table, `show firewall policy`).
- Flow trace and sniffer data exist for all tickets that need them, each with the root cause visible in the drop line.
- The small bugs in `docs/qa/README.md` findings 4 to 6, 8 and 9 are fixed.

## Non-goals

- Config-mode commands in tickets (labs own those).
- Whole FortiOS CLI.
- Live-device accuracy for counters and timers (values are plausible, labelled synthetic).

## Anti-goals

- Invented output formats. A command whose real format cannot be found is not shipped with a guessed one (see open call 1).
- Spoilers. Generated output must not reveal the root cause before commit (CLAUDE.md invariant).
- A command returning another target's data for an unknown IP or ID.

## Constraints

- Offline `file://`, plain JS IIFE modules, `module.exports` kept.
- Provenance tiers: sourced samples keep `docs` or `kb`. Generated output is `synthetic`. Reshaped sourced output is `adapted`.
- Script order and `verify-index` rules stay valid. `docs/ui-contract.md` updated when APIs change.
- Hand-written ticket output always wins over generated output, so existing tickets do not regress.

## Approaches considered

1. Sourced samples only. Rejected: many commands have no docs sample, so it cannot meet "every command works".
2. Generate everything from a device model. Rejected: loses the hand-authored traces that carry each root cause.
3. **Hybrid (chosen, user confirmed outputs must match):** a per-ticket device model renders read-only commands in documented formats. Hand-written output overrides it. Flow trace and sniffer stay authored per ticket.

## Design

**Device model.** Built from existing ticket data (`topology`, interface IPs seen in outputs, policy, route and VIP outputs). Holds: system status fields, interfaces, routes, policies, objects, VIPs, IP pools, ARP, HA, IPsec, SD-WAN, auth, resource figures. Each ticket may override fields. New module `js/device-model.js`.

**Renderers.** One function per command, one cited source per function. A renderer reads the model and returns lines with a provenance tier. `cli-engine` order of lookup: ticket's own `outputs[actionId]`, then renderer, then the real FortiOS error text.

**Fidelity rule.** Each renderer carries a `sourceUrl` and a golden sample copied from that source. A unit test renders the model that reproduces the sample's inputs and diffs against the sample. Any renderer without a sample is not allowed to ship.

**Sources found so far (recon, 2026-12-09):**

| Command | Source |
|---|---|
| `diagnose firewall iprope lookup` | community.fortinet.com Technical Tip: Firewall policy lookups (KB). Note: output shows `proto udp` in one article and `proto 6` in another, so the 8.0 form must be checked against 8.0 before use. |
| `diagnose ip proute match` | docs.fortinet.com 6.2.0 cookbook "Policy and route checks" plus community KB "Verify the matching policy route". Version drift to check for 8.0. |
| `get system status` | community.fortinet.com "Explaining 'get system status' command output" |
| `get hardware nic` | docs.fortinet.com 8.0.2 admin guide, "CLI basics" (grep sample only). Full output still to find. |

**Parser.** Add missing nodes in `js/cli-tree.js` (including `diagnose ip proute`, `diagnose firewall iprope`, `diagnose sys ha status`, `diagnose debug info`, `get router info ospf|bgp`, `show` for address/service/dns/router policy/user local, `diagnose test application`, `execute tac report|ha manage`). Add address validation to flow-filter and sniffer host filters.

**Traces.** Author flow trace output for TKT-005, 006, 007, 008, 010, 011 and 012 where a trace is meaningful for that ticket. Each from a cited `debugflow` sample, adapted. Where a ticket's cause is outside the packet path (TKT-005 conserve mode, TKT-006 HA sync) the trace is still generated, showing normal flow, and the ticket text stays unchanged.

**Small fixes.**
- Rubric "Set filter before enabling debug": not applicable when debug is never enabled.
- Quiz result lists the question's distinguishing text (the quoted message or command), not only the stem.
- "Most-missed commands" groups by normalised command.
- TKT-006 fix text uses commands the CLI supports (after this work, all three exist).
- Lab CLI bare `show` error points at the right token.

**Lab CLI.** Out of scope here. It needs its own plan and an ADR amendment (see `docs/qa/labs.md`).

## Decisions (user, 2026-12-09)

1. A command with no findable real output format is listed and put to the user. No guessed format ships. Approved.
2. Any reliable source is accepted, including third-party documentation and write-ups. Tier mapping: `docs.fortinet.com` is `docs`, Fortinet community KB is `kb`, third-party is `adapted`. The source URL is always recorded, plus the version the sample was taken from and whether it was checked against 8.0.

## Left to the builder

Model field list, renderer file layout, per-ticket overrides, order of work (suggested: parser gaps and bug fixes first, then renderers by frequency in tickets, then traces), test names, `CLAUDE.md` and `docs/ui-contract.md` updates, new e2e specs.

## Verification

- Node tests: golden-sample test per renderer, a coverage test running every target command on all 12 tickets (no parse error, no "no output simulated"), consistency test (interface IPs agree across commands), no-spoiler test across generated output.
- Playwright: type three representative commands per ticket in the browser, plus the fixed bugs.
- Re-run the QA battery from this exploration and expect 0 parse errors and 0 empty outputs on the target list.
