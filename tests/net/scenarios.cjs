'use strict';

// Every scenario in content/scenarios is covered without editing this file.

const assert = require('assert');
const { test, done } = require('../harness.cjs');
const { listScenarios, loadScenario, loadTopology } = require('../../core/content.js');
const { createNetwork } = require('../../core/net-sim.js');
const { createSession } = require('../../core/session.js');

const solve = (session, scenario) => scenario.solution
  .forEach((step) => step.commands.forEach((c) => session.run(step.device, c)));

for (const id of listScenarios()) {
  const scenario = loadScenario(id);
  const topology = loadTopology(scenario.topology);

  test(`${id}: healthy topology passes`, () => {
    scenario.checks.forEach((c) => assert(createNetwork(topology, []).check(c), JSON.stringify(c)));
  });
  test(`${id}: faults break something`, () => assert(!createSession(id).check().passed));
  test(`${id}: the solution fixes it`, () => {
    const session = createSession(id);
    solve(session, scenario);
    assert(session.check().passed);
  });
  test(`${id}: nothing reveals the answer`, () => {
    const view = JSON.stringify(createSession(id).view());
    ['"answer"', '"faults"', '"solution"', '"diagnosis"', '"checks"'].forEach((k) => assert(!view.includes(k), k));
  });
}

test('two sessions do not share state', () => {
  const first = createSession('e04');
  solve(first, loadScenario('e04'));
  assert(first.check().passed);
  assert(!createSession('e04').check().passed);
});

test('reset restores the fault and the prompt', () => {
  const session = createSession('e04');
  solve(session, loadScenario('e04'));
  session.run('CORE-SW1', 'conf t');
  session.reset();
  assert(!session.check().passed);
  assert.strictEqual(session.run('CORE-SW1', '').prompt, 'CORE-SW1#');
});

test('answers are marked in guided mode only', () => {
  assert.deepStrictEqual(createSession('e04').answer('q1', ' core-sw1 '), { correct: true });
  assert.deepStrictEqual(createSession('e04').answer('q2', '10'), { correct: false });
  assert.deepStrictEqual(createSession('e04', 'exam').answer('q2', '20'), { correct: null });
});

test('the debrief waits for a correct or a third wrong diagnosis', () => {
  const wrong = { device: 'ACC-SW2', category: 'vlan' };
  const session = createSession('e04');
  assert.deepStrictEqual(session.diagnose(wrong), { correct: false, attemptsLeft: 2, debrief: null });
  assert.strictEqual(session.diagnose(wrong).debrief, null);
  const last = session.diagnose(wrong);
  assert.strictEqual(last.attemptsLeft, 0);
  assert.strictEqual(last.debrief.device, 'CORE-SW1');
  const right = createSession('e04').diagnose({ device: 'CORE-SW1', category: 'dhcp' });
  assert.strictEqual(right.correct, true);
  assert.deepStrictEqual(right.debrief.answers, [{ id: 'q1', answer: 'CORE-SW1' }, { id: 'q2', answer: '20' }]);
});

test('the view offers every diagnosis category', () => {
  assert(createSession('e04').view().categories.some((c) => c.id === 'dhcp' && c.label === 'DHCP'));
});

test('unknown input is reported, not guessed', () => {
  assert.throws(() => createSession('e04', 'cheat'), /mode/);
  assert.throws(() => createSession('e04').run('R9', 'show version'), /unknown device/);
  assert.throws(() => createSession('e04').answer('q9', '1'), /unknown question/);
});

done();
