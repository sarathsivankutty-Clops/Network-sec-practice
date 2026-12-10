/* Progress view. Extracted from app.js; shared helpers and state arrive through `ui`. */
(function () {
  'use strict';

  const { Storage } = window.FGTLab;

  window.FGTProgressView = function (ui) {
    const { SCENARIOS, MODE_LABEL, h, icon, fmtTime, download, pickImport, confirmReset, startRun } = ui;

    function viewProgress() {
      const r = Storage.getProgressRollup(SCENARIOS);
      const tools = h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn', onclick: () => download(`fortigate-lab-progress-${new Date().toISOString().slice(0, 10)}.json`, Storage.exportJSON()) }, icon('download', 'icon-sm'), 'Export progress'),
        h('button', { type: 'button', class: 'btn', onclick: pickImport }, icon('upload', 'icon-sm'), 'Import progress'));
      const head = h('div', { class: 'page-head' }, h('div', null, h('h1', { text: 'Progress' }),
        h('p', { class: 'muted', text: 'Saved in this browser only. Export a copy now and then.' })), tools);

      if (!r.totalRuns) {
        return h('div', { class: 'page' }, head,
          h('div', { class: 'panel' }, h('h2', { text: 'No runs yet' }),
            h('p', { class: 'muted', style: 'margin-bottom:12px', text: 'Finish or abandon a ticket and it shows up here with your hints, cleanup and best times.' }),
            h('button', { type: 'button', class: 'btn btn-primary', onclick: () => startRun(SCENARIOS[0], 'guided') }, icon('play'), 'Start first ticket (Guided)')),
          networkRuns(),
          dangerZone());
      }

      const table = h('table', { class: 'tbl', style: 'cursor:default' },
        h('caption', { class: 'sr-only', text: 'Results per ticket' }),
        h('thead', null, h('tr', null, ['Ticket', 'Title', 'Status', 'Best mode', 'Runs', 'Hints (last run)', 'Cleanup', 'Best interview'].map((t) => h('th', { scope: 'col', text: t })))),
        h('tbody', null, r.perScenario.map((s) => h('tr', { style: 'cursor:default' },
          h('td', { class: 'code', text: s.ticketCode }),
          h('td', { text: s.title }),
          h('td', { class: `status-word ${s.status.startsWith('Solved') ? 'solved' : ''}` }, s.status.startsWith('Solved') ? icon('check', 'icon-sm') : null, ` ${s.status}`),
          h('td', { text: s.bestMode ? MODE_LABEL[s.bestMode] : '—' }),
          h('td', { text: String(s.attempts) }),
          h('td', { text: s.hintsUsed === null ? '—' : String(s.hintsUsed) }),
          h('td', { text: s.cleanupRate || '—' }),
          h('td', { text: s.bestInterviewSeconds ? fmtTime(s.bestInterviewSeconds) : '—' })))));

      const habits = r.habits;
      return h('div', { class: 'page' }, head,
        r.shouldShowExportReminder ? h('div', { class: 'banner banner-info', style: 'border:1px solid var(--divider);border-radius:6px;margin-bottom:16px' }, icon('info'),
          h('p', { text: `You have ${r.totalRuns} saved runs. Browser cleanup can erase them; export a copy.` })) : null,
        h('div', { class: 'prog-grid' },
          h('section', { class: 'panel', 'aria-labelledby': 'pt-h' }, h('h2', { id: 'pt-h', text: 'Tickets' }), table),
          h('div', { class: 'stack' },
            h('section', { class: 'panel', 'aria-labelledby': 'pc-h' }, h('h2', { id: 'pc-h', text: 'Skill by category' }),
              h('div', { class: 'stack', style: 'gap:10px' }, r.categories.map((c) => h('div', { class: 'bar-row' },
                h('span', { text: c.category }),
                h('span', { class: 'bar', role: 'img', 'aria-label': `${c.category}: ${c.solved} of ${c.total} solved` }, h('span', { style: `width:${c.total ? (c.solved / c.total) * 100 : 0}%` })),
                h('span', { class: 'mono small', text: `${c.solved}/${c.total}${c.clean ? `, ${c.clean} clean` : ''}` }))))),
            h('section', { class: 'panel', 'aria-labelledby': 'ph-h' }, h('h2', { id: 'ph-h', text: 'Habits' }),
              h('ul', { class: 'habit-list' },
                h('li', null, h('span', { class: 'num', text: `${habits.cleanupForgotten} of ${habits.totalRuns}` }), h('span', { class: 'muted', text: ' runs ended with debug still on or an unsafe clear' })),
                h('li', null, h('span', { class: 'num', text: String(habits.filterOrderErrors) }), h('span', { class: 'muted', text: ' runs enabled debug before setting a filter' }))),
              habits.topMissedCommands.length ? h('div', { style: 'margin-top:12px' }, h('p', { class: 'sub-h', text: 'Most-missed commands' }),
                h('ul', { class: 'habit-list' }, habits.topMissedCommands.map((m) => h('li', null, h('code', { text: m.command }), h('span', { class: 'muted small', text: ` missed ${m.missCount}×` }))))) : null))),
        networkRuns(),
        dangerZone());
    }

    // Network Lab results live in the server's database.
    function networkRuns() {
      if (location.protocol === 'file:') return null;
      const body = h('p', { class: 'muted', text: 'Loading...' });
      const section = h('section', { class: 'panel nl-runs', style: 'margin-top:16px', 'aria-labelledby': 'nr-h' },
        h('h2', { id: 'nr-h', text: 'Network Lab' }), body);
      window.FGTApi('GET', '/api/runs').then((runs) => {
        if (!runs.length) { body.textContent = 'No finished Network Lab runs yet.'; return; }
        body.replaceWith(h('table', { class: 'tbl', style: 'cursor:default' },
          h('thead', null, h('tr', null, ['Scenario', 'Result', 'Mode', 'Attempts', 'Time', 'Date'].map((t) => h('th', { scope: 'col', text: t })))),
          h('tbody', null, runs.slice(0, 20).map((run) => h('tr', { style: 'cursor:default' },
            [run.scenarioId.toUpperCase(), run.solved ? 'Solved' : 'Revealed', run.mode, String(run.attempts), fmtTime(run.seconds), run.at.slice(0, 10)]
              .map((t) => h('td', { text: t })))))));
      }).catch((err) => { body.textContent = err.message; });
      return section;
    }

    function dangerZone() {
      return h('section', { class: 'panel', style: 'margin-top:16px', 'aria-labelledby': 'dz-h' },
        h('h2', { id: 'dz-h', text: 'Reset' }),
        h('p', { class: 'muted', style: 'margin-bottom:10px', text: 'Deletes all saved runs, lab results, exam attempts, quiz boxes and settings in this browser.' }),
        h('button', { type: 'button', class: 'btn btn-danger', onclick: confirmReset }, 'Reset progress'));
    }

    return { view: viewProgress };
  };
})();
