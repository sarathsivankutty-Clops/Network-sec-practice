'use strict';

const assert = require('assert');
const ExamEngine = require('../js/exam-engine.js');
const { bank } = require('../exam/helpers.js');
const DOMAIN_FILES = ['deployment', 'content', 'fwauth', 'routing', 'vpn'];
DOMAIN_FILES.forEach((d) => require(`../exam/${d}.js`));

const { test, done } = require('./harness.cjs');

const counts = () => DOMAIN_FILES.map((d) => `${d} ${bank.filter((q) => q.domain === d).length}`).join(', ');
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

test(`bank holds enough questions for a mock (${counts()})`, () => {
  ExamEngine.DOMAINS.forEach((d) => assert(bank.filter((q) => q.domain === d.id).length >= d.mock, d.id));
  assert(bank.length >= 150, `${bank.length} questions`);
});

test('every question is well formed, sourced and unique', () => {
  const ids = new Set();
  const prompts = new Set();
  bank.forEach((q) => {
    assert(!ids.has(q.id), `duplicate id ${q.id}`);
    assert(!prompts.has(q.prompt), `duplicate prompt ${q.id}`);
    ids.add(q.id);
    prompts.add(q.prompt);
    assert(q.explanation && q.task && /^https:\/\/docs\.fortinet\.com\//.test(q.sourceUrl), q.id);
    const options = q.type === 'matching' ? q.pairs.map((p) => p[1]) : q.type === 'ordering' ? q.items : q.answer.concat(q.wrong);
    assert(options.length >= 3 && options.every(Boolean), q.id);
    assert.strictEqual(new Set(options).size, options.length, `repeated option ${q.id}`);
    if (q.type === 'single') assert.strictEqual(q.answer.length, 1, q.id);
    if (q.type === 'multiple') assert(q.answer.length >= 2 && q.wrong.length >= 2, q.id);
  });
});

test('a mock draws 60 questions in blueprint proportion with a 100 minute clock', () => {
  const exam = ExamEngine.createExam(bank, { rng: seeded(7), now: () => 0 });
  assert.strictEqual(exam.count, 60);
  assert.strictEqual(exam.remainingSeconds(), 6000);
  const seen = {};
  for (let i = 0; i < 60; i += 1) seen[exam.question(i).domain] = (seen[exam.question(i).domain] || 0) + 1;
  assert.deepStrictEqual(ExamEngine.DOMAINS.map((d) => seen[d.id]), [18, 16, 14, 6, 6]);
});

test('the question view carries no answers', () => {
  const exam = ExamEngine.createExam(bank, { rng: seeded(3) });
  for (let i = 0; i < exam.count; i += 1) {
    const v = exam.question(i);
    ['answer', 'wrong', 'pairs', 'key', 'explanation', 'sourceUrl'].forEach((k) => assert(!(k in v), `${v.id} exposes ${k}`));
  }
});

// Work out the right answer from the bank so scoring can be checked through the public API.
function solve(view) {
  const q = bank.find((x) => x.id === view.id);
  if (q.type === 'single') return view.options.indexOf(q.answer[0]);
  if (q.type === 'multiple') return q.answer.map((a) => view.options.indexOf(a));
  if (q.type === 'matching') return q.pairs.map((p) => view.right.indexOf(p[1]));
  return q.items.map((item) => view.items.indexOf(item));
}

test('scoring is all or nothing and reports by domain', () => {
  const exam = ExamEngine.createExam(bank, { rng: seeded(11) });
  for (let i = 0; i < exam.count; i += 1) exam.answer(i, solve(exam.question(i)));
  assert.strictEqual(exam.finish().pct, 100);

  const partial = ExamEngine.createExam(bank, { rng: seeded(11) });
  let multi = -1;
  for (let i = 0; i < partial.count && multi < 0; i += 1) if (partial.question(i).type === 'multiple') multi = i;
  partial.answer(multi, solve(partial.question(multi)).slice(0, 1));
  const report = partial.finish(70);
  assert.strictEqual(report.score, 0);
  assert.strictEqual(report.passed, false);
  assert.strictEqual(report.byDomain.reduce((n, d) => n + d.total, 0), 60);
  assert(report.results[multi].correctAnswer.length === 2 && report.results[multi].explanation);
});

test('ordering and matching are never presented already solved', () => {
  for (let seed = 1; seed < 30; seed += 1) {
    const exam = ExamEngine.createExam(bank, { mode: 'deployment', rng: seeded(seed) });
    for (let i = 0; i < exam.count; i += 1) {
      const v = exam.question(i);
      if (v.type === 'ordering' || v.type === 'matching') assert(solve(v).some((x, n) => x !== n), v.id);
    }
  }
});

test('answers lock when time runs out or after finishing; flags and drills work', () => {
  let t = 0;
  const exam = ExamEngine.createExam(bank, { mode: 'vpn', count: 5, now: () => t });
  assert.strictEqual(exam.count, 5);
  assert.strictEqual(exam.durationSeconds, 500);
  assert.strictEqual(exam.answer(0, solve(exam.question(0))), true); // any question type can be first
  assert.strictEqual(exam.toggleFlag(2), true);
  assert.strictEqual(exam.toggleFlag(2), false);
  t = 501000;
  assert(exam.isExpired());
  assert.strictEqual(exam.answer(1, 0), false);
  assert.strictEqual(exam.finish().elapsedSeconds, 500);
  assert.strictEqual(exam.answeredCount(), 1);
});

test('a partly matched question is not counted as answered', () => {
  const exam = ExamEngine.createExam(bank, { mode: 'deployment', rng: seeded(5) });
  let i = 0;
  while (exam.question(i).type !== 'matching') i += 1;
  const full = solve(exam.question(i));
  exam.answer(i, full.map((v, n) => (n ? null : v)));
  assert.deepStrictEqual([exam.isAnswered(i), exam.answeredCount()], [false, 0]);
  exam.answer(i, full);
  assert.deepStrictEqual([exam.isAnswered(i), exam.answeredCount()], [true, 1]);
});

test('a multiple-answer question counts only with the asked number of boxes', () => {
  const exam = ExamEngine.createExam(bank, { mode: 'deployment', rng: seeded(5) });
  let i = 0;
  while (exam.question(i).type !== 'multiple') i += 1;
  const full = solve(exam.question(i));
  exam.answer(i, full.slice(1));
  assert.strictEqual(exam.isAnswered(i), false);
  exam.answer(i, full);
  assert.strictEqual(exam.isAnswered(i), true);
});

test('exam results are stored and single-answer misses reach the recall quiz', () => {
  const { createStorage } = require('../js/storage.js');
  const QuizEngine = require('../js/quiz-engine.js');
  globalThis.FGT_EXAM = bank;
  const map = new Map();
  const st = createStorage({ getItem: (k) => map.get(k) || null, setItem: (k, v) => map.set(k, v), removeItem: (k) => map.delete(k) });
  assert.strictEqual(st.getSettings().examThreshold, 70);
  st.recordExam(ExamEngine.createExam(bank, { mode: 'routing' }).finish());
  assert.strictEqual(st.getExamResults()[0].score, 0);
  const miss = bank.find((q) => q.type === 'single');
  assert.strictEqual(QuizEngine.getQuestionsForSet('exam-misses', st).length, 0);
  st.recordQuizResult(miss.id, false);
  const [card] = QuizEngine.getQuestionsForSet('exam-misses', st);
  assert.strictEqual(card.options[card.correctIndex], miss.answer[0]);
});

done();
