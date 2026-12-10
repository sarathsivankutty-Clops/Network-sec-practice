# Session log

Last updated: 2026-12-10

## State

- Work is committed on the branch `network-lab`. `main` holds only the baseline. Nothing is merged. Both branches are pushed to the `origin` remote on GitHub.
- Unit tests (`node tests/run-all.cjs`) and 25 browser tests (`npx playwright test`) passed on the last code commit, `6352e9b`.
- Run the app with `npm start`, open http://127.0.0.1:4173/ and choose Network Lab. Restart a server that was already running.

## Done

Planning and research:

- `CLAUDE.md` created.
- FortiOS command tree generated, and command research for FortiGate, Cisco, Windows and Linux saved in `docs/research/`.
- ADRs, UI spec and HTML mockup, and implementation plans in `docs/superpowers/plans/`.

Plan 1, core:

- Git repository.
- Generated command catalogs (`build_catalogs.py`).
- Topology and scenario JSON format with a validator, and scenario E04.
- Network simulator (`core/net-sim.js`), Cisco IOS and Windows terminals, sessions and a local server (`server/`).

Plan 2, UI:

- Network Lab screen: topology map, device consoles, questions, evidence, diagnosis and debrief.
- SQLite storage for Network Lab runs and a backup of browser progress.

Plan 3, CLI:

- Linux (`LOG01`) and FortiGate (`FGT-HQ`) terminals, an edge router and a provider cloud.
- Static routes, firewall policy, access lists and NAT affect reachability.
- FortiGate debug flow and sniffer, output filters, `?`, Tab and `--More--`.
- Coverage report (`tests/net/coverage.cjs`, `tests/net/known-gaps.json`).

## Limits

- Documented commands are accepted, but most print `(output not simulated)`. Curated commands simulated: Cisco 22 of 115, Windows 10 of 85, Linux 7 of 48. FortiGate is not counted by the report.
- Most new output is marked `approximate`. Linux has no sourced sample.
- Router NAT translates all inside-to-outside traffic and ignores the access list.
- Debug flow covers ping only. The sniffer filter matches only an IP address.
- FortiGate static routes without a gateway have no effect.
- Spanning tree and CDP output is simplified.
- `--More--` applies to Cisco and FortiGate only.
- `file://` and `http://127.0.0.1` keep separate browser storage. Move progress with Export and Import.
- The branch was reviewed only by its author. No independent review was done.

## Next

- Write more scenarios (roadmap plan 4: E01, E02, E11, E14, E16). Only E04 exists, so the new devices have no faults yet.
- Decide whether to merge `network-lab` into `main`.
