# Research for ADR-0002 (2026-12-10)

| File | Content | How reliable |
|---|---|---|
| `fortios-diagnose.md` | 4538 `diagnose` commands in 80 groups: syntax and description | Script extract of the official FortiOS 8.0.3 CLI Reference. Descriptions are cut at 140 characters. No sample output |
| `fortios-execute.md` | 691 `execute` commands | Same |
| `cisco-ios.md` | 115 router and switch commands | Curated. 21 are marked `*` (not found in saved pages) |
| `windows.md` | 85 PC and server commands | Curated. 38 are marked `*` |
| `linux.md` | 48 commands | Curated. 18 are marked `*` |
| `cisco-router-all.md` | 16457 IOS commands | Cisco Master Command List, all releases, last updated 2014. Includes old and platform-specific commands |
| `cisco-switch-all.md` | 1295 switch commands | Catalyst 9300 17.17 reference table of contents. Switches also take common IOS commands, so use it together with the router list |
| `windows-all.md` | 258 CMD and 407 PowerShell commands | SS64 index (third party). Names and short descriptions |
| `linux-all.md` | 283 commands | SS64 bash index (third party). Names and short descriptions |
| `enterprise-scenarios.md` | 3 topologies, 32 scenarios, needed simulator behaviour | Original proposals |

A `*` means unverified, not wrong. The check is a text match, so a match shows only that the command appears in a saved page.

## Not done

- Sample output for any platform. This is the largest remaining research task.
- Field-level `config` data from the CLI Reference (table paths are in `fortios-config.md`).
- The extraction has not been compared command by command with the PDF.

## Raw sources

`.firecrawl/diag/` holds the PDF and its text. `.firecrawl/net/` holds the web pages.
