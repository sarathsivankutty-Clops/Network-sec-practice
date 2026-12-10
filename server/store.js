'use strict';

// Progress only: scenario content stays in files. One backup of the browser's
// progress is kept per day, so a bad overwrite does not lose earlier days.

const { DatabaseSync } = require('node:sqlite');

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS runs (
    id INTEGER PRIMARY KEY, scenario_id TEXT NOT NULL, mode TEXT NOT NULL,
    solved INTEGER NOT NULL, attempts INTEGER NOT NULL, seconds INTEGER NOT NULL, at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS backups (day TEXT PRIMARY KEY, data TEXT NOT NULL);
`;

function assertProgress(json) {
  let parsed = null;
  try {
    parsed = JSON.parse(json);
  } catch {
    // reported below
  }
  if (!parsed || !Array.isArray(parsed.runs)) throw Object.assign(new Error('not a progress file'), { status: 400 });
}

function createStore(path) {
  const db = new DatabaseSync(path);
  db.exec(SCHEMA);

  function recordRun({ scenarioId, mode, solved, attempts, seconds }) {
    db.prepare('INSERT INTO runs (scenario_id, mode, solved, attempts, seconds, at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(scenarioId, mode, solved ? 1 : 0, attempts, seconds, new Date().toISOString());
  }

  const runs = () => db.prepare('SELECT * FROM runs ORDER BY id DESC').all().map((r) => ({
    scenarioId: r.scenario_id, mode: r.mode, solved: Boolean(r.solved), attempts: r.attempts, seconds: r.seconds, at: r.at,
  }));

  const deleteRuns = () => { db.prepare('DELETE FROM runs').run(); };

  function putBackup(json, day = new Date().toISOString().slice(0, 10)) {
    assertProgress(json);
    db.prepare('INSERT INTO backups (day, data) VALUES (?, ?) ON CONFLICT(day) DO UPDATE SET data = excluded.data').run(day, json);
  }

  const getBackup = () => db.prepare('SELECT data FROM backups ORDER BY day DESC LIMIT 1').get()?.data ?? null;
  const backupDays = () => db.prepare('SELECT day FROM backups ORDER BY day DESC').all().map((r) => r.day);

  return { recordRun, runs, deleteRuns, putBackup, getBackup, backupDays, close: () => db.close() };
}

module.exports = { createStore };
