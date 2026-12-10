'use strict';

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { test, done } = require('../harness.cjs');
const { createStore } = require('../../server/store.js');

const run = { scenarioId: 'e04', mode: 'guided', solved: true, attempts: 2, seconds: 61 };
const backup = '{"version":1,"runs":[{"a":1}]}';

test('a recorded run is returned, newest first', () => {
  const store = createStore(':memory:');
  store.recordRun(run);
  store.recordRun({ ...run, solved: false });
  const [latest, first] = store.runs();
  assert.strictEqual(latest.solved, false);
  const { at, ...rest } = first;
  assert.deepStrictEqual(rest, run);
  assert(!Number.isNaN(Date.parse(at)));
});

test('a backup round-trips and the last one wins', () => {
  const store = createStore(':memory:');
  assert.strictEqual(store.getBackup(), null);
  store.putBackup('{"runs":[]}');
  store.putBackup(backup);
  assert.strictEqual(store.getBackup(), backup);
});

test('an earlier day is kept when a later one overwrites', () => {
  const store = createStore(':memory:');
  store.putBackup(backup, '2026-01-01');
  store.putBackup('{"runs":[]}', '2026-01-02');
  assert.deepStrictEqual(store.backupDays(), ['2026-01-02', '2026-01-01']);
});

test('only progress files are accepted', () => {
  const store = createStore(':memory:');
  assert.throws(() => store.putBackup('{'), /progress/);
  assert.throws(() => store.putBackup('{"runs":5}'), /progress/);
  assert.strictEqual(store.getBackup(), null);
});

test('data survives reopening the file', () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'fgt-store-'));
  const file = path.join(folder, 'progress.db');
  const first = createStore(file);
  first.recordRun(run);
  first.putBackup(backup);
  first.close();
  const again = createStore(file);
  assert.strictEqual(again.runs().length, 1);
  assert.strictEqual(again.getBackup(), backup);
  again.close();
  fs.rmSync(folder, { recursive: true, force: true });
});

done();
