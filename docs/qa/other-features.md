# Exam, quiz, progress, reference, settings, modes, layout

## Exam (mock, 60 questions)

Observed mix: 47 single, 8 multi (choose 2), 4 matching, 1 ordering. Timer 100:00 counted down. Counter "N of 60" and "X of 60 answered" correct. Flag for review works (⚑), review grid marks unanswered with "—". Submit with unanswered shows "Submit with unanswered questions?" with Keep working / Submit. Results: pass/fail banner, score, practice mark note, per-domain table, every question listed with your answer, correct answer, explanation, domain, source link.

Findings:
- Last question has no Next button (by design); "Review and submit" is the way out.
- Score here (12/60) came from always picking the first option, not a bug.
- Result screen shows `0:26 used` while the timer was at 99:44 elapsed 0:16 to 0:26, consistent.

## Quiz

Six sets: Mixed (65), Debug flow messages (6), Session & NAT (3), IPsec (3), Cleanup (3), Missed exam questions (39). Answer, check, next, end screen with score and "Retry missed" / "Back to sets" all work. Boxes (Leitner) shown per question.

Findings:
- End screen lists missed questions by stem only. Four debug-flow items share the stem "What does this debug flow message mean?", so the learner cannot tell which message. Show the message text or the correct answer.
- Mixed set ran 40 questions in my loop and stopped (my guard limit, not the app).
- "Missed exam questions" set holds 39 items; it appears to cover only single-answer questions (not verified in code).

## Progress

Table of all 12 tickets with status, best mode, runs, hints, cleanup ratio, best interview time. Skill by category, Habits (13 of 43 runs ended with debug on, 14 enabled debug before a filter), Most-missed commands. Export, Import, Reset buttons present (export/import covered by Playwright spec). Reset not clicked.

Finding: "Most-missed commands" lists `show firewall policy 4` and `show firewall policy` as separate rows. Normalise the key.

## Reference

48 commands, 10 version differences, 10 cleanup entries, 7 debug-flow drop messages. Search filters live with "N of M" counters. `zzzz` returns 0 everywhere.

Findings:
- Dataset has no entries for `diagnose ip proute match`, `diagnose firewall iprope lookup`, `get hardware nic`, yet those are core troubleshooting commands (also unsupported in the CLI, see `cli-gaps.md`). CLAUDE.md forbids inventing output, so entries need a docs source first.
- Search for `ARP` finds 3 commands but `Debug flow drop messages` 0; fine.

## Settings

Interview timer (5/10/15/20 min), terminal font (13/14/15), require-solve-before-Interview, wrap lines, reduce motion, keyboard shortcut list, Done. All controls present. Not tested: persistence across reload, effect of each toggle.

## Modes

- Solo: no sequence tracker, hints available per rules.
- Interview: rules dialog, 10:00 timer ticking (10:00 to 09:58 in 2 s), no `?` help ("Help and Tab completion are unavailable in Interview mode."), Tab does not complete, no Hint buttons, rail locked except Settings, Leave dialog "Abandon and leave", one confirm, wrong answer shows model answer, debrief tab unlocks only after.
- Abandon dialog when starting a ticket while another run is open: "Keep current run" / "Abandon and start" works.

Finding: Interview mode keeps the debug-flow commands usable but the terminal still echoes `FGT-CORE # ?` as a command line before the refusal; harmless.

## Layout

- 1280x800 and 1024x768: no horizontal scroll, no overflow. Terminal is short at 1024x768 (about 11 lines).
- 900px: whole app replaced by "The lab needs a window at least 1024px wide. Widen the window or zoom out to continue." Works as documented.

## Not covered

Keyboard-only walkthrough (F6, Ctrl+K, Ctrl+Shift+M, Space marking), screen-reader checks, reload persistence, Import with a bad file, Reset, Home page, lab diagrams visual review.
