# Network Lab UI: design

Date: 2026-12-10. Status: approved by the owner on the mockup, with realistic terminals. Builds on ADR-0002 and follows the rules in `docs/lab-ui-ux-plan.md`.

## Intent

The learner gets an enterprise network with a fault, reads the questions, runs commands on any device (FortiGate, Cisco router, Cisco switch, Windows, Linux), answers, fixes the fault and proves the fix.

## Goals and non-goals

- Goals: switch devices without losing context; collect evidence from several devices; one screen for topology, terminal and questions; usable by keyboard only.
- Non-goals: drawing or editing topologies; a GUI for device configuration; screens under 1024px.
- Anti-goals: anything that points at the faulty device before the learner commits (colour, icon, order of tabs, default selection).

## Layout options

| Option | Sketch | Trade-off |
|---|---|---|
| A. Topology on top, device tabs, one terminal (chosen) | Map visible while typing | Terminal about 20 lines high with the map open |
| B. Full-screen topology, click opens a terminal window | Looks like GNS3 | Overlapping windows, poor keyboard use |
| C. Split terminals, two to four at once | Compare devices side by side | Too narrow below 1600px |

A is chosen. "Split" can be added later as a second terminal column on wide screens.

## Screens

New navigation item **Network Lab**, after Labs. Tickets, Labs and Exam stay as they are.

1. **Picker:** reuses the Scenarios layout: filter by topology (T1 campus, T2 branches, T3 data centre) and level 1 to 3; detail pane shows symptom, devices and time, never the cause.
2. **Workspace** (below).
3. **Debrief:** reuses the existing debrief, grouped by device, with the failing hop drawn on the map.

## Workspace at 1280 x 800

```
+------------------------------------------------------------------------------------------+
| E04  HR PCs get no address            Mode [Guided|Solo|Exam]   12:40   [Check fix]      |
+---------------------+--------------------------------------------------------------------+
| [Ticket] Questions  | TOPOLOGY                                    [Fit] [Hide  Alt+T]    |
|                     |   ISP -- RTR-EDGE -- FGT-HQ -- CORE-SW1 == CORE-SW2                 |
| 1. Which address    |                                  |            |                    |
|    does PC-HR have? |                              ACC-SW1      ACC-SW2 -- DC01           |
|    [__________] [OK]|                               PC-FIN       PC-HR                    |
| 2. Where does the   +--------------------------------------------------------------------+
|    request stop?    | PC-HR | ACC-SW2 | CORE-SW1* | DC01 |  [+ Device v]                  |
|    ( ) ACC-SW2      +--------------------------------------------------------------------+
|    ( ) CORE-SW1     | CORE-SW1#show ip interface brief                                    |
| 3. ...              | Interface        IP-Address    OK? Method Status      Protocol      |
|                     | Vlan10           10.1.10.2     YES manual up          up            |
| Evidence (2)        |                                                                    |
|  PC-HR   169.254... | CORE-SW1#_                                                         |
|  CORE-SW1 Vlan20... |                                                                    |
+---------------------+--------------------------------------------------------------------+
| My diagnosis:  Device [v]   Category [v]   Explanation [________________]   [Confirm]    |
+------------------------------------------------------------------------------------------+
```

At 1024px the topology starts hidden and opens as an overlay with Alt+T; the left column narrows to 280px.

## Components

### Topology map
- Positions are authored per topology on a grid. No automatic layout.
- Each device type has its own SVG shape and text label, so type does not depend on colour.
- Click or Enter on a device opens its terminal tab. Hover or focus shows name, interfaces and addresses, which is what a network diagram would show.
- Link state is not drawn. Finding a down link is part of the exercise.
- A table view of devices and links is the text alternative.

### Device tabs and terminal
- **Terminals look like the real console of each platform** (owner feedback on the mockup, `docs/mockups/network-lab.html`): one scrollback with the input on the prompt line, platform prompt, font, colours, login banner and error text; `?` answers at once on FortiOS and IOS; `clear`/`cls` and Ctrl+C work.
- A tab opens on first use. Each keeps its own scrollback, history, prompt, configuration mode and running debug.
- A dot marks a tab with new output. `*` marks a device in configuration mode.
- Alt+1 to Alt+9 switch tabs. The existing terminal keys (history, Tab, `?`, Ctrl+C) work per platform.
- Platform behaviour follows `docs/research/`: FortiOS and IOS abbreviate and answer `?`; Windows uses `/?`; Linux completes with Tab and does not answer `?`.
- A command the simulator does not support prints the platform's real error or "no output simulated", never invented output.

### Questions
- Three to six per scenario: choose one, choose a device, or type a value (address, VLAN, interface).
- Guided mode checks each answer when sent and does not reveal the correct one. Solo and Exam check at the end.
- Questions can be answered in any order. A later question never contains the answer to an earlier one.

### Evidence and diagnosis
- Clicking an output line adds it to Evidence with its device name.
- Diagnosis is device, category and at least one evidence line.

### Fix and verify
- The learner configures the device in its own CLI.
- **Check fix** runs the scenario's tests against the network model and lists each as pass or fail, without saying why a test failed.

## States

| State | Behaviour |
|---|---|
| No device open | Terminal area says "Select a device on the map or press Alt+1" |
| Unsaved leave | Confirm dialog, as in tickets |
| Debug left on, any device | Banner names the device and the command that stops it |
| Wrong diagnosis | Attempt counter, three attempts, then explicit reveal |
| Link or service changed by the learner | Allowed. **Reset network** restores the starting state after a confirm |

## Accessibility

Existing tokens and contrast values; visible focus on map nodes and tabs; tabs use the ARIA tab pattern; Tab in an empty terminal input moves focus out; new output is announced politely; motion respects the reduced-motion setting.

## Build order

1. Workspace shell with one fixed topology and the FortiOS and Linux terminals.
2. Questions, evidence, diagnosis.
3. Check fix and debrief.
4. IOS, then Windows terminals.

## Calls I made that you can change

- Questions are in addition to the final diagnosis, not instead of it.
- A separate "Network Lab" section, leaving the 12 tickets unchanged.
- Every CLI accepts all documented commands of its platform, whatever the scenario (owner decision). Output exists only where the network model or a sourced sample provides it. Sources are listed in ADR-0002.
