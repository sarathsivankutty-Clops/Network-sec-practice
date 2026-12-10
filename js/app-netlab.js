/* Network Lab: picker and workspace over the local server's session API.
   The browser holds only what the API returns. */
(function () {
  'use strict';

  const OFFLINE = 'The Network Lab needs its local server. In the project folder run "npm start", then open http://127.0.0.1:4173/.';
  const MODES = [['guided', 'Guided'], ['solo', 'Solo'], ['exam', 'Exam']];
  const NARROW = 1200;

  async function api(method, path, body) {
    let res;
    try {
      res = await fetch(path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
    } catch (_err) {
      throw Object.assign(new Error('Cannot reach the lab server. Is "npm start" still running?'), { status: 0 });
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || `Server error ${res.status}`), { status: res.status });
    return data;
  }

  window.FGTApi = api;

  window.FGTNetLabView = function (ui) {
    const { h, swap, announce, openDialog, fmtTime } = ui;
    const host = h('div', { class: 'nl-root' });
    const { createConsole } = window.FGTNetLabConsole;
    const { drawMap } = window.FGTNetLabMap;
    let picker = { list: null, error: '', mode: 'guided', selected: null };
    let run = null;
    let parts = null;
    let clock = null;

    const button = (label, onclick, extra) => h('button', { type: 'button', class: `btn btn-sm ${extra || ''}`.trim(), onclick }, label);
    const inform = (title, body) => openDialog({ title, body, actions: [{ label: 'OK', value: true, kind: 'primary', autofocus: true }] });
    const ask = (title, text, stay, go) => openDialog({
      title,
      body: [h('p', { text })],
      actions: [{ label: stay, value: false, autofocus: true }, { label: go, value: true, kind: 'danger' }]
    });

    /* ---------------------------------------------------------- picker */

    function paintPicker() {
      if (location.protocol === 'file:') {
        swap(host, h('div', { class: 'page' }, h('h1', { text: 'Network Lab' }), h('div', { class: 'panel' }, h('p', { text: OFFLINE }))));
        return;
      }
      const head = h('div', { class: 'page-head' }, h('div', null, h('h1', { text: 'Network Lab' }),
        h('p', { class: 'muted', text: 'Find and fix a fault across routers, switches, servers and PCs.' })));
      if (picker.error) {
        swap(host, h('div', { class: 'page' }, head, h('div', { class: 'panel' }, h('p', { role: 'alert', text: picker.error }), button('Try again', loadList))));
        return;
      }
      if (!picker.list) {
        swap(host, h('div', { class: 'page' }, head, h('p', { class: 'muted', text: 'Loading scenarios...' })));
        return;
      }
      const chosen = picker.list.find((s) => s.id === picker.selected) || picker.list[0];
      swap(host, h('div', { class: 'page' }, head, h('div', { class: 'nl-picker' },
        h('ul', { class: 'panel nl-list' }, picker.list.map((s) => h('li', null,
          h('button', { type: 'button', class: 'nl-row', 'aria-pressed': String(s === chosen), onclick: () => { picker.selected = s.id; paintPicker(); } },
            h('span', { class: 'code', text: s.id.toUpperCase() }), h('span', { text: s.title }), h('span', { class: 'muted', text: `Level ${s.level}` }))))),
        chosen ? h('section', { class: 'panel' },
          h('h2', { text: chosen.title }),
          h('p', { text: chosen.symptom }),
          h('p', { class: 'muted', text: `Devices: ${chosen.devices.join(', ')}` }),
          h('div', { class: 'btn-row', role: 'group', 'aria-label': 'Mode' }, MODES.map(([id, label]) => h('button', {
            type: 'button', class: 'btn btn-sm', 'aria-pressed': String(picker.mode === id), onclick: () => { picker.mode = id; paintPicker(); }
          }, label))),
          h('p', { class: 'muted', text: picker.mode === 'guided' ? 'Answers are marked as you send them.' : 'Answers are saved and not marked.' }),
          h('button', { type: 'button', class: 'btn btn-primary', onclick: () => startRun(chosen.id, picker.mode) }, 'Start')) : null)));
    }

    async function loadList() {
      picker.error = '';
      picker.list = null;
      paintPicker();
      try {
        picker.list = await api('GET', '/api/scenarios');
      } catch (err) {
        picker.error = err.message;
      }
      if (!run) paintPicker();
    }

    async function startRun(scenarioId, mode) {
      try {
        const { sessionId, view } = await api('POST', '/api/sessions', { scenarioId, mode });
        openRun(sessionId, view, mode);
      } catch (err) {
        if (run) endRun(); // a lost run that cannot restart goes back to the list
        picker.error = err.message;
        paintPicker();
      }
    }

    /* ---------------------------------------------------------- run state */

    const withCli = (view) => view.devices.filter((d) => d.os !== 'none');
    const promptsOf = (view) => Object.fromEntries(view.devices.map((d) => [d.name, d.prompt]));

    function openRun(sessionId, view, mode) {
      run = {
        sessionId, view, mode,
        open: [], active: null, logs: {}, history: {}, prompts: promptsOf(view),
        cleared: new Set(), unread: new Set(), evidence: new Map(),
        answers: {}, marks: {}, side: 'questions',
        map: window.innerWidth >= NARROW, debrief: null, queue: Promise.resolve(),
        started: Date.now(), seconds: 0, lost: '',
        device: (name) => view.devices.find((d) => d.name === name)
      };
      paintWorkspace();
      clearInterval(clock);
      clock = setInterval(() => {
        if (!run || run.debrief) return;
        run.seconds = Math.floor((Date.now() - run.started) / 1000);
        parts.clock.textContent = fmtTime(run.seconds);
      }, 1000);
    }

    function endRun() {
      clearInterval(clock);
      run = null;
      parts = null;
    }

    // One request at a time per run, so typed-ahead commands run once each, in order.
    function send(action, body, onDone) {
      const mine = run;
      const next = mine.queue.then(async () => {
        if (run !== mine || mine.lost) return undefined;
        try {
          const result = await api('POST', `/api/sessions/${mine.sessionId}/${action}`, typeof body === 'function' ? body() : body);
          return run === mine ? onDone(result) : undefined;
        } catch (err) {
          if (run !== mine) return undefined;
          if (err.status === 404 || err.status === 0) {
            mine.lost = err.status === 404 ? 'The server no longer has this run.' : err.message;
            paintLost();
          } else {
            inform('Request failed', [h('p', { text: err.message })]);
          }
          return undefined;
        }
      });
      mine.queue = next;
      return next;
    }

    const logOf = (device) => { run.logs[device] = run.logs[device] || []; return run.logs[device]; };

    function openDevice(name) {
      if (!run.open.includes(name)) run.open.push(name);
      run.active = name;
      run.unread.delete(name);
      if (window.innerWidth < NARROW) run.map = false; // the narrow map covers the console
      paintDevices();
      parts.console.focus();
    }

    const consoleHandlers = {
      submit(device, line) {
        if (line.trim()) (run.history[device] = run.history[device] || []).push(line);
        const entry = { prompt: '', cmd: line, lines: [], approximate: false };
        send('command', () => {
          entry.prompt = run.prompts[device];
          logOf(device).push(entry);
          paintDevices();
          return { device, line };
        }, (res) => {
          entry.lines = res.lines;
          entry.approximate = res.approximate;
          run.prompts[device] = res.prompt;
          if (device !== run.active) run.unread.add(device);
          paintDevices();
        });
      },
      help(device, line) {
        send('help', { device, line: `${line}?` }, ({ words }) => {
          logOf(device).push({ prompt: run.prompts[device], cmd: `${line}?`, lines: words.map((w) => `  ${w}`), approximate: false });
          paintDevices();
        });
      },
      complete(device, line) {
        return send('complete', { device, line }, (res) => res.line).then((done) => done || line);
      },
      interrupt(device, line, live) {
        const entry = { prompt: run.prompts[device], cmd: `${line}^C`, lines: [], approximate: false };
        const add = () => { logOf(device).push(entry); paintDevices(); return { device, line: '\u0003' }; };
        if (!live) { add(); return; }
        send('command', add, (res) => {
          entry.lines = res.lines;
          entry.approximate = res.approximate;
          paintDevices();
        });
      },
      clear(device) {
        run.logs[device] = [];
        run.cleared.add(device);
        paintDevices();
      },
      isEvidence: (device, text) => run.evidence.has(`${device}|${text}`),
      evidence(device, text) {
        const key = `${device}|${text}`;
        if (run.evidence.has(key)) run.evidence.delete(key);
        else run.evidence.set(key, { device, text: text.trim() });
        announce(run.evidence.has(key) ? 'Added to evidence.' : 'Removed from evidence.');
        paintEvidence();
        paintDevices();
      }
    };

    /* ---------------------------------------------------------- workspace */

    function paintWorkspace() {
      const { view } = run;
      const map = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      map.setAttribute('viewBox', '0 0 900 270');
      parts = {
        clock: h('span', { 'aria-label': 'Elapsed time', text: '00:00' }),
        side: h('div', { class: 'nl-pane' }),
        sidetabs: h('div', { class: 'nl-sidetabs' }),
        evidence: h('div', { class: 'nl-evidence' }),
        map,
        tip: h('div', { class: 'nl-tip', text: 'Click a device to open its CLI' }),
        tabs: h('div', { class: 'nl-tabs' }),
        terminal: h('div', { class: 'nl-terminal', id: 'nl-panel', role: 'tabpanel' }),
        console: createConsole(consoleHandlers)
      };
      parts.topo = h('section', { class: 'nl-topo', 'aria-label': 'Network topology' }, map, parts.tip,
        h('details', { class: 'nl-textmap' }, h('summary', { text: 'Device and link list' }),
          h('ul', null, view.devices.map((d) => h('li', { text: `${d.name} (${d.kind})${d.addresses.map((a) => `, ${a.iface} ${a.ip}`).join('')}` }))),
          h('ul', null, view.links.map(([a, b]) => h('li', { text: `${a} to ${b}` })))));

      const select = (label, options) => {
        const node = h('select', { 'aria-label': label }, h('option', { value: '', text: label }), options.map(([value, text]) => h('option', { value, text })));
        return node;
      };
      parts.device = select('Faulty device', withCli(view).map((d) => [d.name, d.name]));
      parts.category = select('Category', view.categories.map((c) => [c.id, c.label]));
      parts.why = h('input', { type: 'text', 'aria-label': 'Explanation', placeholder: 'Explain the fault in one sentence (optional)' });
      parts.confirm = button('Confirm diagnosis', confirmDiagnosis, 'btn-primary');

      swap(host, h('div', { class: 'nl' },
        h('header', { class: 'nl-head' },
          h('h1', { text: `${view.id.toUpperCase()} · ${view.title}` }),
          h('span', { class: 'nl-mode', text: MODES.find(([id]) => id === run.mode)[1] }),
          parts.clock,
          button('Back to list', leaveToList),
          button('Reset network', resetNetwork),
          button('Check fix', checkFix, 'btn-primary')),
        h('div', { class: 'nl-body' },
          h('aside', { class: 'nl-side' }, parts.sidetabs, parts.side, parts.evidence),
          h('div', { class: 'nl-main' }, parts.topo, parts.tabs, parts.terminal)),
        h('footer', { class: 'nl-diag' }, h('strong', { text: 'My diagnosis' }), parts.device, parts.category, parts.why,
          parts.confirm)));
      paintSide();
      paintEvidence();
      paintDevices();
    }

    function paintLost() {
      swap(parts.terminal, h('div', { class: 'nl-empty', role: 'alert' }, h('p', { text: run.lost }),
        button('Start again', () => startRun(run.view.id, run.mode), 'btn-primary')));
    }

    function paintDevices() {
      drawMap(parts.map, run.view, { active: run.active, fault: run.debrief && run.debrief.device, tip: parts.tip, onOpen: openDevice });
      parts.topo.hidden = !run.map;
      const focused = parts.tabs.contains(document.activeElement) && document.activeElement.getAttribute('role') === 'tab';
      const tabs = h('div', { role: 'tablist', 'aria-label': 'Open devices', onkeydown: moveTab }, run.open.map((name, i) => h('button', {
        type: 'button', role: 'tab', class: 'btn btn-sm', 'aria-selected': String(name === run.active), 'aria-controls': 'nl-panel',
        tabindex: name === run.active ? '0' : '-1', title: `Alt+${i + 1}`, onclick: () => openDevice(name)
      }, `${name}${run.prompts[name].includes('(config') ? ' *' : ''}${run.unread.has(name) ? ' •' : ''}`)));
      swap(parts.tabs, tabs, h('span', { class: 'nl-spacer' }), button(`${run.map ? 'Hide' : 'Show'} topology (Alt+T)`, toggleMap));
      if (run.lost) return;
      if (!run.active) {
        swap(parts.terminal, h('div', { class: 'nl-empty' }, h('p', { text: run.map ? 'Select a device on the map to open its CLI.' : 'Select a device on the map to open its CLI. Show the topology first (Alt+T).' })));
        return;
      }
      if (parts.console.root.parentNode !== parts.terminal) swap(parts.terminal, parts.console.root);
      parts.console.show(run);
      if (focused) parts.tabs.querySelector('[aria-selected="true"]').focus();
    }

    // Arrow keys move along the tabs and keep focus there (ARIA tab pattern).
    function moveTab(e) {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = (run.open.indexOf(run.active) + step + run.open.length) % run.open.length;
      openDevice(run.open[next]);
      parts.tabs.querySelectorAll('[role="tab"]')[next].focus();
    }

    function toggleMap() {
      run.map = !run.map;
      paintDevices();
    }

    function paintSide() {
      swap(parts.sidetabs, [['ticket', 'Ticket'], ['questions', 'Questions']].map(([id, label]) => h('button', {
        type: 'button', class: 'btn btn-sm', 'aria-pressed': String(run.side === id), onclick: () => { run.side = id; paintSide(); }
      }, label)));
      if (run.side === 'ticket') {
        swap(parts.side, h('p', { text: run.view.symptom }), h('p', { class: 'muted', text: `Level ${run.view.level}` }));
        return;
      }
      swap(parts.side, run.view.questions.map(questionCard));
    }

    function questionCard(question, index) {
      const result = h('div', { class: 'nl-result', role: 'status' });
      const mark = (correct) => {
        result.className = `nl-result ${correct === true ? 'nl-ok' : correct === false ? 'nl-bad' : ''}`;
        result.textContent = correct === null ? 'Saved. Checked at the end.' : correct ? 'Correct' : 'Not correct. Look again.';
      };
      const submit = (value) => {
        if (!value.trim()) return;
        run.answers[question.id] = value;
        send('answer', { questionId: question.id, value }, ({ correct }) => { run.marks[question.id] = correct; mark(correct); });
      };
      const given = run.answers[question.id] || '';
      let control;
      if (question.type === 'device') {
        control = h('div', null, withCli(run.view).map((d) => h('label', { class: 'nl-choice' },
          h('input', { type: 'radio', name: question.id, checked: given === d.name, onchange: () => submit(d.name) }), ` ${d.name}`)));
      } else {
        const input = h('input', { type: 'text', 'aria-label': question.text, value: given });
        control = h('form', { class: 'nl-answer', onsubmit: (e) => { e.preventDefault(); submit(input.value); } },
          input, h('button', { type: 'submit', class: 'btn btn-sm' }, 'Answer'));
      }
      if (question.id in run.marks) mark(run.marks[question.id]);
      return h('div', { class: 'nl-q' }, h('p', { text: `${index + 1}. ${question.text}` }), control, result);
    }

    function paintEvidence() {
      const items = [...run.evidence].map(([key, item]) => h('li', null, h('strong', { text: item.device }), h('code', { text: item.text }),
        h('button', { type: 'button', class: 'btn btn-sm', 'aria-label': 'Remove evidence', onclick: () => { run.evidence.delete(key); paintEvidence(); paintDevices(); } }, 'x')));
      swap(parts.evidence, h('strong', { text: `Evidence (${run.evidence.size})` }),
        items.length ? h('ul', null, items) : h('p', { class: 'muted', text: 'Click an output line to keep it (Ctrl+Shift+M from the keyboard).' }));
    }

    /* ---------------------------------------------------------- diagnosis, fix, leaving */

    function confirmDiagnosis() {
      const device = parts.device.value;
      const category = parts.category.value;
      if (!device || !category || !run.evidence.size) {
        inform('Diagnosis not ready', [h('p', { text: 'Choose a device and a category, and keep at least one line of evidence.' })]);
        return;
      }
      const explanation = parts.why.value;
      send('diagnosis', { device, category, evidence: [...run.evidence.values()], explanation }, (res) => {
        if (!res.debrief) {
          inform('Not the root cause', [h('p', { text: `${res.attemptsLeft} attempts left. Keep investigating.` })]);
          return;
        }
        run.debrief = res.debrief;
        const correct = res.correct;
        const reopen = button('View debrief', () => showDebrief(correct, explanation), 'btn-primary');
        parts.confirm.replaceWith(reopen);
        paintDevices();
        showDebrief(res.correct, explanation);
      });
    }

    function showDebrief(correct, explanation) {
      const { debrief, view } = run;
      const category = view.categories.find((c) => c.id === debrief.category).label;
      inform(correct ? 'Correct diagnosis' : 'Root cause revealed', [
        h('p', { text: `Fault: ${category} on ${debrief.device}.` }),
        explanation ? h('p', { class: 'muted', text: `Your explanation: ${explanation}` }) : null,
        debrief.solution.map((step) => h('div', null, h('strong', { text: step.device }), h('pre', { class: 'nl-solution', text: step.commands.join('\n') }))),
        h('ul', null, view.questions.map((q) => h('li', { text: `${q.text} ${debrief.answers.find((a) => a.id === q.id).answer} (you: ${run.answers[q.id] || 'no answer'})` }))),
        h('p', { class: 'muted', text: 'Fix it on the device, then use Check fix.' })
      ]);
    }

    function checkFix() {
      send('check', {}, ({ results, passed }) => {
        inform(passed ? 'Fix confirmed' : 'Not fixed yet', [h('ul', { class: 'nl-checks' }, results.map((r) => h('li', {
          class: r.passed ? 'nl-ok' : 'nl-bad', text: `${r.passed ? 'PASS' : 'FAIL'}  ${r.label}`
        })))]);
      });
    }

    async function resetNetwork() {
      if (!await ask('Reset the network?', 'Every change you made on the devices is undone. Evidence and answers are kept.', 'Cancel', 'Reset')) return;
      send('reset', {}, ({ view }) => {
        run.prompts = promptsOf(view);
        run.open.forEach((name) => logOf(name).push({ notice: '--- Network reset ---' }));
        paintDevices();
      });
    }

    const midRun = () => Boolean(run && !run.debrief && !run.lost);
    const confirmLeave = () => ask('Leave the Network Lab run?', 'The run ends and its device changes are lost.', 'Stay', 'Leave');

    // Called by the shell before it switches to another view.
    async function leave() {
      if (midRun() && !await confirmLeave()) return false;
      if (run) endRun();
      return true;
    }

    async function leaveToList() {
      if (await leave()) loadList();
    }

    document.addEventListener('keydown', (e) => {
      if (!run || !host.isConnected || !e.altKey || document.getElementById('dlg').open) return;
      if (e.key.toLowerCase() === 't') { e.preventDefault(); toggleMap(); }
      const n = Number(e.key);
      if (n && run.open[n - 1]) { e.preventDefault(); openDevice(run.open[n - 1]); }
    });

    window.addEventListener('beforeunload', (e) => {
        if (!midRun()) return;
        e.preventDefault();
        e.returnValue = '';
    });

    function view() {
      if (!run) {
        if (location.protocol === 'file:') paintPicker();
        else loadList();
      }
      return host;
    }

    return { view, leave, openRun };
  };
})();
