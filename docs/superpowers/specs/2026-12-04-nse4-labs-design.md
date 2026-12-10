# Design and plan: NSE 4 (FortiOS 8.0) practice lab

Date: 2026-12-04. Status: **approved; phases 1 to 5 implemented**. Simulator behaviour is not yet checked against a real FortiOS 8.0 device. Research base: `docs/nse4-fos80-context.md` and `.firecrawl/fos80/`.

## 1. Intent

Practise and prepare for the NSE 4 FortiOS 8.0 Administrator exam in one offline app, with hands-on CLI labs in the style of PingMyNetwork. All three parts are required:

1. Exam simulator with a question bank.
2. Troubleshooting tickets for the blueprint domains that have none.
3. Configure-and-verify CLI labs.

**Goals:** every blueprint domain has questions, and every domain where the CLI is meaningful has hands-on practice. A learner can configure, check the work, and see why a check failed.

**Non-goals:** accounts, servers, a GUI replica of FortiOS, a free-form topology sandbox, 3D views, lessons or video, a packet-accurate data plane.

**Anti-goals:** invented FortiOS output presented as real; exam dump questions; answers that leak before the learner commits.

## 2. Constraints

Unchanged from `CLAUDE.md`: runs from `file://`, no `fetch()`, no ES modules, no CDN, no dependencies or build step. Modules are IIFEs that set both `window` and `module.exports`. Output blocks carry a provenance tier. Dataset entries need a source URL; gaps are marked "not found".

## 3. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| A. Extend this app: add a configuration engine and an exam engine beside the troubleshooting engine; content stays as data files | Reuses parser habits, UI shell, storage and quiz. Behaviour is simulated only as far as each lab defines it | **Chosen** |
| B. Drive a real FortiGate VM | Real output, but the free licence allows 3 interfaces, 3 policies and 3 routes, has no FortiGuard, and the app stops being offline | Optional companion only |
| C. Rewrite with a general FortiOS data-plane simulator | Closest to a real device, far larger, and wrong behaviour would be hard to detect | Rejected |

## 4. Design

### 4.1 Configure-and-verify labs

**Config engine** (`js/config-engine.js`, new, pure):

- State is a plain object tree: single objects (`system ha`) and tables (`firewall policy`) with entries, including nested tables (`system sdwan` > `members`).
- Commands: `config`, `edit` (including `edit 0` for the next free ID), `set`, `unset`, `append`, `delete`, `move` (policy order), `next`, `end`, `abort`, `show`, `get`, `?`, Tab, and abbreviations.
- Changes commit on `next` or `end`; `abort` discards them.
- The prompt follows context: `FGT # `, `FGT (policy) # `, `FGT (4) # `.
- A schema (`data/config-schema.js`) lists only the paths and fields the labs use, with type, allowed values and default. Anything else returns the FortiOS error form `Command parse error before '<token>'` / `Command fail. Return code -61`, plus a coach note that the lab does not model it, so a valid but unmodelled command is not mistaken for a wrong one.

**Lab data** (`labs/<id>.js`, one object per lab):

```js
{ id, title, domain, difficulty, objective, topology, requirements: [text],
  initialConfig,                     // CLI script replayed at start
  checks: [{ id, label, path, match, expect }],
  verify: [{ command, needs: [checkId], pass, fail, provenance, sourceUrl }],
  hints: [text], solution }          // solution is a CLI script
```

**Lab flow:** read the objective and topology, type CLI, run verify commands (`diagnose`, `get`, `execute ping`) whose output depends on which checks currently pass, press **Check my work**, see pass or fail per requirement, then view the solution after passing or after giving up. The app grades the state itself, so no validation flag is copied around.

**Spoiler rule:** `checks`, `verify.pass` and `solution` are read only through the lab session, never by the UI.

**Test for every lab:** the initial config fails at least one check, and replaying `solution` passes all checks.

### 4.2 Exam simulator

- `js/exam-engine.js` (new) with question files `exam/<domain>.js`.
- Types: single choice, multiple choice, matching and ordering. Matching and ordering support drag-and-drop and have a keyboard-operable select control.
- Scoring: all or nothing per question, no negative marking, 100 minute timer, flag and review, per-domain score report, wrong answers feed the existing Leitner quiz boxes.
- Full mock: 60 questions drawn as deployment 18, content inspection 16, firewall and authentication 14, routing 6, VPN 6. Domain drills are also available.
- Fortinet publishes no passing score, so the app shows a practice threshold (default 70%, adjustable) and labels it as not Fortinet's.
- Bank target: 150 original questions (45 / 41 / 34 / 15 / 15), each with explanation, domain, blueprint task and source URL. Questions are written from cited documents, never copied from dumps or course material.

### 4.3 Troubleshooting tickets

They reuse the current scenario format and engine. New tickets:

| Ticket | Domain | Output source available |
|---|---|---|
| Conserve mode dropping new sessions | Deployment | Doc samples |
| HA cluster out of sync | Deployment | Doc samples |
| SD-WAN member dead, wrong link used | Routing | Doc samples |
| IPsec phase 1 mismatch | VPN | Doc samples |
| VIP published but unreachable | Firewall | Partial; sniffer and debug flow |
| LDAP or FSSO user not matching policy | Authentication | **Not yet found** |
| HTTPS certificate warning under deep inspection | Content | **Not yet found** |
| Web filter blocks the wrong category | Content | **Not yet found** |

A ticket ships only when its key output lines are sourced, or are clearly tiered `synthetic`. The engine needs two changes: more root-cause categories, and a debrief pipeline that is optional for non-packet problems (HA, conserve mode).

### 4.4 UI and storage

- Two new rail items, **Labs** and **Exam**, in new files `js/app-labs.js` and `js/app-exam.js`. `js/app.js` is already about 2000 lines, so it only gains the view registry and shared helpers.
- Storage adds lab results and exam attempts to the existing `fgt_lab_state_v1` object, keeping old saved data readable and included in export and import.
- The UX rules in `docs/lab-ui-ux-plan.md` apply (keyboard access, colour tokens, 1024px minimum).

### 4.5 Move to FortiOS 8.0

New content states 8.0. The four existing tickets and the 48-command dataset keep their 7.4 label until each is checked against 8.0 sources; version-drift tips in `js/cli-tree.js` are updated at the same time.

## 5. Plan

Each phase ends usable, with `node tests/verify-engine.cjs` and the new tests passing and a browser check from `file://`. Phases are planned in detail one at a time.

| Phase | Delivers | Done when |
|---|---|---|
| 1. Lab core | Config engine, lab session, Labs view, 2 labs: firewall policy with SNAT IP pool; static routes with redundancy | Both labs solvable by hand; solution replay test passes |
| 2. Core labs | VIP port forwarding; SD-WAN members, health check and rule; HA active-passive; IPsec site-to-site; initial setup (interfaces, admin access, DHCP) | 7 labs, every routing, VPN and NAT task covered |
| 3. Exam simulator | Exam engine, Exam view, 150 questions | A full weighted mock runs end to end; every question has a source |
| 4. Tickets | 8 tickets above, 8.0 labelling | Every domain has at least one ticket |
| 5. Remaining labs | LDAP/RADIUS and user groups; web filter; antivirus; IPS and application control; SSL inspection; logging to FortiAnalyzer; redundant IPsec; conserve mode tuning | About 15 labs; every CLI-meaningful blueprint task has practice |

Order reason: configuration labs were the main ask and carry the most technical risk, so they come first. If the exam date is close, move phase 3 to the front; it depends on nothing else.

FortiSASE, public cloud and FortiAI topics get exam questions only, because there is no FortiGate CLI practice to simulate for them from the sources found.

## 6. Source work still needed

- CLI reference pages for `config vpn ipsec phase1-interface` / `phase2-interface`, `firewall ippool`, `firewall policy`, security profiles, `user ldap`, `user group`, `log fortianalyzer`.
- Real output samples for authentication, FSSO and UTM debugging.
- FortiSASE, AWS, Azure and FortiAI documents for questions.

Captured since the research file was written: SD-WAN CLI setup, HA active-passive setup, VIPs, destination NAT, dynamic SNAT, CLI error codes, web filter and IPS profile pages (mostly GUI), RADIUS, LDAP (mostly GUI).

## 7. Risks

- Verify output in labs is often assembled by the simulator. It must be tiered `synthetic` unless it matches a sourced sample.
- The simulator accepts only modelled fields. A learner may meet more options on a real device.
- Writing 150 sourced questions is the largest content effort, and no official sample questions have been read to calibrate style or difficulty.

## 8. Left to the builder

Exact schema contents, file names for content, UI layout within the existing UX rules, and the internal matcher format for checks.
