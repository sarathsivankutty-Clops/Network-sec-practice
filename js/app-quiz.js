/* Quiz view. Extracted from app.js; shared helpers and state arrive through `ui`. */
(function () {
  'use strict';

  const { Storage, QuizEngine } = window.FGTLab;

  window.FGTQuizView = function (ui) {
    const { app, h, icon, announce, provBadge, render, $ } = ui;

    function startQuiz(setId, questions) {
      const set = QuizEngine.QUIZ_SETS.find((s) => s.id === setId) || { id: setId, label: 'Retry missed' };
      const qs = questions || QuizEngine.getQuestionsForSet(setId);
      app.quiz = { set, questions: qs, idx: 0, choice: null, typed: '', result: null, score: 0, missed: [], done: !qs.length };
      app.view = 'quiz';
      render();
      focusQuiz();
    }

    function focusQuiz() {
      const target = $('.q-typed') || $('.q-option input:checked') || $('.q-option input') || $('#quiz-next') || $('.quiz h1');
      if (target) target.focus();
    }

    function viewQuiz() {
      const q = app.quiz;
      if (!q) {
        let due = 0;
        try { due = QuizEngine.getDueCount(); } catch (_e) { due = 0; }
        return h('div', { class: 'page' },
          h('div', { class: 'page-head' }, h('div', null, h('h1', { text: 'Recall quiz' }),
            h('p', { class: 'muted', text: due ? `${due} item${due === 1 ? '' : 's'} due for review. Right answers move an item up a box and push its next review further out.` : 'Nothing due. Practise a set anyway?' }))),
          h('div', { class: 'quiz-sets' }, QuizEngine.QUIZ_SETS.map((s) => {
            const n = QuizEngine.getQuestionsForSet(s.id).length;
            return h('button', { type: 'button', class: 'btn set-card', onclick: () => startQuiz(s.id) },
              h('span', { text: s.label }),
              h('span', { class: 'count', text: s.id === 'mixed' ? `${n} question${n === 1 ? '' : 's'} (due first, then all)` : `${n} question${n === 1 ? '' : 's'}` }));
          })));
      }
      if (q.done) {
        return h('div', { class: 'page quiz' },
          h('h1', { text: `${q.set.label}: finished`, tabindex: '-1' }),
          h('p', { style: 'margin:12px 0' }, h('span', { class: 'stat-big', text: `${q.score} / ${q.questions.length}` }), h('span', { class: 'muted', text: ' correct' })),
          q.missed.length ? h('div', { class: 'panel', style: 'margin-bottom:16px' }, h('h2', { text: 'Missed' }),
            h('ul', { style: 'padding-left:20px' }, q.missed.map((m) => h('li', null, m.prompt, m.detail ? h('div', null, h('code', { class: 'q-detail', text: m.detail })) : null)))) : (q.questions.length ? h('p', { class: 'muted', text: 'No misses in this round.' }) : h('p', { class: 'muted', text: 'This set has no questions.' })),
          h('div', { class: 'btn-row' },
            q.missed.length ? h('button', { type: 'button', class: 'btn btn-primary', onclick: () => startQuiz(q.set.id, q.missed.slice()) }, 'Retry missed') : null,
            h('button', { type: 'button', class: 'btn', onclick: () => { app.quiz = null; render(); } }, 'Back to sets')));
      }
      const qq = q.questions[q.idx];
      const boxInfo = Storage.getQuizBox ? Storage.getQuizBox(qq.id) : null;
      const box = q.result ? q.result.box : (boxInfo ? boxInfo.box : 1);
      const answered = Boolean(q.result);

      let answerUI;
      if (qq.type === 'mcq') {
        answerUI = h('fieldset', { style: 'border:0;padding:0;margin:0' },
          h('legend', { class: 'sr-only', text: 'Choose one answer' }),
          h('ul', { class: 'q-options' }, qq.options.map((opt, i) => {
            let cls = '';
            let tag = null;
            if (answered) {
              if (opt === q.result.correctAnswer) { cls = 'correct'; tag = h('span', { class: 'chip chip-success' }, icon('check', 'icon-sm'), 'Correct answer'); } else if (i === q.choice) { cls = 'incorrect'; tag = h('span', { class: 'chip chip-danger' }, icon('x', 'icon-sm'), 'Your answer'); }
            }
            return h('li', null, h('label', { class: `q-option ${cls}` },
              h('input', { type: 'radio', name: 'q', value: String(i), checked: q.choice === i, disabled: answered, onchange: () => { q.choice = i; } }),
              h('kbd', { text: String(i + 1) }), h('span', { style: 'flex:1', text: opt }), tag));
          })));
      } else {
        answerUI = h('div', { class: 'field' },
          h('label', { for: 'q-typed', text: 'Type the command' }),
          h('input', {
            type: 'text', id: 'q-typed', class: 'q-typed', autocomplete: 'off', spellcheck: 'false', value: q.typed, disabled: answered,
            oninput: (e) => { q.typed = e.target.value; }
          }));
      }

      const result = answered ? h('div', { class: 'q-result', role: 'status' },
        h('p', { class: `outcome ${q.result.isCorrect ? 'ok' : 'bad'}` }, icon(q.result.isCorrect ? 'check' : 'x'), q.result.isCorrect ? 'Correct' : 'Incorrect'),
        !q.result.isCorrect || qq.type === 'typed' ? h('p', null, h('span', { class: 'muted', text: 'Answer: ' }), h('code', { text: q.result.correctAnswer })) : null,
        h('p', { class: 'prose', text: q.result.explanation }),
        h('div', { class: 'field-row' }, provBadge(q.result.provenance),
          q.result.provenance && q.result.provenance.sourceUrl ? h('span', { class: 'small muted mono', style: 'word-break:break-all', text: q.result.provenance.sourceUrl }) : null),
        h('p', { class: 'small muted', text: `Now in box ${q.result.box} of 5.` })) : null;

      return h('div', { class: 'page quiz' },
        h('div', { class: 'quiz-head' },
          h('h1', { text: q.set.label, tabindex: '-1' }),
          h('span', { class: 'chip', text: `Question ${q.idx + 1} of ${q.questions.length}` }),
          h('span', { class: 'chip chip-accent', 'aria-label': `Leitner box ${box} of 5`, text: `Box ${box}` }),
          h('button', { type: 'button', class: 'btn btn-sm btn-ghost', onclick: () => { app.quiz = null; render(); } }, 'End quiz')),
        h('p', { class: 'q-prompt', text: qq.prompt }),
        qq.codeLine ? h('div', { class: 'q-code', text: qq.codeLine }) : null,
        answerUI,
        h('div', { class: 'btn-row' },
          answered
            ? h('button', { type: 'button', class: 'btn btn-primary', id: 'quiz-next', onclick: quizNext }, q.idx + 1 < q.questions.length ? 'Next question' : 'See results')
            : h('button', { type: 'button', class: 'btn btn-primary', onclick: quizCheck }, 'Check answer'),
          h('span', { class: 'small muted', text: qq.type === 'mcq' ? 'Keys: 1–4 to choose, Enter to check and continue' : 'Enter to check and continue' })),
        result);
    }

    function quizCheck() {
      const q = app.quiz;
      const qq = q.questions[q.idx];
      if (qq.type === 'mcq' && q.choice === null) { announce('Choose an answer first. Use keys 1 to 4.', true); return; }
      if (qq.type === 'typed' && !q.typed.trim()) { announce('Type a command first.', true); return; }
      q.result = QuizEngine.gradeAnswer(qq, qq.type === 'mcq' ? q.choice : q.typed);
      if (q.result.isCorrect) q.score += 1; else q.missed.push(qq);
      render();
      announce(`${q.result.isCorrect ? 'Correct' : 'Incorrect'}. ${q.result.isCorrect ? '' : `Answer: ${q.result.correctAnswer}.`}`, true);
      const nb = $('#quiz-next');
      if (nb) nb.focus();
    }

    function quizNext() {
      const q = app.quiz;
      if (q.idx + 1 >= q.questions.length) { q.done = true; render(); const t = $('.quiz h1'); if (t) t.focus(); return; }
      q.idx += 1; q.choice = null; q.typed = ''; q.result = null;
      render();
      focusQuiz();
    }

    function quizKeys(e) {
      const q = app.quiz;
      if (!q || q.done) return;
      const qq = q.questions[q.idx];
      if (e.key === 'Enter' && !e.target.closest('button')) {
        e.preventDefault();
        if (q.result) quizNext(); else quizCheck();
        return;
      }
      if (qq.type === 'mcq' && !q.result && /^[1-9]$/.test(e.key) && !(e.target.tagName === 'INPUT' && e.target.type === 'text')) {
        const i = Number(e.key) - 1;
        if (i < qq.options.length) {
          e.preventDefault();
          q.choice = i;
          const r = $(`.q-option input[value="${i}"]`);
          if (r) { r.checked = true; r.focus(); }
        }
      }
    }

    return { view: viewQuiz, start: startQuiz, keys: quizKeys };
  };
})();
