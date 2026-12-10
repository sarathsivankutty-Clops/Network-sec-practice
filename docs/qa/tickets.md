# Tickets (all 12, Guided mode unless noted)

| Ticket | Flow trace | Sniffer capture | Diagnosis + debrief | Notes |
|---|---|---|---|---|
| TKT-001 | yes | yes | works | baseline |
| TKT-002 | yes | yes | works | Interview run also tested (see `other-features.md`) |
| TKT-003 | yes | yes | works | |
| TKT-004 | yes | yes | works | 1024px screenshot in `screens/` |
| TKT-005 | **no** | no | works | "Generate traffic" says the ticket simulates no trace output |
| TKT-006 | **no** | no | works | debrief fix names unsupported commands (`cli-gaps.md` section 3) |
| TKT-007 | **no** | ARP on wan2 only | works | capture is ARP, so IP filters are correctly empty |
| TKT-008 | **no** | no | works | IPsec ticket without trace |
| TKT-009 | yes | no | works | |
| TKT-010 | **no** | no | works | |
| TKT-011 | **no** | no | works | |
| TKT-012 | **no** | no | works | |

Flow trace exists on 5 of 12 (001, 002, 003, 004, 009). Sniffer captures exist on 4 (001-004) plus the ARP-only one on 007.

## Verified on every ticket

- Correct category plus marked line plus 20-word explanation is accepted. Debrief shows root cause, fix, rubric, expected command sequence, your commands.
- Wrong diagnosis is rejected with attempt counter (3 attempts in Guided/Solo).
- Confirm button stays `aria-disabled` until a line is marked, a category chosen, and 20 words written. The reason text under the button updates at each step ("Mark at least 1 output line first." then "Choose a root-cause category." then "...(3/20)").
- No spoiler text before commit.

## Findings

1. Seven tickets cannot be traced. For TKT-008 (IPsec), 010 (auth), 011 (SSL), 012 (web filter) the learner's natural first move has no output. Decide per ticket whether to add `flowOutput` or to accept log/CLI-only diagnosis, and say so in the ticket text.
2. Debrief rubric item "Set filter before enabling debug" showed **Met** in an Interview run on TKT-002 where debug was never enabled (commands run: `get system status`, `get router info routing-table all`, `show firewall policy 5`). Should read "not applicable" or Missed, otherwise it inflates the score. Verify in the grader (`js/cli-engine.js`) before fixing.
3. TKT-002 expected-sequence list marks sniffer "(optional)" yet it appears first. Cosmetic.

## Unverified

- Wording and accuracy of each ticket's technical content against FortiOS docs was not checked in this pass.
