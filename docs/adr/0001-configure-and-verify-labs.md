# ADR-0001: Configure-and-verify labs

**Status:** Accepted
**Date:** 2026-12-04
**Deciders:** Project owner (plan approved: `docs/superpowers/specs/2026-12-04-nse4-labs-design.md`)

## Context

The app only replays authored output for troubleshooting tickets. Hands-on labs need the learner to change configuration, see the effect, and have the work graded. It must still run from `file://` with no dependencies.

## Decision

Add two pure modules and keep labs as data:

- `js/config-engine.js`: FortiOS-style configuration shell over a plain object state, validated by `data/config-schema.js`.
- `js/lab-engine.js`: one session per lab. It **derives** verify output (routing table, packet flow) from the configured state, and grades with check functions that ask the same simulator.

This replaces the design's first sketch of authored `pass`/`fail` output per lab.

## Options considered

### Option A: Derive output and grading from state

| Dimension | Assessment |
|---|---|
| Complexity | Medium: a small route and policy simulator |
| Cost | Low per new lab once a behaviour exists |
| Scalability | New behaviour (VIP, SD-WAN, HA) needs simulator code |
| Team familiarity | Plain JS, same style as the existing engines |

**Pros:** output matches what the learner actually configured, including partial and wrong attempts. Any correct solution passes, not only the authored one.
**Cons:** simulator behaviour can differ from a real FortiGate and must be tested.

### Option B: Authored pass/fail output selected by field matching

| Dimension | Assessment |
|---|---|
| Complexity | Low engine, high authoring |
| Cost | Every lab needs hand-written variants |
| Scalability | Variants multiply with each requirement |
| Team familiarity | Same as current scenarios |

**Pros:** output can be copied closely from documents.
**Cons:** wrong in-between states show output that contradicts the configuration. Field matching rejects valid alternative solutions.

## Trade-off analysis

For a configuration lab, output that disagrees with the learner's own configuration teaches the wrong thing, so Option A is chosen. The risk it carries (inaccurate behaviour) is limited by modelling only what a lab uses, tiering derived output `adapted` or `synthetic`, and testing each behaviour.

## Consequences

- Easier: adding labs that reuse routing and policy behaviour.
- Harder: each new feature area needs schema entries and simulator code.
- Revisit in phase 2: nested tables (`system sdwan` > `members`) and single objects (`system ha`). Phase 1 supports tables only.

Known limits of phase 1: IPv4 only; one VDOM; policy matching covers interfaces, addresses and a fixed service list; only `overload` IP pools; no session table or reply traffic.

## Action items

1. [x] Phase 1: engines, Labs view, two labs, tests.
2. [x] Phase 2: nested tables, single objects, five more labs. The simulator moved to `js/lab-sim.js`.
3. [x] Phase 5: remaining labs (15 in total).
