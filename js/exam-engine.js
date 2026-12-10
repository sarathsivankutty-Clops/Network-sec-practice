/* Timed exam session over the question bank. Pure. The view it hands out never contains the answers;
   they come back only in the report after finish(). Scoring is all-or-nothing with no negative marks. */
(function (root) {
  'use strict';

  const DOMAINS = [
    { id: 'deployment', label: 'Deployment and system configuration', mock: 18 },
    { id: 'content', label: 'Content inspection', mock: 16 },
    { id: 'fwauth', label: 'Firewall policies and authentication', mock: 14 },
    { id: 'routing', label: 'Routing', mock: 6 },
    { id: 'vpn', label: 'VPN', mock: 6 }
  ];
  const MOCK_SECONDS = 100 * 60;
  const SECONDS_PER_QUESTION = 100; // the mock pace: 100 minutes for 60 questions

  function shuffle(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Never present items already in the correct order.
  function scramble(order, rng) {
    const a = shuffle(order, rng);
    if (a.length > 1 && a.every((v, i) => v === order[i])) a.push(a.shift());
    return a;
  }

  const range = (n) => Array.from({ length: n }, (_, i) => i);

  /* Bank shapes: single/multiple { answer: [..], wrong: [..] }; matching { pairs: [[left, right]] };
     ordering { items: [..in correct order] }. */
  function present(q, rng) {
    const view = { id: q.id, type: q.type, domain: q.domain, task: q.task, prompt: q.prompt };
    let key;
    if (q.type === 'single' || q.type === 'multiple') {
      const all = shuffle(q.answer.concat(q.wrong), rng);
      view.options = all;
      view.choose = q.answer.length;
      key = all.map((o, i) => (q.answer.includes(o) ? i : -1)).filter((i) => i >= 0);
    } else if (q.type === 'matching') {
      const rights = scramble(range(q.pairs.length), rng);
      view.left = q.pairs.map((p) => p[0]);
      view.right = rights.map((i) => q.pairs[i][1]);
      key = q.pairs.map((_, i) => rights.indexOf(i));
    } else {
      const shown = scramble(range(q.items.length), rng);
      view.items = shown.map((i) => q.items[i]);
      key = q.items.map((_, i) => shown.indexOf(i));
    }
    return { view, key, source: q };
  }

  // Answers: single index | multiple [indexes] | matching [right index per left] | ordering [item indexes in order].
  function isCorrect(item, given) {
    if (given === undefined || given === null) return false;
    const list = [].concat(given);
    if (list.length !== item.key.length) return false;
    if (item.view.type === 'multiple') return item.key.every((k) => list.includes(k)) && new Set(list).size === list.length;
    return item.key.every((k, i) => list[i] === k);
  }

  function describe(item, value) {
    if (value === undefined || value === null) return ['No answer'];
    const v = item.view;
    const list = [].concat(value);
    if (v.type === 'matching') return v.left.map((l, i) => `${l} → ${list[i] === null || list[i] === undefined ? '(not matched)' : v.right[list[i]]}`);
    if (v.type === 'ordering') return list.map((i, n) => `${n + 1}. ${v.items[i]}`);
    return list.map((i) => v.options[i]);
  }

  function pick(bank, mode, count, rng) {
    if (mode === 'mock') {
      return shuffle([].concat(...DOMAINS.map((d) => shuffle(bank.filter((q) => q.domain === d.id), rng).slice(0, d.mock))), rng);
    }
    const pool = shuffle(bank.filter((q) => q.domain === mode), rng);
    return count ? pool.slice(0, count) : pool;
  }

  function createExam(bank, options) {
    const opts = options || {};
    const rng = opts.rng || Math.random;
    const now = opts.now || Date.now;
    const mode = opts.mode || 'mock';
    const items = pick(bank, mode, opts.count, rng).map((q) => present(q, rng));
    if (!items.length) throw new Error(`No questions for exam mode '${mode}'`);
    const durationSeconds = mode === 'mock' ? MOCK_SECONDS : items.length * SECONDS_PER_QUESTION;
    const startedAt = now();
    const answers = {};
    const flags = new Set();
    let report = null;

    const remaining = () => Math.max(0, durationSeconds - Math.floor((now() - startedAt) / 1000));
    const locked = () => Boolean(report) || remaining() === 0;
    // An open matching row, or the wrong number of ticked boxes, is saved but not yet answered.
    function complete(i) {
      if (answers[i] === undefined) return false;
      const { view, key } = items[i];
      if (view.type === 'multiple') return answers[i].length === view.choose;
      return view.type !== 'matching' || key.every((_, n) => Number.isInteger(answers[i][n]));
    }

    function answer(i, value) {
      if (locked() || !items[i]) return false;
      const empty = value === null || value === undefined || (Array.isArray(value) && value.every((v) => v === null || v === undefined));
      if (empty || (Array.isArray(value) && !value.length)) delete answers[i];
      else answers[i] = Array.isArray(value) ? value.slice() : value;
      return true;
    }

    function finish(threshold) {
      if (report) return report;
      const pass = threshold === undefined ? 70 : threshold;
      const results = items.map((item, i) => ({
        id: item.source.id,
        index: i,
        domain: item.view.domain,
        task: item.view.task,
        type: item.view.type,
        prompt: item.view.prompt,
        correct: isCorrect(item, answers[i]),
        yourAnswer: describe(item, answers[i]),
        correctAnswer: describe(item, item.view.type === 'single' ? item.key[0] : item.key),
        explanation: item.source.explanation,
        sourceUrl: item.source.sourceUrl
      }));
      const score = results.filter((r) => r.correct).length;
      const pct = Math.round((score / results.length) * 100);
      report = {
        mode,
        score,
        total: results.length,
        pct,
        threshold: pass,
        passed: pct >= pass,
        elapsedSeconds: durationSeconds - remaining(),
        byDomain: DOMAINS.map((d) => {
          const mine = results.filter((r) => r.domain === d.id);
          return { id: d.id, label: d.label, total: mine.length, score: mine.filter((r) => r.correct).length };
        }).filter((d) => d.total),
        results
      };
      return report;
    }

    return {
      mode,
      durationSeconds,
      count: items.length,
      question: (i) => (items[i] ? JSON.parse(JSON.stringify(items[i].view)) : null),
      answer,
      getAnswer: (i) => (Array.isArray(answers[i]) ? answers[i].slice() : answers[i]),
      answeredCount: () => Object.keys(answers).filter((i) => complete(Number(i))).length,
      toggleFlag: (i) => { if (flags.has(i)) flags.delete(i); else flags.add(i); return flags.has(i); },
      isFlagged: (i) => flags.has(i),
      isAnswered: complete,
      remainingSeconds: remaining,
      isExpired: () => remaining() === 0,
      isFinished: () => Boolean(report),
      finish
    };
  }

  const api = { createExam, DOMAINS, MOCK_SECONDS };
  root.FGTLab = root.FGTLab || {};
  root.FGTLab.ExamEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
