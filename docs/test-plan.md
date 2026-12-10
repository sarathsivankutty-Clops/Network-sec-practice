# Test plan

## What must stay true

1. Existing tickets, labs, exam and quiz behave as before.
2. Every scenario has a real fault, and its solution fixes it.
3. Nothing reveals an answer early.
4. Output is either sourced or marked approximate.

## Levels

| Level | Proves | Where | Run |
|---|---|---|---|
| Existing unit tests (195) | No regression in tickets, labs, exam | `tests/` | `npm test` |
| Content validation | Every topology and scenario file is well formed | `tests/net/content.cjs` | `npm test` |
| Scenario self-test | Healthy passes, fault breaks, solution fixes, no leak; runs on every file | `tests/net/scenarios.cjs` | `npm test` |
| Network model | VLAN, DHCP, routing, policy behaviour | `tests/net/net-sim.cjs` | `npm test` |
| CLI | Parsing, abbreviations, `?`, Tab, errors, modes | `tests/net/<platform>.cjs` | `npm test` |
| Golden samples | Output layout matches a cited source | `tests/golden-net/` | `npm test` |
| API | Bad input gives 4xx, local only, no file escape | `tests/net/server.cjs` | `npm test` |
| Browser | Full run of a scenario by clicking and typing; no console errors | `e2e/` | `npx playwright test` |
| Coverage report | Which commands answer, and how reliably | `tests/net/coverage.cjs` | `node tests/net/coverage.cjs` |

## Rules for every change

- Write the failing test first.
- All tests pass before a commit.
- A bug gets a test that reproduces it.
- A new scenario needs no new test code; a new command handler needs a test.

## Accuracy checks (manual)

Tests show that the simulator is consistent, not that it matches hardware.

1. When you can reach a real device or VM, run the command there.
2. Remove addresses, serial numbers, names and passwords.
3. Save it as the golden file with `SOURCE: own capture, <platform> <version>`.
4. Fix the handler until the test passes.

Start with the commands each scenario's solution and evidence use.

## Acceptance for each plan

| Plan | Done when |
|---|---|
| 1 Core | E04 self-test passes; API tests pass; existing 195 unit and 12 browser tests pass |
| 2 UI | A browser test solves E04 end to end at 1280px and 1024px; keyboard only works; `file://` still opens the old features |
| 3 CLI | Coverage report has no unlisted gap; all five terminals open in E04's network |

## Your own check after plan 2

Solve E04 yourself, once with the mouse and once with the keyboard only. Note anything that felt unlike a real console.
