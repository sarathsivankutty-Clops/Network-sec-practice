/* Exam view. Reads questions only through the exam session; answers arrive with the report.
   shortcut: a running exam lives in memory only, so a page reload loses it; persist it if that bites. */
(function () {
  'use strict';

  const { ExamEngine, Storage } = window.FGTLab;
  const BANK = window.FGT_EXAM || [];
  const TYPE_HINT = { single: 'Choose one answer.', multiple: '', matching: 'Match every item. Drag an answer onto a row, or use the list in the row.', ordering: 'Put the items in order. Drag them, or use the Up and Down buttons.' };
  const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const domainLabel = (id) => ExamEngine.DOMAINS.find((d) => d.id === id).label;
  let run = null; // { session, idx, review, report, orders, timer }
  let ui = null;
  let root = null;
  let timerEl = null;
  let countEl = null;
  const answered = () => `${run.session.answeredCount()} of ${run.session.count} answered`;

  window.FGTExamView = function (tools) {
    ui = tools;
    root = ui.h('div', { class: 'lab-page exam-page' });
    paint();
    return root;
  };

  function paint(focusSelector) {
    const body = !run ? setup() : (run.report ? report() : (run.review ? review() : question()));
    ui.swap(root, ...body);
    const target = focusSelector && root.querySelector(focusSelector);
    if (target) target.focus();
  }

  function start(mode) {
    run = { session: ExamEngine.createExam(BANK, { mode }), idx: 0, review: false, report: null, orders: {} };
    run.lastLeft = run.session.durationSeconds;
    run.timer = setInterval(() => {
      if (!run || run.report) return;
      const left = run.session.remainingSeconds();
      if (timerEl && timerEl.isConnected) timerEl.textContent = clock(left);
      // A throttled timer can skip seconds, so warn when a mark is crossed, not hit.
      const crossed = [60, 300].find((mark) => left <= mark && run.lastLeft > mark);
      run.lastLeft = left;
      if (left && crossed) ui.announce(`${crossed / 60} minute${crossed === 60 ? '' : 's'} left.`, true);
      if (!left) { finish(); ui.announce('Time is up. The exam has been submitted.', true); }
    }, 1000);
    paint('h1');
  }

  function stop() {
    if (run) clearInterval(run.timer);
    run = null;
  }

  function finish() {
    clearInterval(run.timer);
    run.report = run.session.finish(Storage.getSettings().examThreshold);
    Storage.recordExam(run.report);
    run.report.results.forEach((r) => {
      // Misses enter the recall boxes; a later right answer moves a known miss up a box.
      if (!r.correct || Storage.getQuizBox(r.id).missCount) Storage.recordQuizResult(r.id, r.correct);
    });
    if (root.isConnected) paint('h1');
  }

  /* ------------------------------------------------------------ setup */

  function setup() {
    const { h } = ui;
    const count = (d) => BANK.filter((q) => q.domain === d).length;
    const history = Storage.getExamResults().slice(-5).reverse();
    return [
      ui.hero({
        title: 'Exam practice', text: 'Original questions written from Fortinet documentation. They are not real exam questions. Scoring is all or nothing, with no penalty for a wrong answer.',
        stats: [[BANK.length, 'Questions in the bank'], [60, 'In a full mock'], [100, 'Minutes']]
      }),
      h('div', { class: 'field' },
        h('label', { for: 'exam-threshold', text: 'Your pass mark for practice (%). Fortinet does not publish this number.' }),
        h('input', { id: 'exam-threshold', type: 'number', min: '1', max: '100', value: String(Storage.getSettings().examThreshold), class: 'exam-threshold', onchange: (e) => { const v = Math.max(1, Math.min(100, Number(e.target.value) || 70)); e.target.value = String(v); Storage.updateSettings({ examThreshold: v }); } })),
      h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-primary', onclick: () => start('mock') }, 'Start full mock: 60 questions, 100 minutes')),
      h('h2', { text: 'Domain drills' }),
      h('ul', { class: 'lab-list' }, ExamEngine.DOMAINS.map((d) => h('li', { class: 'lab-card' },
        h('div', null, h('h3', { text: d.label }), h('p', { class: 'small muted', text: `${count(d.id)} questions · ${d.mock} in a full mock` })),
        h('button', { type: 'button', class: 'btn', onclick: () => start(d.id) }, 'Start drill')))),
      history.length ? h('div', null, h('h2', { text: 'Recent results' }), h('ul', null, history.map((r) => h('li', { text: `${new Date(r.finishedAt).toLocaleString()} · ${r.mode === 'mock' ? 'Full mock' : domainLabel(r.mode)} · ${r.score}/${r.total} (${r.pct}%)` })))) : null
    ];
  }

  /* ------------------------------------------------------------ running */

  function header(title) {
    const { h } = ui;
    const s = run.session;
    timerEl = h('span', { class: 'chip chip-accent exam-clock', role: 'timer', 'aria-label': 'Time remaining', text: clock(s.remainingSeconds()) });
    return h('div', { class: 'quiz-head' },
      h('h1', { text: title, tabindex: '-1' }),
      timerEl,
      (countEl = h('span', { class: 'chip', text: answered() })),
      h('button', {
        type: 'button', class: 'btn btn-sm btn-ghost',
        onclick: async () => {
          if (await ui.openDialog({ title: 'Leave this exam?', body: [h('p', { text: 'Your answers are discarded and nothing is recorded.' })], actions: [{ label: 'Stay', value: false, autofocus: true }, { label: 'Leave', value: true, kind: 'danger' }] })) { stop(); paint('h1'); }
        }
      }, 'Leave exam'));
  }

  function go(i) { run.idx = i; run.review = false; paint('h1'); }

  function question() {
    const { h } = ui;
    const s = run.session;
    const i = run.idx;
    const q = s.question(i);
    return [
      header(`Question ${i + 1} of ${s.count}`),
      h('p', { class: 'small muted', text: domainLabel(q.domain) }),
      h('p', { class: 'q-prompt', text: q.prompt }),
      h('p', { class: 'small muted', text: q.type === 'multiple' ? `Choose ${q.choose} answers.` : TYPE_HINT[q.type] }),
      answerControls(q, i),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn', disabled: i === 0, onclick: () => go(i - 1) }, 'Previous'),
        h('button', { type: 'button', class: 'btn', 'aria-pressed': String(s.isFlagged(i)), id: 'exam-flag', onclick: () => { s.toggleFlag(i); paint('#exam-flag'); } }, s.isFlagged(i) ? 'Flagged for review' : 'Flag for review'),
        i + 1 < s.count ? h('button', { type: 'button', class: 'btn btn-primary', onclick: () => go(i + 1) }, 'Next') : null,
        h('button', { type: 'button', class: i + 1 < s.count ? 'btn' : 'btn btn-primary', onclick: () => { run.review = true; paint('h1'); } }, 'Review and submit'))
    ];
  }

  function answerControls(q, i) {
    const { h } = ui;
    const s = run.session;
    const given = s.getAnswer(i);

    if (q.type === 'single' || q.type === 'multiple') {
      const single = q.type === 'single';
      return h('fieldset', { class: 'exam-set' }, h('legend', { class: 'sr-only', text: q.prompt }),
        h('ul', { class: 'q-options' }, q.options.map((opt, n) => h('li', null, h('label', { class: 'q-option' },
          h('input', {
            type: single ? 'radio' : 'checkbox', name: 'exam-q', value: String(n), checked: single ? given === n : Boolean(given && given.includes(n)),
            onchange: (e) => {
              if (single) s.answer(i, n);
              else {
                const set = new Set(s.getAnswer(i) || []);
                if (e.target.checked) set.add(n); else set.delete(n);
                s.answer(i, [...set]);
              }
              countEl.textContent = answered();
            }
          }), h('span', { text: opt }))))));
    }

    if (q.type === 'matching') {
      const chosen = () => s.getAnswer(i) || q.left.map(() => null);
      const place = (row, value) => { const next = chosen(); next[row] = value; s.answer(i, next); paint(`#match-${row}`); };
      return h('div', null,
        h('ul', { class: 'exam-chips', 'aria-label': 'Answers to drag' }, q.right.map((text, n) => h('li', { class: 'chip', draggable: 'true', ondragstart: (e) => e.dataTransfer.setData('text/plain', String(n)) }, text))),
        h('ul', { class: 'exam-rows' }, q.left.map((left, row) => h('li', {
          class: 'exam-row',
          ondragover: (e) => e.preventDefault(),
          ondrop: (e) => { e.preventDefault(); const v = e.dataTransfer.getData('text/plain'); if (/^\d+$/.test(v) && Number(v) < q.right.length) place(row, Number(v)); }
        },
        h('label', { for: `match-${row}`, text: left }),
        h('select', { id: `match-${row}`, onchange: (e) => place(row, e.target.value === '' ? null : Number(e.target.value)) },
          h('option', { value: '', text: '(not matched)' }),
          q.right.map((text, n) => h('option', { value: String(n), text, selected: chosen()[row] === n || null })))))));
    }

    const order = () => run.orders[i] || (run.orders[i] = q.items.map((_, n) => n));
    const move = (from, to, focus) => {
      const next = order().slice();
      if (to < 0 || to >= next.length) return;
      next.splice(to, 0, next.splice(from, 1)[0]);
      run.orders[i] = next;
      s.answer(i, next);
      paint(focus);
      ui.announce(`${q.items[next[to]]} moved to position ${to + 1}.`);
    };
    return h('div', null,
      h('ol', { class: 'exam-rows' }, order().map((item, pos) => h('li', {
        class: 'exam-row', draggable: 'true',
        ondragstart: (e) => e.dataTransfer.setData('text/plain', String(pos)),
        ondragover: (e) => e.preventDefault(),
        ondrop: (e) => { e.preventDefault(); const v = e.dataTransfer.getData('text/plain'); if (/^\d+$/.test(v) && Number(v) < q.items.length) move(Number(v), pos); }
      },
      h('span', { class: 'exam-item', text: `${pos + 1}. ${q.items[item]}` }),
      h('span', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn-sm', id: `up-${item}`, disabled: pos === 0, 'aria-label': `Move up: ${q.items[item]}`, onclick: () => move(pos, pos - 1, pos - 1 ? `#up-${item}` : `#down-${item}`) }, 'Up'),
        h('button', { type: 'button', class: 'btn btn-sm', id: `down-${item}`, disabled: pos === q.items.length - 1, 'aria-label': `Move down: ${q.items[item]}`, onclick: () => move(pos, pos + 1, pos + 2 < q.items.length ? `#down-${item}` : `#up-${item}`) }, 'Down'))))),
      s.isAnswered(i) ? null : h('button', { type: 'button', class: 'btn btn-sm', onclick: () => { s.answer(i, order()); paint(); } }, 'Keep this order as my answer'));
  }

  function review() {
    const { h } = ui;
    const s = run.session;
    const rows = Array.from({ length: s.count }, (_, i) => i);
    const open = rows.filter((i) => !s.isAnswered(i)).length;
    const flagged = rows.filter((i) => s.isFlagged(i)).length;
    return [
      header('Review'),
      h('p', { text: `${open} unanswered, ${flagged} flagged. Select a number to return to that question.` }),
      h('ul', { class: 'exam-grid' }, rows.map((i) => {
        const state = [s.isAnswered(i) ? 'answered' : 'unanswered', s.isFlagged(i) ? 'flagged' : ''].filter(Boolean).join(', ');
        return h('li', null, h('button', { type: 'button', class: `btn btn-sm exam-cell ${s.isAnswered(i) ? 'done' : ''}`, 'aria-label': `Question ${i + 1}, ${state}`, onclick: () => go(i) }, `${i + 1}${s.isFlagged(i) ? ' ⚑' : ''}${s.isAnswered(i) ? '' : ' —'}`));
      })),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn', onclick: () => go(run.idx) }, 'Back to question'),
        h('button', {
          type: 'button', class: 'btn btn-primary',
          onclick: async () => {
            if (open && !(await ui.openDialog({ title: 'Submit with unanswered questions?', body: [h('p', { text: `${open} question${open === 1 ? ' is' : 's are'} unanswered and will score nothing.` })], actions: [{ label: 'Keep working', value: false, autofocus: true }, { label: 'Submit', value: true }] }))) return;
            if (run && !run.report) finish();
          }
        }, 'Submit exam'))
    ];
  }

  /* ------------------------------------------------------------ report */

  function report() {
    const { h } = ui;
    const r = run.report;
    return [
      h('h1', { text: r.passed ? 'Above your pass mark' : 'Below your pass mark', tabindex: '-1' }),
      h('p', null, h('span', { class: 'stat-big', text: `${r.score} / ${r.total}` }), h('span', { class: 'muted', text: ` · ${r.pct}% (your practice mark: ${r.threshold}%, not Fortinet's) · ${clock(r.elapsedSeconds)} used` })),
      h('table', { class: 'tbl' }, h('caption', { class: 'sr-only', text: 'Score per domain' }),
        h('thead', null, h('tr', null, ['Domain', 'Correct', 'Of'].map((t) => h('th', { scope: 'col', text: t })))),
        h('tbody', null, r.byDomain.map((d) => h('tr', null, h('td', { text: d.label }), h('td', { text: String(d.score) }), h('td', { text: String(d.total) }))))),
      h('div', { class: 'btn-row' }, h('button', { type: 'button', class: 'btn btn-primary', onclick: () => { stop(); paint('h1'); } }, 'Back to exam practice')),
      h('h2', { text: 'Questions' }),
      h('ol', { class: 'exam-report' }, r.results.map((x) => h('li', null,
        h('details', { open: !x.correct || null },
          h('summary', null, ui.icon(x.correct ? 'check' : 'x', 'icon-sm'), ` ${x.correct ? 'Correct' : 'Missed'}: ${x.prompt}`),
          h('p', { class: 'small muted', text: 'Your answer' }), h('ul', null, x.yourAnswer.map((t) => h('li', { text: t }))),
          x.correct ? null : h('div', null, h('p', { class: 'small muted', text: 'Correct answer' }), h('ul', null, x.correctAnswer.map((t) => h('li', { text: t })))),
          h('p', { class: 'prose', text: x.explanation }),
          h('p', { class: 'small muted mono exam-src', text: `${domainLabel(x.domain)} · ${x.task} · ${x.sourceUrl}` })))))
    ];
  }
})();
