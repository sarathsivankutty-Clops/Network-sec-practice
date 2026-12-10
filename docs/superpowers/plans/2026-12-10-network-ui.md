# Network Lab UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The approved Network Lab screen, working against the server, with progress saved in SQLite.

**Architecture:** New view files in `js/` render from the session API of plan 1. The browser holds only what the API returns.

**Tech Stack:** Plain HTML/CSS/JS, `node:sqlite`, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-network-lab-ui-design.md`. Visual reference: `docs/mockups/network-lab.html` (copy its markup and CSS; its data and logic are throwaway).

## Global Constraints

- New view files are `window.FGT<Name>View(ui)`, tagged in `index.html` before `js/app.js`, listing every `app.js` helper they use.
- Existing tokens from `styles.css`; new classes start with `nl-`; minimum width 1024px.
- Nothing shows which device is faulty before the diagnosis: no colour, order or default.
- Server text is inserted with `textContent`, never `innerHTML`.
- Tickets, labs and exam keep working from `file://`.

## Review Focus

- `index.html` opened from `file://`: Network Lab says to run `npm start`; every other view works.
- Server stopped or restarted mid-run: a clear message and a "Start again" button, not a dead terminal.
- Enter pressed twice before the reply arrives: commands run once each, output in order.
- Switching device while a reply is pending: output lands in the device that sent it.
- Text selected for copying in a terminal is not turned into evidence or lose focus.

---

### Task 1: API client and picker
**Files:** Create `js/app-netlab.js`, `e2e/netlab.spec.cjs`. Modify `index.html`, `js/app.js` (rail item "Network Lab" after Labs), `playwright.config.cjs` (`webServer: npm start`).
**Produces:** `api(method, path, body): Promise<object>` throwing `Error` with the server message; `FGTNetLabView(ui)` returning `{ renderPicker(), openRun(sessionId, view) }`.
- [ ] Test: over HTTP the rail shows Network Lab and the picker lists `E04` with title and level; over `file://` the view contains `npm start`.
- [ ] Fail, implement, pass, commit.

### Task 2: Workspace, map and tabs
**Files:** Create `js/app-netlab-map.js`. Modify `js/app-netlab.js`, `styles.css`.
**Consumes:** `view.devices`, `view.links`.
**Produces:** `drawMap(svg, view, activeName, onOpen)`; run state `{ sessionId, view, open: string[], active, logs: {}, history: {} }`.
- [ ] Test: clicking `CORE-SW1` opens its tab; Enter on a focused node does the same; `Alt+1` switches back; `Alt+T` hides the map; at 1024px the map starts hidden; hover shows addresses.
- [ ] Fail, implement, pass, commit.

### Task 3: Real-looking console
**Files:** Create `js/app-netlab-console.js`.
**Consumes:** `POST command|help|complete`.
**Produces:** `renderConsole(host, run, onLine)`; `onLine(device, text)` fires when an output line is clicked.
- [ ] Test: `ipconfig` on `PC-HR` prints a `169.254.` line; `sh ip int br` works on `CORE-SW1`; `?` answers at once on IOS and keeps the typed text; Tab completes; Up recalls; Ctrl+C prints `^C`; `cls`/`clear` empties; the prompt follows configuration mode; per-OS `data-os` styling is set; an approximate block is labelled "approximate".
- [ ] Fail, implement, pass, commit.

### Task 4: Questions, evidence, diagnosis, fix
**Files:** Modify `js/app-netlab.js`.
- [ ] Test the full run: answer q1 (guided shows correct or not, never the answer); keep an evidence line; confirm is refused without device, category and evidence; wrong diagnosis shows attempts left; type the E04 solution; **Check fix** lists all pass; the debrief appears; **Reset network** asks first and restores the fault; leaving mid-run asks first.
- [ ] Fail, implement, pass, commit.

### Task 5: Progress in SQLite
**Files:** Create `server/store.js`, `tests/net/store.cjs`. Modify `server/server.js`, `js/storage.js` callers in `js/app.js`, `js/app-progress.js`.
**Produces:** `createStore(path)` returning `{ recordRun({scenarioId, mode, solved, attempts, seconds}), runs(), putBackup(json), getBackup() }`; `GET /api/runs`; `GET|PUT /api/backup`.
- [ ] Test (with `':memory:'`): a recorded run is returned; a backup round-trips; invalid JSON is rejected with 400; data survives reopening a temporary file.
- [ ] `localStorage` stays the live store for tickets and is mirrored to `/api/backup` when a server is present; an empty browser restores from it. A non-empty browser is never overwritten.
- [ ] Browser test: a solved E04 appears on the Progress page. Update `CLAUDE.md` and `docs/ui-contract.md`. Commit.
