/* Labs view. Reads only the public lab fields (title, objective, topology, requirements, traffic,
   links); checks and solution are reached through the lab session. */
(function () {
  'use strict';

  const { LabEngine, Storage } = window.FGTLab;
  const LABS = window.FGT_LABS || [];
  const open = {}; // labId -> { session, log, history, cursor, results, showSolution, input }
  let current = null;

  window.FGTLabsView = function (ui) {
    const { h } = ui;
    return current ? workspace(ui, LABS.find((l) => l.id === current)) : list(ui, h);
  };

  const LEVELS = { 1: 'Basic', 2: 'Intermediate', 3: 'Advanced' };
  const ART = { 'Deployment and system configuration': 'sliders', 'Firewall policies and authentication': 'lock', 'Content inspection': 'file', Routing: 'list', VPN: 'lock' };
  const filter = { q: '', level: '' };

  const status = (lab) => { const r = Storage.getLabResult(lab.id); return r ? (r.passed ? 'Passed' : 'Attempted') : 'New'; };

  function list(ui, h) {
    const level = (n) => h('span', { class: 'level' }, h('span', { 'aria-hidden': 'true' }, [1, 2, 3].map((i) => h('i', { class: i <= n ? 'on' : '' }))), LEVELS[n]);
    const start = (lab, cls) => h('button', { type: 'button', class: `btn btn-primary ${cls}`, 'aria-label': `${open[lab.id] ? 'Resume' : 'Start'} ${lab.code} ${lab.title}`, onclick: () => { current = lab.id; ui.rerender(); } }, open[lab.id] ? 'Resume' : 'Start lab');
    const chip = (lab) => h('span', { class: `chip ${status(lab) === 'Passed' ? 'chip-success' : ''}`, text: status(lab) });
    const art = (lab) => ui.icon(ART[lab.domain] || 'flask');

    const tile = (lab) => h('li', { class: 'tile' },
      h('div', { class: 'tile-art' }, art(lab)),
      h('div', { class: 'tile-body' },
        h('div', { class: 'field-row' }, h('span', { class: 'small muted mono', text: lab.code }), chip(lab)),
        h('h3', { text: lab.title }),
        h('p', { text: lab.objective }),
        h('div', { class: 'tile-foot' }, level(lab.difficulty), start(lab, 'btn-sm tile-go'))));

    const results = h('div');
    function paint() {
      const q = filter.q.trim().toLowerCase();
      const shown = LABS.filter((l) => (!filter.level || String(l.difficulty) === filter.level) && `${l.code} ${l.title} ${l.objective} ${l.domain}`.toLowerCase().includes(q));
      const domains = [...new Set(shown.map((l) => l.domain))];
      ui.swap(results, ...(shown.length
        ? domains.map((d) => h('section', null, h('h2', { class: 'group-h', text: d }), h('ul', { class: 'card-grid' }, shown.filter((l) => l.domain === d).map(tile))))
        : [h('p', { class: 'muted', text: 'No labs match. Clear the search or the difficulty filter.' })]));
    }
    paint();

    const passed = LABS.filter((l) => status(l) === 'Passed').length;
    const next = LABS.find((l) => status(l) !== 'Passed');
    return h('div', { class: 'lab-page' },
      ui.hero({
        title: 'Configuration labs', text: 'Configure the simulated FortiGate, verify it, then check your work. Only the commands each lab needs are modelled.',
        done: passed, total: LABS.length, doneLabel: 'labs passed',
        stats: [1, 2, 3].map((n) => [LABS.filter((l) => l.difficulty === n).length, LEVELS[n]])
      }),
      h('div', { class: 'toolbar' },
        h('input', { type: 'search', 'aria-label': 'Search labs', placeholder: 'Search labs', value: filter.q, oninput: (e) => { filter.q = e.target.value; paint(); } }),
        h('select', { class: 'push', 'aria-label': 'Difficulty', onchange: (e) => { filter.level = e.target.value; paint(); } },
          [['', 'All difficulties'], ...Object.entries(LEVELS)].map(([v, t]) => h('option', { value: v, text: t, selected: v === filter.level || null })))),
      next ? h('section', { class: 'lab-card feature', 'aria-label': 'Next lab' },
        h('span', { class: 'tile-icon' }, art(next)),
        h('div', { class: 'grow' }, h('div', { class: 'small muted', text: `Next up · ${next.code}` }), h('h2', { text: next.title }), h('p', { class: 'small muted', text: next.objective })),
        level(next.difficulty), start(next, '')) : null,
      results);
  }

  function workspace(ui, lab) {
    const { h, swap } = ui;
    if (!open[lab.id]) open[lab.id] = { session: LabEngine.createSession(lab), log: [], history: [], cursor: 0, results: null, showSolution: false };
    const st = open[lab.id];
    const session = st.session;
    const diagram = (window.FGT_LAB_DIAGRAMS || {})[lab.id];

    const term = h('div', { class: 'term lab-term', tabindex: '0', 'aria-label': 'Terminal output' });
    const side = h('div', { class: 'lab-side' });
    const ps = h('span', { class: 'ps', text: session.prompt() });
    const input = h('input', { class: 'term-input', type: 'text', 'aria-label': 'CLI command', autocomplete: 'off', spellcheck: 'false' });

    const renderBlock = (entry) => h('section', { class: `blk blk-${entry.block.kind}` },
      h('div', { class: 'blk-head' },
        h('span', { class: 'blk-cmd' }, h('span', { class: 'ps', text: entry.prompt }), entry.block.command),
        entry.block.lines.length ? h('span', { class: 'blk-tools' }, ui.provBadge(entry.block.provenance)) : null),
      h('ul', { class: 'blk-body', role: 'list' }, entry.block.lines.map((l) => h('li', { class: 'tl' }, h('span', { class: 'tl-text', text: l.text })))));

    function push(prompt, blocks) {
      blocks.forEach((block) => { const e = { prompt, block }; st.log.push(e); term.appendChild(renderBlock(e)); });
      ps.textContent = session.prompt();
      term.scrollTop = term.scrollHeight;
      const lines = blocks.reduce((n, b) => n + b.lines.length, 0);
      const err = blocks.find((b) => b.kind === 'error');
      if (blocks.length) ui.announce(err ? err.lines.map((l) => l.text).join(' ') : `${lines} output lines.`);
    }

    function submit() {
      const raw = input.value;
      input.value = '';
      const prompt = session.prompt();
      if (!raw.trim()) return;
      st.history.push(raw);
      st.cursor = st.history.length;
      if (raw.trim() === 'clear') { st.log.length = 0; swap(term); return; }
      const res = session.run(raw);
      push(prompt, res.blocks.length ? res.blocks : [{ command: raw, kind: 'system', provenance: null, lines: [] }]);
    }

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
      else if (e.key === '?') { e.preventDefault(); push(session.prompt(), session.help(input.value).blocks); }
      else if (e.key === 'Tab' && !e.shiftKey && input.value) {
        e.preventDefault();
        const r = session.complete(input.value);
        input.value = r.completed;
        if (r.candidates.length) {
          push(session.prompt(), session.help(r.completed).blocks);
          ui.announce(r.candidates.join(', '));
        }
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        st.cursor = Math.max(0, Math.min(st.history.length, st.cursor + (e.key === 'ArrowUp' ? -1 : 1)));
        input.value = st.history[st.cursor] || '';
      }
    });
    // Pasting a multi-line script runs it line by line.
    input.addEventListener('paste', (e) => {
      const text = (e.clipboardData || window.clipboardData).getData('text');
      if (!text.includes('\n')) return;
      e.preventDefault();
      text.split(/\r?\n/).forEach((line) => { input.value = line; submit(); });
    });

    function renderSide() {
      const hints = session.hintsShown();
      const solution = st.showSolution ? session.solution() : null;
      // The panel is rebuilt, so put keyboard focus back on the replacement button.
      const focused = side.contains(document.activeElement) ? document.activeElement.getAttribute('data-key') : null;
      swap(side,
        h('p', { text: lab.objective }),
        h('div', { class: 'topo-head' }, h('h2', { text: 'Topology' }),
          diagram ? h('button', { type: 'button', class: 'btn btn-sm btn-ghost', onclick: () => ui.openDialog({ title: `${lab.code} Topology`, body: [h('div', { class: 'topo-modal-wrap' }, ui.diagramSVG(diagram, { wide: true }))], actions: [{ label: 'Close', value: true, autofocus: true }] }) }, 'Expand') : null),
        diagram ? h('div', { class: 'topo-thumb' }, ui.diagramSVG(diagram)) : null,
        h('pre', { class: 'lab-pre', text: lab.topology.join('\n') }),
        h('h2', { text: 'Requirements' }),
        h('ol', null, lab.requirements.map((r) => h('li', { text: r }))),
        h('h2', { text: 'Verify' }),
        h('p', { class: 'small muted', text: 'Useful here:' }),
        h('pre', { class: 'lab-pre', text: (lab.verify || ['show firewall policy', 'get router info routing-table all']).join('\n') }),
        h('div', { class: 'btn-row' },
          lab.traffic.map((t) => h('button', { type: 'button', class: 'btn btn-sm', onclick: () => push(session.prompt(), session.traffic(t.id).blocks) }, t.label)),
          lab.links.map((name) => h('button', {
            type: 'button', class: 'btn btn-sm', 'data-key': `link-${name}`, 'aria-pressed': String(!session.isLinkUp(name)),
            onclick: () => { push(session.prompt(), session.setLink(name, !session.isLinkUp(name)).blocks); renderSide(); }
          }, session.isLinkUp(name) ? `Fail ${name} link` : `Restore ${name} link`))),
        h('div', { class: 'btn-row lab-actions' },
          h('button', {
            type: 'button', class: 'btn btn-primary', 'data-key': 'check',
            onclick: () => {
              st.results = session.check();
              Storage.recordLab(lab.id, st.results.passed);
              ui.announce(st.results.passed ? 'Lab passed.' : `${st.results.results.filter((r) => !r.passed).length} requirements not met.`, true);
              renderSide();
            }
          }, 'Check my work'),
          h('button', { type: 'button', class: 'btn', 'data-key': 'hint', onclick: () => { session.hint(); renderSide(); } }, 'Hint'),
          h('button', {
            type: 'button', class: 'btn', 'data-key': 'solution',
            onclick: async () => {
              if (!session.solution()) {
                const ok = await ui.openDialog({ title: 'Show the solution?', body: [h('p', { text: 'You have not passed this lab yet.' })], actions: [{ label: 'Keep trying', value: false, autofocus: true }, { label: 'Show solution', value: true }] });
                if (!ok) return;
                session.reveal();
              }
              st.showSolution = true;
              renderSide();
            }
          }, 'Solution'),
          h('button', {
            type: 'button', class: 'btn btn-ghost',
            onclick: async () => {
              const ok = await ui.openDialog({ title: 'Reset this lab?', body: [h('p', { text: 'The configuration, terminal output and command history are discarded.' })], actions: [{ label: 'Keep my work', value: false, autofocus: true }, { label: 'Reset lab', value: true, kind: 'danger' }] });
              if (ok) { delete open[lab.id]; ui.rerender(); }
            }
          }, 'Reset lab')),
        st.results ? h('div', null,
          h('h2', { text: st.results.passed ? 'Passed' : 'Not yet' }),
          h('ul', { class: 'lab-checks' }, st.results.results.map((r) => h('li', { class: r.passed ? 'ok' : 'no' }, ui.icon(r.passed ? 'check' : 'x', 'icon-sm'), `${r.passed ? 'Met' : 'Not met'}: ${r.label}`)))) : null,
        hints.length ? h('div', null, h('h2', { text: 'Hints' }), hints.map((t) => h('p', { class: 'hint-text', text: t }))) : null,
        solution ? h('div', null, h('h2', { text: 'One solution' }), h('pre', { class: 'lab-pre', text: solution }),
          h('button', { type: 'button', class: 'btn btn-sm', onclick: () => ui.copyText(solution) }, 'Copy')) : null);
      const again = focused && side.querySelector(`[data-key="${focused}"]`);
      if (again) again.focus();
    }

    st.log.forEach((e) => term.appendChild(renderBlock(e)));
    renderSide();
    setTimeout(() => { input.focus(); term.scrollTop = term.scrollHeight; }, 0);

    return h('div', { class: 'lab-page lab-ws' },
      h('div', { class: 'lab-head' },
        h('button', { type: 'button', class: 'btn btn-sm', onclick: () => { current = null; ui.rerender(); } }, 'All labs'),
        h('h1', { text: `${lab.code} ${lab.title}` })),
      h('div', { class: 'lab-grid' }, side,
        h('div', { class: 'lab-console' }, term,
          h('div', { class: 'term-input-row' }, ps, input))));
  }
})();
