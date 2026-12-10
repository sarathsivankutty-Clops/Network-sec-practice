# ADR-0003: Local server with SQLite

**Status:** Accepted
**Date:** 2026-12-10
**Deciders:** Project owner

## Context

The app is static files opened from `file://`, with no dependencies and progress in `localStorage`. The owner wants a proper app with a frontend, a backend and a database if needed, kept simple, for one user.

New pressures: command lists for five CLIs (about 25,000 entries), a stateful multi-device network model (ADR-0002), and scenario answers that currently sit in files the browser loads.

## Decision

A small local server, with no framework and no third-party packages:

```
browser (existing HTML/CSS/JS)  --HTTP/JSON on 127.0.0.1-->  server.js (node:http)
                                                              engines + command trees + scenarios (files)
                                                              data.db (node:sqlite): progress only
```

- **Frontend:** stays plain HTML, CSS and JS. The approved Network Lab design is built on it.
- **Backend:** `node server.js`, using `node:http`. It serves the static files and a JSON API. Engines are already CommonJS, so they run on the server unchanged.
- **Database:** one SQLite file through `node:sqlite` (built into Node; works on the installed v26.13.0). It holds what the user produces: runs, answers, quiz boxes, settings.
- **Content** (scenarios, command trees, questions) stays in files, where it can be edited and diffed.
- **Start:** `npm start`, then open `http://127.0.0.1:<port>`.
- **Safety:** listen on 127.0.0.1 only and reject other `Host` headers. No accounts.

### Rules for reliability, accuracy and growth

Commands and scenarios will keep being added, so:

1. **Content is data.** A topology or scenario is one JSON file. Adding one needs no code change and no edited test list.
2. **A topology is healthy; a scenario is a set of faults on it.** Output and checks come from the resulting model, never from per-scenario text.
3. **Every scenario proves itself.** One test runs over every file: the healthy topology passes the checks, the faults make at least one fail, the stated solution typed through the real CLI makes all pass, and no pre-commit text contains the answer.
4. **Bad content fails loudly.** Files are validated on load; an unknown device, interface or field is an error, never ignored.
5. **Command lists are generated** from committed sources by committed scripts. Behaviour is added in code beside them, never by editing the generated file.
6. **Output has provenance.** A handler has a sourced sample (golden file) or its output is marked as an approximation. A command without a handler says it is not simulated.
7. **The folder becomes a git repository**, so any change can be compared and undone.

### API sketch

| Request | Purpose |
|---|---|
| `POST /api/sessions` `{scenarioId, mode}` | Start a network lab run |
| `POST /api/sessions/:id/command` `{device, input}` | Run a command, `?` or Tab |
| `POST /api/sessions/:id/check` | Test the fix |
| `POST /api/sessions/:id/diagnosis` | Submit the diagnosis |
| `GET`/`PUT /api/progress` | Progress, export and import |

Sessions live in server memory. A restart ends the current run.

## Migration

1. Add the server. It only serves the existing files, so nothing changes in behaviour.
2. Build the Network Lab server-side from the start.
3. Move progress from `localStorage` to SQLite, importing existing progress once.
4. Move tickets, labs and exam to the server only if there is a reason to.

## Options considered

### Option A: Stay static

| Dimension | Assessment |
|---|---|
| Complexity | Low |
| Cost | None now |
| Scalability | Every command tree and answer loads into the browser |
| Team familiarity | Current |

**Pros:** double-click to run; nothing to keep running.
**Cons:** progress lives in one browser profile; answers are readable in the page; large data files slow the load.

### Option B: Node server and SQLite, no dependencies (chosen)

| Dimension | Assessment |
|---|---|
| Complexity | Low to medium |
| Cost | A server to start |
| Scalability | Enough for one user and far beyond |
| Team familiarity | Same language, same engines |

**Pros:** progress in a file you can back up; answers stay on the server; no rewrite.
**Cons:** no longer a double-click app.

### Option C: React, Express, PostgreSQL, Docker

| Dimension | Assessment |
|---|---|
| Complexity | High |
| Cost | Rewrite of about 6,000 lines, dependency updates, a database service |
| Scalability | Built for many users, which this has not |
| Team familiarity | New stack |

**Pros:** conventional production stack.
**Cons:** large effort with no benefit to a single user.

## Trade-off analysis

A would also work: no requirement forces a server. B is chosen because the owner asked for a backend, the network model and large command trees fit better there, and it costs little. C pays for problems this app does not have.

## Consequences

- Easier: large command data, keeping answers out of the browser, backing up progress.
- Harder: running requires `npm start`; browser tests need the server.
- The `file://` constraint in `CLAUDE.md` is removed when this ADR is accepted.
- Revisit if the app is ever shared with others: authentication and per-user data.

## Action items

1. [ ] `server.js`: static files and health check, with a test.
2. [ ] Point Playwright at the server.
3. [ ] Session API, then the Network Lab.
4. [ ] SQLite progress with one-time import.
5. [ ] Update `CLAUDE.md` and `docs/ui-contract.md`.
