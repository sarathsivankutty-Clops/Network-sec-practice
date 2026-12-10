# FortiGate Troubleshooting Lab — UI/UX Design Plan

Status: implemented; this file is the UX rule set the code follows. Target: plain HTML/CSS/JS, offline, single user, 1280px primary, 1024px minimum.
Content source: `fortigate_cli_dataset.json` (48 commands, 10 scenarios, debug-flow workflow, cleanup table).

---

## 0. Design decisions at a glance

| Decision | Choice | Why |
|---|---|---|
| Unit of work | Ticket (scenario), never a command list | Scenario-first principle |
| Modes | Guided, Solo, Interview, plus Recall Quiz | Same workspace, with assists removed step by step |
| Answer protection | No drop highlight, pipeline stage or "correct" styling until the user commits | Never reveal before I try |
| Commit model | Mark line(s) → state root cause → Confirm | Two-step commit stops accidental clicks |
| Provenance | Badge on every output block and decode card | Learner must know what to verify on a device |
| Visual tone | Light shell with navy page banners and card grids, dark terminals, one blue accent (§6.1) | Familiar study-platform layout; terminals keep console contrast |
| Storage | `localStorage` (settings, progress) + optional JSON export/import | Offline, no accounts |

The design-system generator suggested a "vibrant, block-based, webinar" pattern. That suits marketing pages, not an ops console, so I dropped it. I kept only its Fira Code / Fira Sans pairing and the slate/blue palette direction.

---

## 1. User flows

### 1.1 First launch
1. App opens to **Home** with an empty state: "No runs yet. Start with a Guided ticket."
2. A one-time, three-card **Orientation** strip, dismissible and never modal:
   (a) how tickets work, (b) the debug sequence `filter > trace > enable > traffic > read > clean up`, (c) provenance badges.
3. Primary CTA: **Start first ticket (Guided)**. This preselects the easiest scenario, `implicit-deny`.
4. Secondary: **Browse scenarios**. Tertiary: **Import progress** (JSON file).
5. Settings defaults are written to storage the first time a run starts, not on page view.

### 1.2 Pick a scenario
1. Home → **Scenarios**.
2. Filter by category (Policy/NAT, Routing, IPsec, HA, Auth, FortiGuard), status (New, Attempted, Solved, Solved clean), and difficulty.
3. Selecting a row opens a detail pane: the ticket symptom only (never the cause), topology thumbnail, estimated time, best result per mode.
4. Choose a mode with the segmented control (Guided / Solo / Interview), then **Open ticket**.
5. Interview is enabled only after the scenario has been solved once in Guided or Solo. This is a setting and can be overridden (open question Q3).

### 1.3 Guided run — happy path
1. Workspace opens. The ticket card shows the symptom. The terminal shows the prompt `FGT-LAB #`. The pipeline strip is collapsed and labelled "Hidden until you commit a diagnosis".
2. The **Sequence rail** above the terminal shows six steps (Filter, Trace, Enable, Traffic, Read, Clean up). The current step is outlined.
3. The user types `diagnose debug flow filter addr 10.1.1.10`. The output appears and the Filter step is ticked.
4. `diagnose debug flow trace start 10` ticks Trace. `diagnose debug enable` ticks Enable.
5. The user clicks **Generate traffic: PC1 → Server (ICMP)**. Trace lines stream in and Traffic is ticked.
6. The user clicks a trace line (`msg="Denied by forward policy check"`). The line gets a neutral "marked" style. There is no red and no "correct" signal.
7. In **My diagnosis**, the user picks a root-cause category from a list and writes one sentence (optional in Guided).
8. **Confirm diagnosis** opens a dialog that summarises the marked lines and the chosen cause, with **Confirm** and **Keep investigating**.
9. On Confirm, the result shows: the pipeline strip expands, the failing stage (Policy) turns red with a "DROP" label, and the marked line gets a "root cause" tag.
10. The **Debrief** tab opens. It shows the expected command sequence next to the user's, the rubric, decode cards for the lines used, and provenance for each output block.
11. The cleanup check runs: if debug is still enabled, the "debug left on" banner appears (§4.8). The user runs `diagnose debug disable` and `diagnose debug reset`, and the Clean up step is ticked.
12. Progress is saved. Next actions: **Retry in Solo** or **Next ticket**.

### 1.4 Guided run — wrong-answer path
1. At step 8 the user confirms the wrong line, for example the `allocate a new session` line.
2. The result is "Not the root cause". The pipeline stays hidden and no correct line is revealed.
3. Feedback is about the line the user chose, not the answer: "This line means a session was created; the packet was still processed after it. Look further down the trace."
4. Attempt counter: 1 of 3. The diagnosis tab unlocks and **Hint 1** becomes available, if it was not already used.
5. After 3 wrong confirms, the user gets **Reveal & debrief** (explicit button, never automatic) or **Keep trying**. A revealed run is recorded as "Solved with reveal".

### 1.5 Solo run
Same as Guided, except:
- The sequence rail is hidden. Steps are still tracked silently and scored in the debrief.
- The hint ladder exists, but each hint costs rubric points (shown before use).
- `?` help and Tab completion work.
- Decode cards stay locked until the user commits (§4.6).
- Wrong path: same as Guided, but after the first wrong attempt feedback is limited to "Not the root cause" with no explanation of the chosen line until the debrief.

### 1.6 Interview run
1. A pre-brief screen explains the rules: timer (default 10 min), no hints, no `?`, no Tab, no decode, no sequence rail. **Start** begins the timer.
2. The workspace shows a timer chip, and the hint ladder area is replaced by a "Interview mode: assists off" note.
3. Diagnosis needs three parts: marked line(s), root-cause category, and a **spoken-style explanation** (free text, at least 20 words) answering "Walk me through how you found it."
4. Confirm ends the timer. The debrief scores technical correctness, sequence, cleanup, time and explanation completeness (a checklist the user self-assesses against the model answer).
5. Wrong path: one confirm only. A wrong answer ends the run as "Incorrect" and the debrief shows the model answer. That is the interview reality.
6. Timer expiry: see §4.7 and §8.

### 1.7 Recall Quiz
1. Home → **Recall Quiz**. Choose a set: "Debug flow messages", "Session fields", "IPsec states", "Cleanup", or "Mixed (due items)".
2. Question types:
   - Output line → meaning (multiple choice, 4 options).
   - Symptom → next command (typed, exact-command match with normalisation).
   - Sequence ordering (drag or keyboard reorder of 6 steps).
3. Answer → immediate feedback with a provenance badge and source link (shown as a URL; offline so not fetched).
4. Wrong answer: correct answer shown; the item is rescheduled sooner (simple Leitner boxes 1–5).
5. End screen: score, items due tomorrow, **Retry missed**.

### 1.8 Review progress
1. Home → **Progress**.
2. Per-scenario table: best mode solved, attempts, hints used, cleanup compliance, best interview time.
3. Skill rollup by category: Policy/NAT, Routing/RPF, IPsec, HA, Auth, FortiGuard. The bars carry a numeric label (not colour-only).
4. "Habits" panel: cleanup forgotten (n of m runs), sequence order errors, most-missed quiz items.
5. **Export progress** (JSON download) and **Reset progress** (confirm dialog, typed confirmation "RESET").

---

## 2. Information architecture and screen list

```
Home (dashboard)
├── Scenarios (picker + detail pane)
│   └── Pre-brief (Interview only)
│       └── Workspace (mode = Guided | Solo | Interview)
│           ├── Bottom tabs: Decode · My diagnosis · Debrief
│           └── Overlays: Confirm dialog, Debug-left-on banner, Timer-expired dialog, Command help popover
├── Recall Quiz (set picker → question → end screen)
├── Progress (tables, habits, export/import/reset)
├── Reference (read-only cheat sheet: commands from dataset, unlocked per scenario solved)
└── Settings (timer length, Interview gate, reduced motion, font size, keyboard shortcuts list)
```

| # | Screen | Purpose | Entry points |
|---|---|---|---|
| S1 | Home | Resume run, due quiz items, next suggested ticket | App start |
| S2 | Scenarios | Pick ticket + mode | Home, Debrief "Next ticket" |
| S3 | Pre-brief | Interview rules + start | S2 when mode = Interview |
| S4 | Workspace | Diagnose | S2, S3, Home "Resume" |
| S5 | Debrief (tab in S4, also full-page from Progress history) | Learn from run | Confirm, Reveal, timer expiry |
| S6 | Recall Quiz | Spaced recall | Home, Debrief "Quiz these lines" |
| S7 | Progress | Review + data management | Home |
| S8 | Reference | Look-up after learning | Nav (disabled during Interview) |
| S9 | Settings | Preferences | Nav |

Global nav: a top bar with Home, Scenarios, Labs, Exam, Quiz, Progress and Reference (plus Ticket during a run), and Settings at the right. During Interview the nav is locked: leaving needs a confirm and abandons the run.

---

## 3. Low-fidelity wireframes

### 3.1 Troubleshooting Workspace (1280 × 800)

```
┌──┬──────────────────────────────────────────────────────────────────────────────────────┐
│N │ TKT-004  Users in DMZ cannot reach Internet      Mode [Guided|Solo|Interview]  ⏱ —  │ ← header 48px
│a ├───────────────────────────┬──────────────────────────────────────────────────────────┤
│v │ TICKET                    │ Sequence: [✓Filter]─[✓Trace]─[•Enable]─[ Traffic]─[ Read]─[ Clean] │ (Guided only)
│  │ Reported: 09:12           ├──────────────────────────────────────────────────────────┤
│r │ "PC1 (10.1.1.10) can't    │ ┌ Output block 3 ─ [From Fortinet docs ▾] ───────────┐  │
│a │  reach 8.8.8.8. Worked    │ │ id=20085 trace_id=1 msg="vd-root received a packet │  │
│i │  yesterday."              │ │ id=20085 trace_id=1 msg="allocate a new session-0… │  │
│l │ Impact: DMZ only          │ │ id=20085 trace_id=1 msg="Denied by forward policy… │  │ ← every line focusable,
│  ├───────────────────────────┤ └─────────────────────────────────────────────────────┘  │   click = mark
│  │ TOPOLOGY                  │ ┌ Output block 4 ─ [Synthetic – verify on device ▾] ─┐  │
│  │  [PC1]──dmz──[FGT]──wan1──│ │ …                                                   │  │
│  │   10.1.1.10      ──(ISP)  │ └─────────────────────────────────────────────────────┘  │
│  │                [Server]   │                                                          │
│  ├───────────────────────────┤ FGT-LAB # diagnose debug enable█                         │ ← input, 1 line
│  │ GENERATE TRAFFIC          │ Marked: 1 line   [Clear marks]          [Confirm diagnosis]│
│  │ [▶ PC1→8.8.8.8 ICMP]      ├──────────────────────────────────────────────────────────┤
│  │ [▶ PC1→8.8.8.8 TCP/443]   │ PIPELINE  ▸ Hidden until you commit a diagnosis          │ ← collapsed 32px
│  ├───────────────────────────┤ (after solve:  Ingress ✓ › RPF ✓ › Route ✓ › [Policy ✕ DROP] › NAT – › Egress –)
│  │ HINTS          0/3 used   ├──────────────────────────────────────────────────────────┤
│  │ [1 Where to look]         │ [Decode 🔒] [My diagnosis] [Debrief 🔒]                  │ ← bottom tabs, 220px
│  │ [2 Which command] (locked)│ Root cause category: ( ) Routing ( ) RPF (•) Policy …    │   resizable splitter
│  │ [3 Which line]   (locked) │ Explanation: [_______________________________]           │
│  └───────────────────────────┴──────────────────────────────────────────────────────────┘
```

Layout:
- Left column 320px fixed (288px at 1024). Right column fluid. Bottom panel 220px default, drag splitter 120–420px, height remembered.
- Terminal scrolls on its own; the input row stays pinned. Each output block has a header with the command echo, provenance badge, and a copy button.
- Pipeline strip: one collapsed row before commit. Its content is not in the DOM until commit, so it cannot leak through view-source or a screen reader.
- At 1024px: the topology becomes a 160px-tall thumbnail with an "Expand" button that opens a dialog, the hints collapse into one "Hints (0/3)" disclosure, and the terminal keeps at least 600px.

Lock icons above are notation only. The UI uses SVG lock icons plus the text "locked".

### 3.2 Scenario picker

```
┌──┬──────────────────────────────────────────────────────────────────────────────┐
│  │ Scenarios                               [Search tickets…]                    │
│  ├──────────────┬────────────────────────────────────┬─────────────────────────┤
│  │ CATEGORY     │ ID      Ticket              Diff Status │ TKT-002 detail          │
│  │ ☐ Policy/NAT │ TKT-001 No route to branch   ●○○ Solved │ "Branch users can't     │
│  │ ☐ Routing    │>TKT-002 Admin can't SSH      ●○○ New    │  SSH to FGT dmz IP"     │
│  │ ☐ IPsec      │ TKT-003 RPF / asymmetric     ●●○ Tried  │ [topology thumb]        │
│  │ ☐ HA         │ TKT-006 Phase 1 down         ●●○ New    │ Est. 10–15 min          │
│  │ ☐ Auth       │ TKT-008 HA out of sync       ●●● New    │ Best: —                 │
│  │ STATUS       │ …                                       │ Mode [Guided|Solo|Intv] │
│  │ ☐ New ☐ Tried│                                         │ [Open ticket]           │
│  │ ☐ Solved     │                                         │                         │
└──┴──────────────┴─────────────────────────────────────────┴─────────────────────────┘
```
- The table is a real `<table>`; the list is navigated with arrow keys and Enter opens the detail.
- Difficulty uses filled dots plus text ("Difficulty 2 of 3") for screen readers.
- Status words, not colour alone.

### 3.3 Interview Mode (Workspace variant)

```
┌──┬────────────────────────────────────────────────────────────────────────────┐
│🔒│ TKT-006  Phase 1 down        INTERVIEW   ⏱ 07:42   [Abandon]              │
│  ├────────────────────────┬───────────────────────────────────────────────────┤
│  │ TICKET   (same)        │ (no sequence rail)                                │
│  │ TOPOLOGY (same)        │ terminal …                                        │
│  │ GENERATE TRAFFIC       │ FGT-LAB # █       ? and Tab are off in Interview   │
│  │ ASSISTS OFF            │ Marked: 2 lines                [Confirm diagnosis]│
│  │ Hints, help, decode    ├───────────────────────────────────────────────────┤
│  │ and Tab are disabled.  │ [My diagnosis] [Debrief 🔒]   (Decode tab absent) │
│  │                        │ Root cause …  Walk me through it (≥20 words) …    │
└──┴────────────────────────┴───────────────────────────────────────────────────┘
```
- The timer chip is neutral (text colour) until 2:00 left, then warning (amber plus "2 min left" text), and at 0:00 the run ends.
- `?` typed at the end of a command prints `% Help unavailable in Interview mode` as a dim system line.

### 3.4 Recall Quiz

```
┌──┬──────────────────────────────────────────────────────────────┐
│  │ Recall · Debug flow messages            Q 4 / 12   Box 2     │
│  ├──────────────────────────────────────────────────────────────┤
│  │ What does this line mean?                                    │
│  │ ┌──────────────────────────────────────────────────────────┐ │
│  │ │ msg="reverse path check fail, drop"   [From Fortinet docs]│ │
│  │ └──────────────────────────────────────────────────────────┘ │
│  │ (A) No firewall policy matched                               │
│  │ (B) No route back to the source via the ingress interface    │
│  │ (C) IPsec selector mismatch                                  │
│  │ (D) Traffic shaper drop                                      │
│  │                                       [Check answer]  (1–4, Enter) │
│  ├──────────────────────────────────────────────────────────────┤
│  │ after check: ✓ Correct / ✕ Incorrect — B. Source: community… │
│  │                                       [Next ▸]               │
└──┴──────────────────────────────────────────────────────────────┘
```

### 3.5 Debrief (bottom tab, expandable to full width)

```
┌ Debrief · TKT-001 · Guided · Solved in 6:12 · 1 hint ───────────────────────────────┐
│ ROOT CAUSE  Policy: no policy dmz→wan1 (implicit deny)       [From Fortinet docs]    │
│ ┌ Your sequence ──────────────────────┐ ┌ Expected sequence ───────────────────────┐ │
│ │ 1 debug flow filter addr ✓          │ │ 1 diagnose debug flow filter addr <ip>   │ │
│ │ 2 debug flow trace start 10 ✓       │ │ 2 … show iprope enable (optional)        │ │
│ │ 3 debug enable ✓                    │ │ 3 diagnose debug flow trace start 10     │ │
│ │ 4 (traffic) ✓                       │ │ 4 diagnose debug enable                  │ │
│ │ 5 debug reset ✕ missing disable     │ │ …                                        │ │
│ └─────────────────────────────────────┘ └──────────────────────────────────────────┘ │
│ RUBRIC  ☑ Correct root cause  ☑ Correct line  ☑ Filter before enable                 │
│         ☐ Cleanup complete (debug still enabled at Confirm)   ☑ ≤ 1 hint             │
│ KEY LINES  [line] → plain-English meaning + what normal looks like                    │
│ INTERVIEW ANSWER (model, ~60 words)   [Your answer side-by-side in Interview mode]    │
│ [Quiz these lines]  [Retry in Solo]  [Next ticket]                                    │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Interaction details

### 4.1 Command input and history
- Single-line input, always focused after any output render unless the user moved focus elsewhere.
- ↑/↓ cycle per-run history. Ctrl+R opens reverse search (Guided/Solo/Interview; history is the user's own input, so it is not an assist).
- History is kept per run and shown in the debrief; it is not carried between scenarios.
- Enter runs the command. Empty Enter prints a new prompt line. Ctrl+C stops a running "stream" (trace, sniffer) and prints `^C`.
- Command parser normalises whitespace, case and the common abbreviations FortiOS accepts in the dataset (`diag` → `diagnose`, `sys` → `system` only where the dataset shows both forms).
- Unknown command: `Unknown action 0` style error line, styled as error text with the prefix "error:" for screen readers. Exact FortiOS error wording is not in the dataset, so it is marked Synthetic (see Q1).

### 4.2 `?` help and Tab completion (Guided, Solo only)
- `?` at the end of a partial command prints the next-token options as a system block (from the dataset's `key_parameters`), without adding to history.
- Tab completes a unique prefix. With an ambiguous prefix, a second Tab lists the candidates (§8 ambiguous command).
- Interview: both are disabled, and pressing them prints the one-line notice once per run.

### 4.3 Marking output lines
- Every output line is a focusable row (`role="option"` inside a `role="listbox"` per block, `aria-multiselectable="true"`).
- Click or Space toggles the mark. Shift+click marks a range inside one block.
- Marked style is neutral: an accent left border, a "Marked" chip, and an aria-selected state. It never uses red or green, so marking does not leak anything.
- Up to 3 marked lines. A fourth attempt shows the inline note "Unmark a line first (max 3)".
- The counter "Marked: n lines" sits next to Confirm.

### 4.4 Confirm step
- Confirm is enabled when at least 1 line is marked and a root-cause category is chosen. In Interview the explanation (≥20 words) is also required.
- A disabled Confirm shows its reason as text: "Mark a line and choose a cause to confirm".
- The modal dialog repeats the marked lines verbatim, the category and the attempt count. Focus starts on **Keep investigating**, the safe default. Esc cancels.
- After Confirm: result announced through `aria-live="assertive"`, then pipeline reveal (solved) or wrong-answer feedback.

### 4.5 Root-cause categories
A fixed list, mapped to the scenarios: Routing (no route), RPF/asymmetric, Policy (no match/deny), NAT (wrong/missing), Local-in/admin access, IPsec phase 1, IPsec phase 2/selectors, HA sync, Authentication, FortiGuard/DNS. Each category maps to one pipeline stage (Policy → Policy; IPsec selector → Egress, labelled "Egress: IPsec"). HA, Auth and FortiGuard are outside the packet pipeline: in those scenarios the strip is replaced by a "Control plane" strip (see Q5).

### 4.6 Decode unlock rules
- Decode explains a marked or focused line (field meanings, normal vs abnormal) from the dataset's `how_to_read_it`.
- Guided: unlocked after the Read step is ticked (traffic generated and at least 1 trace line in view), but it decodes only fields, never "this is the drop". For a drop message, Decode shows a generic description of the message ("A forward-policy decision line") until Confirm.
- Solo: locked until the first Confirm (right or wrong).
- Interview: tab absent. Shown in the debrief only.
- A locked tab still receives focus. Its panel says why and when it unlocks.

### 4.7 Hint ladder
- Three rungs, unlocked in order: 1 *Where to look* (which stage or area), 2 *Which command* (the command name, no arguments), 3 *Which line* (the message to look for, without saying it is the root cause).
- Each rung is a button with "Hint 2 of 3: Which command (costs 1 rubric point)" in Solo; in Guided it is free but still counted.
- A rung unlocks after the previous one is used **and** at least 1 command has been run since. This stops rapid click-through.
- Used hints stay visible (expanded text) for the rest of the run. Hints are absent in Interview.

### 4.8 "Debug left on" warning
- The simulator tracks a state flag: debug is enabled while any `diagnose debug enable`, `trace start`, or `application <x> -1` is active and not followed by `diagnose debug disable`/`reset`.
- Triggers: pressing Confirm, leaving the workspace, or 60 s idle with debug on.
- UI: a non-blocking amber banner above the terminal, "Debug output is still enabled. On a real unit this keeps consuming CPU.", with **Insert cleanup commands** (types them into the input, does not run them) and **Dismiss**.
- The Clean up rubric item checks the state at run end, not whether the banner was seen.
- Warning text is always visible, and the colour is supported by an icon and the word "Warning".

### 4.9 Timer (Interview)
- Counts down from the setting value (5/10/15/20 min). It shows mm:ss and updates the screen-reader live region at 5 min, 2 min, 1 min, 30 s and 0 only, never every second.
- It pauses only if the window loses visibility for more than 30 s, and the pause is recorded in the debrief. Open question Q4.
- At 0: input is disabled, a dialog says "Time's up" with **Submit what I have** (uses current marks and text) and **End without answer**.

### 4.10 Generate traffic
- Buttons are defined per scenario, with source → destination and protocol in the label.
- While a trace or sniffer is armed, clicking streams the matching output into the terminal at a fixed pace (instant when reduced motion is on).
- If debug is not enabled or no filter is set, traffic still "flows", but the terminal prints nothing. In Guided only, an inline coach note says why ("No debug output: is debug enabled?"). In Solo/Interview it stays silent, as a real device would.

---

## 5. Component inventory and states

| Component | Default | Hover | Focus | Disabled | Selected | Error | Solved |
|---|---|---|---|---|---|---|---|
| **Terminal line** | text on surface, mono 13px | raised bg | 2px accent outline, inset | n/a (system lines not focusable) | accent left border 3px + "Marked" chip + aria-selected | error-coloured text + "error:" prefix (command errors only, never drops before commit) | if root cause: danger left border + "Root cause" tag + icon; other relevant lines: "Key line" tag, neutral |
| **Provenance badge** | small pill: icon + text ("Docs", "Adapted", "Synthetic") on raised bg | underline label | outline; Enter opens popover with source URL + note | — | popover open | — | — |
| **Hint button** | outline button, rung label + cost | raised bg | outline | dim + lock icon + "locked: run a command first" | "Used" check + text expanded below | — | — |
| **Mode switch** (segmented) | 3 segments | raised bg | outline on segment | Interview disabled until solved once: lock icon + tooltip text | accent fill + text-on-accent, aria-checked | — | — |
| **Topology node** | outlined box, name + IP | raised bg, cursor pointer | outline | greyed (device not in scope) | accent border (node details panel open) | — (no fault styling before commit) | failing hop shows danger badge "Drop here" + icon after commit |
| **Pipeline stage** | hidden pre-commit; after: neutral chip "✓ Route" | — | outline (each stage focusable, Enter → explanation) | "– NAT (not reached)" dim | — | danger fill, "✕ DROP" text, aria-label "Policy stage: packet dropped" | passed stages: success text + check icon |
| **Rubric checklist item** | checkbox-like row, label | — | outline | — | ☑ met (success icon + "Met") | ☐ missed (danger icon + "Missed" + reason) | — |

Additional components: sequence rail step, ticket card, tab (with lock state), confirm dialog, banner (warning), timer chip (neutral/warn/expired), quiz option (default/selected/correct/incorrect, always with text "Correct"/"Incorrect").

---

## 6. Visual direction

### 6.1 Colour tokens

Light study-platform shell with dark terminals (revised 2026-12-04, modelled on the layout of PingMyNetwork; no assets or branding copied). `styles.css` is authoritative. Terminal areas (`.term-wrap`, `.lab-console`, `.term-input-row`, `.decode-line`) re-scope the same token names.

| Token | Shell | Terminal | Use |
|---|---|---|---|
| `--bg` | #F7F8FC | #0D1117 | page background |
| `--surface` | #FFFFFF | #161B22 | cards, panels, navigation |
| `--text` | #2F3446 | #E6EDF3 | body, terminal output |
| `--text-muted` | #566078 | #9BA7B4 | labels, secondary |
| `--accent` | #2459E0 | #6FB0FF | focus, selection, primary buttons, links |
| `--danger` | #B42318 | #FF7B72 | drops, errors, missed rubric only |
| `--success` | #126633 | #56D364 | solved, passed stages, met rubric only |
| `--warn` | #855000 | #E3B341 | debug-left-on, timer < 2 min |

On 2026-12-04 a browser check found every text token at 4.5:1 or better on `--bg`, `--surface`, `--raised` and `--marked`, in both scopes. `--divider` is never the only boundary of an interactive element.

Topology diagrams (`js/topology.js`) tint network zones green, orange, purple and teal by position only. A drop or fault is marked after commit with a thick outline and a text badge.

Rules: one accent (blue). Red and green appear only for drop/error and success; the green difficulty bars and progress meter are the exception, and each has a text label. Nothing before commit uses red or green except real command errors.

### 6.2 Typography
- UI: Poppins when installed, else Fira Sans or Segoe UI. Terminal and code: Fira Code (ligatures **off** in the terminal so `->` and `!=` render as typed).
- Offline: bundle WOFF2 files locally. Fallback stack: `ui-monospace, Consolas, "Cascadia Mono", monospace` and `system-ui, "Segoe UI", sans-serif`.
- Scale (px / line-height): 12/16 caption-badge · 13/20 terminal · 14/20 UI body (dense) · 16/24 reading text (decode, debrief prose, ticket) · 18/26 section titles · 22/28 page title. A setting offers terminal 13/14/15.
- Prose blocks max 72ch.

### 6.3 Spacing and shape
- 4px base grid: 4, 8, 12, 16, 24, 32. Panels padded 16; dense lists 8 vertical.
- Radius 8 (controls), 12 (panels), 14–16 (tiles, hero). One soft card shadow; popovers and dialogs sit higher.
- Motion: 150–200 ms colour/opacity only. The pipeline reveal is a 200 ms fade per stage, sequential. With reduced motion, everything is instant.
- z-index scale: 10 sticky header · 20 banner · 30 popover · 50 dialog.

### 6.4 Icons
Inline SVG set (Lucide-style, bundled): check, x, lock, alert-triangle, info, play, terminal, eye-off. No emoji in the UI. The wireframes use emoji only as notation.

---

## 7. Accessibility

- **Keyboard-only**: every action has a key path. Global shortcuts (shown in Settings): `Ctrl+K` focus terminal input, `Ctrl+1/2/3` bottom tabs, `Ctrl+Shift+M` jump to output to mark, `Ctrl+Enter` open Confirm, `F6` cycle regions (Left panel → Terminal output → Input → Bottom tabs → Header). Shortcuts avoid browser-reserved keys and are disabled while a text field other than the terminal has focus.
- **Focus order in Workspace**: Skip link "Skip to terminal" → header (mode, timer, abandon) → ticket → topology nodes → traffic buttons → hints → sequence rail → output blocks (each a listbox; arrow keys move between lines, Tab leaves the block) → input → mark counter / Confirm → pipeline (after solve) → bottom tabs → tab panel.
- **Screen-reader labels**:
  - Output region `role="log"`, `aria-live="polite"`, with a 10-line batch announcement ("Trace output, 6 new lines") instead of reading every line during streams.
  - Each line: `aria-label="Line 3 of block 4: msg equals Denied by forward policy check"` (punctuation spelled out for `=`).
  - Provenance badge: `aria-label="Source: From Fortinet docs. Press Enter for details."`
  - Pipeline before commit: one status line, "Packet pipeline hidden until you confirm a diagnosis." After: an ordered list announcing each stage's state.
  - Timer: `role="timer"` with throttled updates (§4.9).
- **No colour-only meaning**: marked/solved/error/drop/met/missed all carry icon + text. Difficulty uses dots + text.
- Visible focus: a 2px accent outline with 2px offset on every focusable element, never removed.
- Respect `prefers-reduced-motion` and `prefers-contrast: more` (raise `--text-muted` to `--text`, dividers to control-border).
- Zoom: layout holds to 200% at 1280 (reflows to the 1024 layout). The terminal wraps long lines with a visible wrap marker instead of horizontal scroll, and a setting allows no-wrap.

---

## 8. Empty, loading, error and edge states

| State | Where | Design |
|---|---|---|
| No progress yet | Home, Progress | Short message + single CTA "Start first ticket (Guided)". Progress shows the skill table with "—" and "No runs yet". |
| No due quiz items | Home, Quiz | "Nothing due. Practise a set anyway?" + set list. |
| Loading scenario | Workspace | Data is local, so skip skeletons. Show a 1-line "Loading TKT-004…" only if it takes over 300 ms. If the JSON fails to parse: error panel with file name and "Return to scenarios". |
| Storage unavailable / blocked | App start | Banner: "Progress can't be saved in this browser (storage blocked). You can still practise; use Export before closing." App works in-memory. |
| Corrupt saved progress | App start | Dialog: "Saved progress is unreadable." Options: Export raw (for recovery), Reset. Never auto-delete. |
| Wrong root cause | Workspace | §1.4. Neutral feedback, attempt counter, no reveal. Marked lines stay marked so the user can adjust. |
| Expired timer | Interview | §4.9 dialog. The run is recorded as "Time expired" with whatever was submitted. |
| Ambiguous command | Terminal | `diag sys se` → error-style line "Ambiguous command: se → session, session6, sesmon…" (Guided/Solo list the candidates; Interview prints only "Ambiguous command"). Marked Synthetic. |
| Command not in scenario data | Terminal | If the command is real in the dataset but has no scenario output, print "(no output simulated for this command in this ticket)" as a system line. This keeps it from looking like a device error. |
| Dataset gap ("not found") | Decode, Reference | Card shows "No verified sample available" + source link; never invents output. |
| Debug never enabled | Generate traffic | §4.10. |
| Abandon run | Header | Confirm: "Abandon this run? It will be saved as Abandoned." |
| Reveal used | Debrief | Banner "Solved with reveal" + rubric item "Diagnosed without reveal: Missed". |
| Window below 1024px | Any | Full-screen note: "Lab needs at least 1024px width." No mobile layout. |

---

## 9. Open questions and risks

### Open questions
1. **Q1 Synthetic CLI errors.** FortiOS wording for unknown/ambiguous commands is not in the dataset. Should these lines be labelled Synthetic, or should I source them later?
2. **Q2 Provenance tiers.** The dataset mixes docs.fortinet.com and Fortinet staff community KB articles. Should both count as "From Fortinet docs", or should "Fortinet KB" be a fourth badge? The recommendation is a fourth badge, so the label stays honest.
3. **Q3 Interview gate.** Lock Interview until a scenario is solved once, or allow cold Interview runs?
4. **Q4 Timer pause.** Should the timer pause when the tab is hidden? A real interview wouldn't, but a pause avoids penalising interruptions at home.
5. **Q5 Non-packet scenarios.** HA, LDAP and FortiGuard faults don't fit Ingress→Egress. Is a separate "Control plane" strip fine, or should those scenarios have no strip?
6. **Q6 Interview answer scoring.** Self-assessment against the model answer, or keyword matching? Keyword matching is cheap but easy to game. The recommendation is self-assessment plus a keyword checklist shown afterwards.
7. **Q7 Multi-line root cause.** Allow up to 3 marked lines (as designed), or require exactly 1? Some faults, such as phase 2 mismatch, show across several lines.

### Risks
| Risk | Impact | Mitigation |
|---|---|---|
| Answer leakage through DOM/CSS (classes like `.drop` present before commit, pipeline in markup) | Defeats the core principle | Root-cause metadata is kept in JS memory only and pipeline markup is rendered after commit. Lines never carry answer-revealing classes. |
| Learning wrong output from Synthetic content | Bad habits on real devices | Mandatory badge on every block; Synthetic blocks get a "verify on device" note in the debrief. The dataset's "not found" items stay visible as gaps. |
| Version drift (7.4.4 `sdwan service4`, 7.4.1 IKE filter syntax) | Commands fail on the user's real box | Scenario metadata states the FortiOS version. The parser accepts both forms and Decode explains the version difference. |
| Parser too strict/lenient | Frustration, or false confidence | Accept the documented abbreviations only. Log unmatched input to a local "misses" list for later scenario tuning. |
| Dense UI at 1024px | Cramped terminal | Collapse the left panel to a thumbnail plus disclosures and keep the terminal at least 600px. |
| localStorage loss (browser cleanup) | Progress lost | Export reminder after every 5 runs, and a one-click export. |
| Fonts unavailable offline | Layout shift | Bundle WOFF2 and use a system fallback stack with similar metrics. |
| Screen-reader flood from streaming output | Unusable for SR users | Batched polite announcements and a "pause stream" key (Ctrl+C). |
