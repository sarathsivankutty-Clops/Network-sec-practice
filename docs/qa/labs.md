# Labs (15)

## Verified

- Every lab's published solution, typed command by command through the lab CLI, passes all checks. No CLI error occurred while doing so.
- Checks start unmet at baseline (one expected exception noted in README: LAB-002).
- Console clean.

## Findings

1. Lab CLI is config-only. These fail with a parse error: `?`, `diagnose ...`, `execute ...`. A learner cannot verify a change the way the exam expects (`diagnose sys session list`, `get router info routing-table all` inside a lab).
2. A bare `show` fails with an error that points at the wrong token ("parse error before 'config'"). Also `show full-configuration` is unsupported.
3. Lab "traffic" buttons print flow-style lines, but `diagnose debug flow` itself cannot be typed in a lab. Inconsistent with tickets.

## Suggested direction (for the plan, not done)

Reuse the ticket parser (`js/cli-tree.js`) for read-only `get`/`show`/`diagnose` in labs, backed by `lab-sim` state, instead of adding per-lab canned output. Larger change; needs a plan and an ADR amendment to `docs/adr/0001-configure-and-verify-labs.md`.
