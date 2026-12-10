/* FortiGate Troubleshooting Lab — UI layer.
   Talks only to window.FGT_SCENARIOS, window.FGT_DATASET and window.FGTLab (see docs/ui-contract.md).
   Anti-spoiler rule: scenario.rootCause / pipeline / decodes / interview are never read here.
   Everything answer-related comes from session.decodeLine() or the debrief object. */
(function () {
  'use strict';

  const { CLIEngine, Storage, QuizEngine } = window.FGTLab;
  const SCENARIOS = window.FGT_SCENARIOS || [];
  const DATA = window.FGT_DATASET || {};
  const PROV = CLIEngine.PROVENANCE_LABELS;
  const CATS = CLIEngine.ROOT_CAUSE_CATEGORIES;
  const MODE_LABEL = { guided: 'Guided', solo: 'Solo', interview: 'Interview' };
  const QUIZ_FOR_SCENARIO = { 'implicit-deny': 'debug-flow', rpf: 'debug-flow', 'ipsec-phase2': 'ipsec', 'wrong-nat': 'session-nat', 'ipsec-phase1': 'ipsec', 'vip-unreachable': 'debug-flow', 'conserve-mode': 'mixed', 'ha-out-of-sync': 'mixed', 'sdwan-member': 'mixed', 'ldap-group': 'mixed', 'https-warning': 'mixed', 'webfilter-block': 'mixed' };

  const app = {
    view: 'home',
    run: null,
    quiz: null,
    pickId: SCENARIOS[0] ? SCENARIOS[0].id : null,
    pickMode: 'guided',
    filters: { cat: new Set(), status: new Set(), diff: new Set(), q: '' },
    refQuery: '',
    localBlock: 0
  };

  /* ------------------------------------------------------------ helpers */

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function h(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'value') node.value = v;
        else if (k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'open') node[k] = Boolean(v);
        else if (k === 'style') node.style.cssText = v;
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : String(v));
      });
    }
    append(node, kids);
    return node;
  }

  function append(node, kids) {
    kids.flat(Infinity).forEach((kid) => {
      if (kid === null || kid === undefined || kid === false) return;
      node.appendChild(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    });
    return node;
  }

  const SVGNS = 'http://www.w3.org/2000/svg';
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h1M3.5 12h1M3.5 18h1"/>',
    cards: '<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
    chart: '<path d="M3 21h18"/><path d="M7 17v-6M12 17V6M17 17v-4"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    minus: '<path d="M5 12h14"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    play: '<path d="m6 4 14 8-14 8z"/>',
    terminal: '<path d="m4 17 6-6-6-6M12 19h8"/>',
    eyeoff: '<path d="M9.9 4.2A10 10 0 0 1 12 4c7 0 10 8 10 8a17 17 0 0 1-3 4.2M6.6 6.6A17 17 0 0 0 2 12s3 8 10 8a10 10 0 0 0 5.4-1.6"/><path d="M2 2l20 20"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    kb: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    network: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
    flask: '<path d="M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flag: '<path d="M4 22V4M4 4h12l-2 4 2 4H4"/>'
  };

  function icon(name, extra) {
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('class', `icon ${extra || ''}`.trim());
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    s.innerHTML = ICONS[name] || '';
    return s;
  }

  // Like replaceChildren, but skips null/false kids instead of printing "null".
  function swap(node, ...kids) {
    node.replaceChildren();
    return append(node, kids);
  }

  function srOnly(text) { return h('span', { class: 'sr-only', text }); }

  function fmtTime(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function words(text) { return (text || '').trim().split(/\s+/).filter(Boolean).length; }

  function catLabel(id) { const c = CATS.find((x) => x.id === id); return c ? c.label : (id || '—'); }

  function announce(msg, assertive) {
    const node = document.getElementById(assertive ? 'sr-assertive' : 'sr-polite');
    node.textContent = '';
    setTimeout(() => { node.textContent = msg; }, 40);
  }

  function speakable(text) { return String(text).replace(/=/g, ' equals ').replace(/->/g, ' to '); }

  function download(filename, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = h('a', { href: url, download: filename });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function copyText(text) {
    const fallback = () => {
      const ta = h('textarea', { style: 'position:fixed;left:-9999px', value: text });
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (_e) { /* clipboard unavailable */ }
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(fallback);
    } else fallback();
    announce('Copied to clipboard.');
  }

  function provTier(p) { return (p && PROV[p.tier]) ? p.tier : 'synthetic'; }
  const PROV_SHORT = { docs: 'Docs', kb: 'Fortinet KB', adapted: 'Adapted', synthetic: 'Synthetic' };
  const PROV_ICON = { docs: 'file', kb: 'kb', adapted: 'edit', synthetic: 'flask' };

  function provBadge(p) {
    const tier = provTier(p);
    const label = (p && p.label) || PROV[tier];
    const btn = h('button', {
      type: 'button',
      class: `prov prov-${tier}`,
      'aria-label': `Source: ${label}. Press Enter for details.`,
      'aria-expanded': 'false',
      'aria-haspopup': 'dialog'
    }, icon(PROV_ICON[tier], 'icon-sm'), h('span', { class: 'prov-label', text: PROV_SHORT[tier] }));
    btn.addEventListener('click', (e) => { e.stopPropagation(); togglePopover(btn, { ...p, tier, label }); });
    return btn;
  }

  /* ------------------------------------------------------------ popover */

  let popoverAnchor = null;

  function togglePopover(anchor, p) {
    const pop = document.getElementById('popover');
    if (popoverAnchor === anchor && !pop.hidden) { closePopover(); return; }
    closePopover();
    popoverAnchor = anchor;
    anchor.setAttribute('aria-expanded', 'true');
    const explain = {
      docs: 'Copied or closely based on docs.fortinet.com.',
      kb: 'From a Fortinet staff knowledge-base article on community.fortinet.com.',
      adapted: 'Format comes from a Fortinet source; values were changed to fit this ticket.',
      synthetic: 'Written for the simulator. Verify the exact wording on a real device.'
    }[p.tier];
    swap(pop, 
      h('h3', { text: p.label }),
      h('p', { class: 'small', text: explain }),
      p.note ? h('p', { class: 'small muted', text: p.note }) : null,
      p.sourceUrl ? h('p', { class: 'url', text: p.sourceUrl }) : h('p', { class: 'small muted', text: 'No source link for this item.' }),
      h('div', { class: 'btn-row', style: 'margin-top:10px' },
        p.sourceUrl ? h('button', { type: 'button', class: 'btn btn-sm', onclick: () => copyText(p.sourceUrl) }, icon('copy', 'icon-sm'), 'Copy link') : null,
        h('button', { type: 'button', class: 'btn btn-sm btn-ghost', onclick: () => closePopover(true) }, 'Close'))
    );
    pop.hidden = false;
    const r = anchor.getBoundingClientRect();
    const top = Math.min(r.bottom + 6, window.innerHeight - pop.offsetHeight - 8);
    const left = Math.min(Math.max(8, r.left), window.innerWidth - pop.offsetWidth - 8);
    pop.style.top = `${top}px`;
    pop.style.left = `${left}px`;
    pop.querySelector('button').focus();
  }

  function closePopover(returnFocus) {
    const pop = document.getElementById('popover');
    if (pop.hidden) return;
    pop.hidden = true;
    if (popoverAnchor) {
      popoverAnchor.setAttribute('aria-expanded', 'false');
      if (returnFocus && popoverAnchor.isConnected) popoverAnchor.focus();
    }
    popoverAnchor = null;
  }

  document.addEventListener('click', (e) => {
    const pop = document.getElementById('popover');
    if (!pop.hidden && !pop.contains(e.target)) closePopover();
  });
  document.getElementById('popover').addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); closePopover(true); }
  });

  /* ------------------------------------------------------------ dialog */

  let dialogResolve = null;

  function openDialog({ title, body, actions, onCancelValue }) {
    const dlg = document.getElementById('dlg');
    if (dlg.open) { dlg.close(); }
    const returnTo = document.activeElement;
    return new Promise((resolve) => {
      dialogResolve = (v) => {
        dialogResolve = null;
        if (dlg.open) dlg.close();
        if (returnTo && returnTo.isConnected) returnTo.focus();
        resolve(v);
      };
      const foot = h('div', { class: 'dlg-foot' });
      let autoBtn = null;
      (actions || []).forEach((a) => {
        const b = h('button', {
          type: 'button',
          class: `btn ${a.kind === 'primary' ? 'btn-primary' : ''} ${a.kind === 'danger' ? 'btn-danger' : ''}`,
          onclick: () => { if (a.validate && !a.validate()) return; dialogResolve(a.value); }
        }, a.label);
        if (a.id) b.id = a.id;
        if (a.disabled) b.disabled = true;
        if (a.autofocus) autoBtn = b;
        foot.appendChild(b);
      });
      swap(dlg, h('div', { class: 'dlg-body' }, h('h2', { id: 'dlg-title', text: title }), body || []), foot);
      dlg.oncancel = (e) => { e.preventDefault(); if (dialogResolve) dialogResolve(onCancelValue === undefined ? null : onCancelValue); };
      dlg.showModal();
      if (autoBtn) autoBtn.focus();
    });
  }

  /* ------------------------------------------------------------ settings */

  function applySettings() {
    const s = Storage.getSettings();
    document.documentElement.style.setProperty('--term-size', `${s.terminalFontSize || 13}px`);
    document.documentElement.style.setProperty('--bottom-h', `${s.bottomPanelHeight || 220}px`);
    document.documentElement.classList.toggle('reduced-motion', Boolean(s.reducedMotion));
    const term = $('.term');
    if (term) term.classList.toggle('nowrap', s.terminalWrap === false);
  }

  function reducedMotion() {
    return Storage.getSettings().reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function openSettings() {
    const s = Storage.getSettings();
    const save = (patch) => { Storage.updateSettings(patch); applySettings(); if (app.view === 'scenarios') render(); };
    const sel = (id, label, options, value, key, cast) => h('div', { class: 'field' },
      h('label', { for: id, text: label }),
      h('select', { id, onchange: (e) => save({ [key]: cast(e.target.value) }) },
        options.map(([v, t]) => h('option', { value: v, text: t, selected: String(v) === String(value) || null }))));
    const chk = (id, label, value, key) => h('label', { class: 'field-row', for: id },
      h('input', { type: 'checkbox', id, checked: value, onchange: (e) => save({ [key]: e.target.checked }) }), label);

    const body = [
      sel('set-timer', 'Interview timer', [[5, '5 minutes'], [10, '10 minutes'], [15, '15 minutes'], [20, '20 minutes']], s.interviewTimerMinutes, 'interviewTimerMinutes', Number),
      sel('set-font', 'Terminal text size', [[13, '13 px'], [14, '14 px'], [15, '15 px']], s.terminalFontSize, 'terminalFontSize', Number),
      chk('set-gate', 'Require a Guided or Solo solve before Interview', s.requireGuidedBeforeInterview, 'requireGuidedBeforeInterview'),
      chk('set-wrap', 'Wrap long terminal lines', s.terminalWrap !== false, 'terminalWrap'),
      chk('set-motion', 'Reduce motion', s.reducedMotion, 'reducedMotion'),
      s.orientationDismissed ? h('div', null, h('button', {
        type: 'button', class: 'btn btn-sm',
        onclick: (e) => { save({ orientationDismissed: false }); e.target.disabled = true; e.target.textContent = 'Tips will show on Home'; if (app.view === 'home') render(); }
      }, 'Show Home tips again')) : null,
      h('h3', { text: 'Keyboard shortcuts', style: 'margin-top:8px' }),
      h('dl', { class: 'shortcut-list small' },
        [['Ctrl+K', 'Focus the command line'], ['Alt+1 / 2 / 3', 'Switch bottom tabs'], ['Ctrl+Shift+M', 'Jump to output lines to mark'],
          ['Ctrl+Enter', 'Open Confirm diagnosis'], ['F6', 'Move between workspace regions'], ['Space / Enter', 'Mark or unmark the focused line'],
          ['Up / Down', 'Command history, or move between output lines'], ['Ctrl+C', 'Stop a running trace'], ['1–4, Enter', 'Answer and continue in Recall Quiz']]
          .map(([k, d]) => [h('dt', null, h('kbd', { text: k })), h('dd', { style: 'margin:0', text: d })]))
    ];
    openDialog({ title: 'Settings', body, actions: [{ label: 'Done', value: true, kind: 'primary', autofocus: true }] });
  }

  /* ------------------------------------------------------------ nav + routing */

  const NAV = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'workspace', label: 'Ticket', icon: 'terminal' },
    { id: 'scenarios', label: 'Scenarios', icon: 'list' },
    { id: 'labs', label: 'Labs', icon: 'flask' },
    { id: 'netlab', label: 'Network Lab', icon: 'network' },
    { id: 'exam', label: 'Exam', icon: 'file' },
    { id: 'quiz', label: 'Quiz', icon: 'cards' },
    { id: 'progress', label: 'Progress', icon: 'chart' },
    { id: 'reference', label: 'Reference', icon: 'book' }
  ];

  function interviewActive() {
    return Boolean(app.run && app.run.mode === 'interview' && !app.run.debrief);
  }

  function renderRail() {
    const list = document.getElementById('rail-list');
    const locked = interviewActive();
    let due = 0;
    try { due = QuizEngine.getDueCount(); } catch (_e) { due = 0; }
    swap(list, ...NAV.filter((n) => n.id !== 'workspace' || app.run).map((n) => {
      const current = app.view === n.id;
      const isLocked = locked && n.id !== 'workspace';
      const btn = h('button', {
        type: 'button',
        class: `rail-item ${isLocked ? 'is-locked' : ''}`,
        'aria-current': current ? 'page' : null,
        'aria-describedby': isLocked ? 'rail-lock-note' : null,
        onclick: () => navigate(n.id)
      }, icon(n.icon), h('span', { text: n.label }),
      n.id === 'quiz' && due > 0 && !isLocked ? h('span', { class: 'rail-badge', 'aria-label': `${due} due`, text: due > 99 ? '99+' : String(due) }) : null,
      isLocked ? h('span', { class: 'rail-lock' }, icon('lock', 'icon-sm')) : null);
      return h('li', null, btn);
    }), h('li', { class: 'sr-only', id: 'rail-lock-note', text: 'Locked during an Interview run. Leaving ends the run.' }));
    const st = document.getElementById('open-settings');
    swap(st, icon('sliders'), h('span', { text: 'Settings' }));
  }

  async function navigate(view) {
    if (view === app.view && view !== 'quiz') return;
    if (app.view === 'netlab' && view !== 'netlab' && !await netlab.leave()) return;
    if (app.view === 'workspace' && view !== 'workspace' && app.run) {
      if (interviewActive()) {
        const ok = await openDialog({
          title: 'Leave the Interview run?',
          body: [h('p', { text: 'Leaving ends the run and saves it as Abandoned. In a real interview you would not get to step away.' })],
          actions: [{ label: 'Stay in interview', value: false, autofocus: true }, { label: 'Abandon and leave', value: true, kind: 'danger' }]
        });
        if (!ok) return;
        abandonRun();
      } else if (app.run.debrief) {
        closeRun();
      } else {
        const st = app.run.session.getState();
        if (st.hasDebugLeftOn) {
          app.run.bannerTriggered = true;
          app.run.bannerDismissed = false;
          renderBanner(st);
          const leaveAnyway = await openDialog({
            title: 'Debug output is still enabled',
            body: [h('p', { text: 'On a real FortiGate leaving debug enabled consumes CPU. Stay to run diagnose debug disable and diagnose debug reset, or leave anyway?' })],
            actions: [{ label: 'Stay to clean up', value: false, autofocus: true }, { label: 'Leave anyway', value: true, kind: 'danger' }]
          });
          if (!leaveAnyway) return;
        }
        suspendRun();
      }
    }
    if (view === 'quiz') app.quiz = null;
    app.view = view;
    render();
    const main = document.getElementById('main');
    main.scrollTop = 0;
    if (view !== 'workspace') main.focus({ preventScroll: true });
  }

  function render() {
    closePopover();
    renderRail();
    renderBanners();
    const main = document.getElementById('main');
    const views = { home: viewHome, scenarios: viewScenarios, workspace: viewWorkspace, quiz: quiz.view, progress: progress.view, reference: reference.view, netlab: netlab.view, labs: () => window.FGTLabsView({ h, swap, icon, provBadge, copyText, announce, openDialog, rerender: render, hero, diagramSVG }), exam: () => window.FGTExamView({ h, swap, icon, announce, openDialog, hero }) };
    swap(main, (views[app.view] || viewHome)());
    applySettings();
    if (app.view === 'workspace' && app.run) afterWorkspaceMount();
  }

  /* ------------------------------------------------------------ storage banners */

  function renderBanners() {
    const host = document.getElementById('app-banners');
    const st = Storage.getStatus();
    const kids = [];
    if (st.status === 'unavailable') {
      kids.push(h('div', { class: 'banner banner-warn', role: 'status' }, icon('alert'),
        h('p', null, h('strong', { text: 'Warning: ' }), 'Progress can’t be saved in this browser because storage is blocked. You can still practise. Export your progress before closing the window.'),
        h('button', { type: 'button', class: 'btn btn-sm', onclick: () => download('fortigate-lab-progress.json', Storage.exportJSON()) }, icon('download', 'icon-sm'), 'Export progress')));
    } else if (st.status === 'corrupt') {
      kids.push(h('div', { class: 'banner banner-danger', role: 'alert' }, icon('alert'),
        h('p', null, h('strong', { text: 'Saved progress is unreadable. ' }), 'Nothing has been deleted, and new progress is not being saved until you import a valid backup or reset. Export the raw data to keep a copy first.'),
        h('div', { class: 'btn-row' },
          h('button', { type: 'button', class: 'btn btn-sm', onclick: () => download('fortigate-lab-raw-backup.txt', String(st.rawCorruptData || '')) }, icon('download', 'icon-sm'), 'Export raw data'),
          h('button', { type: 'button', class: 'btn btn-sm', onclick: () => pickImport() }, icon('upload', 'icon-sm'), 'Import progress'),
          h('button', { type: 'button', class: 'btn btn-sm btn-danger', onclick: () => confirmReset() }, 'Reset progress'))));
    }
    swap(host, ...kids);
  }

  function pickImport() {
    const input = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      input.remove();
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = Storage.importJSON(String(reader.result || ''));
        announce(res.message, !res.ok);
        render();
        openDialog({ title: res.ok ? 'Progress imported' : 'Import failed', body: [h('p', { text: res.message })], actions: [{ label: 'OK', value: true, kind: 'primary', autofocus: true }] });
      };
      reader.onerror = () => announce('Could not read that file.', true);
      reader.readAsText(file);
    });
    document.body.appendChild(input);
    input.click();
  }

  async function confirmReset() {
    const field = h('input', { type: 'text', id: 'reset-word', autocomplete: 'off', spellcheck: 'false', 'aria-describedby': 'reset-help' });
    const body = [
      h('p', { text: 'This deletes every saved run, lab result, exam attempt, quiz box and setting in this browser, and the Network Lab run history on the local server. It cannot be undone. Export first if you might want it back.' }),
      h('div', { class: 'field' }, h('label', { for: 'reset-word', text: 'Type RESET to confirm' }), field, h('span', { id: 'reset-help', class: 'small muted', text: 'Capital letters.' }))
    ];
    const p = openDialog({
      title: 'Reset all progress?',
      body,
      actions: [{ label: 'Cancel', value: false, autofocus: true }, { label: 'Reset progress', value: true, kind: 'danger', id: 'reset-go', disabled: true }]
    });
    field.addEventListener('input', () => { document.getElementById('reset-go').disabled = field.value !== 'RESET'; });
    field.focus();
    const ok = await p;
    if (!ok) return;
    const res = Storage.resetAll(field.value);
    announce(res.message, true);
    applySettings();
    render();
  }

  /* ------------------------------------------------------------ topology */

  function diagramSVG(model, options) {
    const d = window.FGTLab.Topology.render(model, options);
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${d.width} ${d.height}`);
    svg.setAttribute('class', 'topo-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', d.label);
    // Wide diagrams never grow past their natural size.
    svg.style.maxWidth = `${Math.round(d.width * (options && options.wide ? 1.1 : 1))}px`;
    svg.innerHTML = d.markup;
    return svg;
  }

  function topologySVG(scenario, failingHopId, compact, isFaultOnly, wide) {
    return diagramSVG(window.FGTLab.Topology.fromScenario(scenario.topology, compact), { fail: failingHopId, faultOnly: isFaultOnly, wide });
  }

  /* ------------------------------------------------------------ home */

  // Page banner: title, optional progress meter, counts, and a decorative terminal of commands only.
  function hero({ title, text, stats, done, total, doneLabel }) {
    return h('header', { class: 'hero' },
      h('div', { class: 'hero-body' },
        h('h1', { text: title, tabindex: '-1' }),
        h('p', { text }),
        total ? [h('div', { class: 'hero-meter', 'aria-hidden': 'true' }, Array.from({ length: total }, (_, i) => h('i', { class: i < done ? 'on' : '' }))),
          h('div', { class: 'hero-meter-label', text: `${done} of ${total} ${doneLabel}` })] : null,
        h('div', { class: 'hero-stats' }, stats.map(([n, label]) => h('div', null, h('b', { text: String(n) }), h('span', { text: label }))))),
      h('pre', { class: 'hero-term', 'aria-hidden': 'true', text: 'FGT # diagnose debug flow filter addr 10.0.0.5\nFGT # diagnose debug flow trace start 10\nFGT # diagnose debug enable\n...\nFGT # diagnose debug disable\nFGT # diagnose debug reset\nFGT # \u2588' }));
  }

  const solvedTickets = () => SCENARIOS.filter((sc) => Storage.getScenarioSummary(sc.id).status.startsWith('Solved')).length;

  function viewHome() {
    const s = Storage.getSettings();
    const rollup = Storage.getProgressRollup(SCENARIOS);
    let due = 0;
    try { due = QuizEngine.getDueCount(); } catch (_e) { due = 0; }
    const first = SCENARIOS.find((sc) => sc.id === 'implicit-deny') || SCENARIOS[0];
    const nextNew = rollup.perScenario.find((r) => r.status === 'New');
    const suggested = rollup.totalRuns === 0 ? first : (SCENARIOS.find((sc) => nextNew && sc.id === nextNew.scenarioId) || first);
    const resume = app.run && !app.run.debrief ? app.run : null;

    const seq = ['Filter', 'Trace', 'Enable debug', 'Generate traffic', 'Read', 'Clean up'];

    const ticketCard = (() => {
      const sc = resume ? resume.scenario : suggested;
      return h('section', { class: 'panel ticket-card', 'aria-labelledby': 'home-ticket-h' },
        h('div', { class: 'field-row' }, h('span', { class: 'ticket-code', text: sc.ticketCode }),
          h('span', { class: 'chip', text: resume ? `${MODE_LABEL[resume.mode]} run in progress` : (rollup.totalRuns === 0 ? 'Suggested first ticket' : 'Next new ticket') })),
        h('h2', { id: 'home-ticket-h', text: sc.title, style: 'margin-top:4px' }),
        h('blockquote', { text: sc.symptom }),
        h('div', { class: 'btn-row' },
          resume
            ? h('button', { type: 'button', class: 'btn btn-primary', onclick: () => navigate('workspace') }, icon('terminal'), `Resume ${sc.ticketCode}`)
            : h('button', { type: 'button', class: 'btn btn-primary', onclick: () => startRun(sc, 'guided') }, icon('play'), rollup.totalRuns === 0 ? 'Start first ticket (Guided)' : `Start ${sc.ticketCode} (Guided)`),
          h('button', { type: 'button', class: 'btn', onclick: () => navigate('scenarios') }, 'Browse scenarios')));
    })();

    return h('div', { class: 'page' },
      h('div', { class: 'home' },
        h('div', { class: 'home-intro' },
          hero({
            title: 'FortiGate Troubleshooting Lab',
            text: 'Work broken-network tickets on a simulated FortiOS CLI (TKT-001 to 004 use 7.4, TKT-005 onward use 8.0). Find the output line that proves the fault, then read the debrief.',
            done: solvedTickets(), total: SCENARIOS.length, doneLabel: 'tickets solved',
            stats: [[SCENARIOS.length, 'Tickets'], [(window.FGT_LABS || []).length, 'Config labs'], [(window.FGT_EXAM || []).length, 'Exam questions']]
          }),
          h('ol', { class: 'seq-rail', style: 'border:1px solid var(--divider);border-radius:12px;list-style:none', 'aria-label': 'The debug sequence every ticket practises' },
            seq.map((step, i) => [i ? h('li', { class: 'seq-sep', 'aria-hidden': 'true' }) : null,
              h('li', { class: 'seq-step', style: 'height:28px;font-size:13px' }, h('span', { class: 'mono muted', text: `${i + 1}` }), step)]))),
        s.orientationDismissed ? null : h('section', { class: 'panel orientation', 'aria-labelledby': 'orient-h' },
          h('div', { class: 'field-row', style: 'justify-content:space-between' }, h('h2', { id: 'orient-h', text: 'How the lab works' }),
            h('button', { type: 'button', class: 'btn btn-sm btn-ghost', onclick: () => { Storage.updateSettings({ orientationDismissed: true }); render(); } }, icon('x', 'icon-sm'), 'Hide tips')),
          h('div', { class: 'orientation-steps' },
            h('div', null, h('h3', { text: 'Each session is a ticket' }), h('p', { class: 'muted', text: 'You get a symptom and a topology. Run commands, generate traffic, and click the output line that shows the fault. The answer stays hidden until you confirm.' })),
            h('div', null, h('h3', { text: 'Work the debug sequence' }), h('p', { class: 'seq-inline', text: 'filter > trace > enable > traffic > read > clean up' }), h('p', { class: 'muted', text: 'Guided mode ticks each step. Leaving debug on costs you the cleanup point.' })),
            h('div', null, h('h3', { text: 'Check where output came from' }),
              h('div', { class: 'btn-row', style: 'margin:4px 0' }, ['docs', 'kb', 'adapted', 'synthetic'].map((t) => provBadge({ tier: t, label: PROV[t], sourceUrl: '', note: '' }))),
              h('p', { class: 'muted', text: 'Synthetic lines are simulator text. Verify them on a real FortiGate.' })))),
        ticketCard,
        h('div', { class: 'stack' },
          h('section', { class: 'panel', 'aria-labelledby': 'home-quiz-h' },
            h('h2', { id: 'home-quiz-h', text: 'Recall quiz' }),
            due > 0
              ? [h('p', null, h('span', { class: 'stat-big', text: String(due) }), h('span', { class: 'muted', text: due === 1 ? ' item due' : ' items due' })),
                h('button', { type: 'button', class: 'btn', style: 'margin-top:8px', onclick: () => { navigate('quiz').then(() => quiz.start('mixed')); } }, 'Review due items')]
              : [h('p', { class: 'muted', text: 'Nothing due. Practise a set anyway?' }), h('button', { type: 'button', class: 'btn', style: 'margin-top:8px', onclick: () => navigate('quiz') }, 'Choose a set')]),
          h('section', { class: 'panel', 'aria-labelledby': 'home-prog-h' },
            h('h2', { id: 'home-prog-h', text: 'Progress' }),
            rollup.totalRuns
              ? h('p', null, h('span', { class: 'stat-big', text: String(rollup.totalRuns) }), h('span', { class: 'muted', text: rollup.totalRuns === 1 ? ' run saved' : ' runs saved' }))
              : h('p', { class: 'muted', text: 'No runs yet. Finish a ticket to see your progress here.' }),
            h('div', { class: 'btn-row', style: 'margin-top:8px' },
              rollup.totalRuns ? h('button', { type: 'button', class: 'btn', onclick: () => navigate('progress') }, 'View progress') : null,
              h('button', { type: 'button', class: 'btn btn-ghost', onclick: pickImport }, icon('upload', 'icon-sm'), 'Import progress'))))));
  }

  /* ------------------------------------------------------------ scenarios */

  function scenarioRows() {
    const f = app.filters;
    const q = f.q.trim().toLowerCase();
    return SCENARIOS.map((sc) => ({ sc, sum: Storage.getScenarioSummary(sc.id) })).filter(({ sc, sum }) => {
      if (f.cat.size && !f.cat.has(sc.category)) return false;
      if (f.status.size && !f.status.has(sum.status)) return false;
      if (f.diff.size && !f.diff.has(sc.difficulty)) return false;
      if (q && !`${sc.ticketCode} ${sc.title} ${sc.symptom} ${sc.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function dots(n) {
    return h('span', { class: 'dots', 'aria-label': `Difficulty ${n} of 3` },
      [1, 2, 3].map((i) => h('span', { class: i <= n ? '' : 'off', 'aria-hidden': 'true', text: '●' })));
  }

  function interviewGate(sc) {
    const s = Storage.getSettings();
    if (!s.requireGuidedBeforeInterview) return { locked: false };
    const sum = Storage.getScenarioSummary(sc.id);
    return sum.hasSolvedOnce ? { locked: false } : { locked: true, reason: 'Solve this ticket once in Guided or Solo to unlock Interview (Settings).' };
  }

  function modeSwitch(current, onPick, gate) {
    const modes = ['guided', 'solo', 'interview'];
    const group = h('div', { class: 'segmented', role: 'radiogroup', 'aria-label': 'Mode' });
    const buttons = modes.map((m) => {
      const lockedM = m === 'interview' && gate.locked;
      return h('button', {
        type: 'button', role: 'radio', 'aria-checked': String(m === current), tabindex: m === current ? '0' : '-1',
        disabled: lockedM, title: lockedM ? gate.reason : null,
        onclick: () => onPick(m)
      }, lockedM ? icon('lock', 'icon-sm') : null, MODE_LABEL[m], lockedM ? srOnly(' (locked)') : null);
    });
    group.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const enabled = modes.filter((m) => !(m === 'interview' && gate.locked));
      const idx = enabled.indexOf(current);
      const next = enabled[(idx + (e.key === 'ArrowRight' ? 1 : enabled.length - 1)) % enabled.length];
      onPick(next, true);
    });
    append(group, buttons);
    return group;
  }

  function viewScenarios() {
    const rows = scenarioRows();
    if (!rows.find((r) => r.sc.id === app.pickId) && rows[0]) app.pickId = rows[0].sc.id;
    const pick = SCENARIOS.find((sc) => sc.id === app.pickId);
    const cats = [...new Set(SCENARIOS.map((sc) => sc.category))];
    const statuses = ['New', 'Attempted', 'Solved', 'Solved clean'];

    const checkbox = (setName, value, label) => h('label', null,
      h('input', {
        type: 'checkbox', checked: app.filters[setName].has(value),
        onchange: (e) => { const st = app.filters[setName]; if (e.target.checked) st.add(value); else st.delete(value); rerenderPicker(); }
      }), label);

    const filters = h('aside', { class: 'filters', 'aria-label': 'Filters' },
      h('fieldset', null, h('legend', { text: 'Category' }), cats.map((c) => checkbox('cat', c, c))),
      h('fieldset', null, h('legend', { text: 'Status' }), statuses.map((s) => checkbox('status', s, s))),
      h('fieldset', null, h('legend', { text: 'Difficulty' }), [1, 2, 3].map((d) => checkbox('diff', d, `${d} of 3`))));

    const tbody = h('tbody');
    rows.forEach(({ sc, sum }) => {
      const tr = h('tr', {
        'data-id': sc.id, tabindex: sc.id === app.pickId ? '0' : '-1', 'aria-selected': String(sc.id === app.pickId),
        onclick: () => { app.pickId = sc.id; rerenderPicker(sc.id); },
        ondblclick: () => openTicket(sc)
      },
      h('td', { class: 'code', text: sc.ticketCode }),
      h('td', null, sc.title),
      h('td', { class: 'muted', text: sc.category }),
      h('td', null, dots(sc.difficulty)),
      h('td', { class: `status-word ${sum.status.startsWith('Solved') ? 'solved' : ''}` },
        sum.status.startsWith('Solved') ? icon('check', 'icon-sm') : null, ` ${sum.status}`));
      tr.addEventListener('keydown', (e) => {
        const all = $$('tbody tr', tr.closest('table'));
        const i = all.indexOf(tr);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const next = all[i + (e.key === 'ArrowDown' ? 1 : -1)];
          if (next) { app.pickId = next.dataset.id; rerenderPicker(next.dataset.id); }
        } else if (e.key === 'Enter') { e.preventDefault(); openTicket(sc); }
      });
      tbody.appendChild(tr);
    });

    const table = rows.length
      ? h('table', { class: 'tbl', 'aria-label': 'Tickets. Use arrow keys to move, Enter to open.' },
        h('thead', null, h('tr', null, ['Ticket', 'Title', 'Category', 'Difficulty', 'Status'].map((t) => h('th', { scope: 'col', text: t })))), tbody)
      : h('p', { class: 'muted', text: 'No tickets match these filters. Clear a filter to see more.' });

    let detail = h('aside', { class: 'panel detail' }, h('p', { class: 'muted', text: 'Select a ticket to see its details.' }));
    if (pick) {
      const sum = Storage.getScenarioSummary(pick.id);
      const gate = interviewGate(pick);
      if (app.pickMode === 'interview' && gate.locked) app.pickMode = 'guided';
      detail = h('aside', { class: 'panel detail', 'aria-labelledby': 'detail-h' },
        h('span', { class: 'ticket-code mono', style: 'color:var(--accent);font-weight:600', text: pick.ticketCode }),
        h('h2', { id: 'detail-h', text: pick.title }),
        h('p', { class: 'symptom', text: pick.symptom }),
        h('dl', { class: 'kv' },
          h('dt', { text: 'Impact' }), h('dd', { text: pick.impact }),
          h('dt', { text: 'Reported' }), h('dd', { text: pick.reportedAt }),
          h('dt', { text: 'FortiOS' }), h('dd', { text: pick.fortiosVersion }),
          h('dt', { text: 'Estimate' }), h('dd', { text: `${pick.estimatedMinutes} min` }),
          h('dt', { text: 'Your best' }), h('dd', { text: sum.hasSolvedOnce ? `${sum.status} in ${MODE_LABEL[sum.bestMode]}${sum.bestInterviewSeconds ? `, interview ${fmtTime(sum.bestInterviewSeconds)}` : ''}` : (sum.attempts ? `${sum.attempts} attempt(s), not solved` : '—') })),
        h('div', { class: 'topo-thumb' }, topologySVG(pick, null, true)),
        h('div', { class: 'stack' },
          modeSwitch(app.pickMode, (m, keyboard) => {
            app.pickMode = m; rerenderPicker();
            if (keyboard) { const b = $('.detail [role="radio"][aria-checked="true"]'); if (b) b.focus(); }
          }, gate),
          gate.locked ? h('p', { class: 'small muted' }, icon('lock', 'icon-sm'), ` ${gate.reason}`) : null,
          h('div', null, h('button', { type: 'button', class: 'btn btn-primary', onclick: () => openTicket(pick) }, icon('play'), `Open ticket in ${MODE_LABEL[app.pickMode]}`))));
    }

    return h('div', { class: 'page' },
      hero({
        title: 'Scenarios', text: 'Pick a ticket and a mode.',
        done: solvedTickets(), total: SCENARIOS.length, doneLabel: 'tickets solved',
        stats: [1, 2, 3].map((d) => [SCENARIOS.filter((sc) => sc.difficulty === d).length, `Difficulty ${d} of 3`])
      }),
      h('div', { class: 'toolbar' },
        h('div', { class: 'field' }, h('label', { for: 'sc-search', class: 'sr-only', text: 'Search tickets' }),
          h('input', { type: 'search', id: 'sc-search', placeholder: 'Search tickets', value: app.filters.q, oninput: (e) => { app.filters.q = e.target.value; rerenderPicker(null, true); } }))),
      h('div', { class: 'picker' }, filters, h('div', null, table), detail));
  }

  function rerenderPicker(focusId, keepSearchFocus) {
    render();
    if (keepSearchFocus) { const s = $('#sc-search'); s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
    if (focusId) { const tr = $(`tbody tr[data-id="${focusId}"]`); if (tr) tr.focus(); }
  }

  function openTicket(sc) {
    const gate = interviewGate(sc);
    const mode = app.pickMode === 'interview' && gate.locked ? 'guided' : app.pickMode;
    startRun(sc, mode);
  }

  /* ------------------------------------------------------------ run lifecycle */

  async function startRun(scenario, mode) {
    const settings = Storage.getSettings();
    const timerSeconds = (settings.interviewTimerMinutes || 10) * 60;

    if (mode === 'interview') {
      const go = await openDialog({
        title: `Interview run: ${scenario.ticketCode}`,
        body: [
          h('p', { text: scenario.title }),
          h('ul', { class: 'dlg-rules' },
            h('li', { text: `You have ${settings.interviewTimerMinutes || 10} minutes. The timer starts when you press Start interview.` }),
            h('li', { text: 'Hints, ? help, Tab completion, Decode and the sequence rail are off.' }),
            h('li', { text: 'You get one confirm. A wrong answer ends the run and shows the model answer.' }),
            h('li', { text: 'Your diagnosis needs marked lines, a root-cause category and a walkthrough of at least 20 words.' }),
            h('li', { text: 'The timer pauses only if the window is hidden for more than 30 seconds. Leaving the workspace ends the run.' }))
        ],
        actions: [{ label: 'Cancel', value: false }, { label: 'Start interview', value: true, kind: 'primary', autofocus: true }]
      });
      if (!go) return;
    }

    if (app.run && !app.run.debrief) {
      const ok = await openDialog({
        title: `Abandon ${app.run.scenario.ticketCode}?`,
        body: [h('p', { text: `You have an unfinished ${MODE_LABEL[app.run.mode]} run. Starting ${scenario.ticketCode} saves it as Abandoned.` })],
        actions: [{ label: 'Keep current run', value: false, autofocus: true }, { label: 'Abandon and start', value: true, kind: 'danger' }]
      });
      if (!ok) return;
      abandonRun();
    } else if (app.run) {
      closeRun();
    }

    // First run writes the defaults (plan §1.1 step 5).
    Storage.updateSettings({});
    const session = CLIEngine.createSession(scenario, mode, { timerSeconds });
    app.run = {
      scenario, session, mode,
      debrief: null, recorded: false,
      category: '', explanation: '',
      tab: mode === 'interview' ? 'diagnosis' : 'decode',
      decodeLineId: null,
      history: [], histIdx: 0, lastTabValue: null,
      cleanupQueue: [], bannerTriggered: false, bannerDismissed: false, idleTimer: null,
      feedback: null, trafficNote: '', markNote: '',
      timer: mode === 'interview' ? { limit: timerSeconds, startedAt: Date.now(), paused: 0, hiddenAt: null, announced: new Set(), expired: false, interval: null } : null
    };
    app.view = 'workspace';
    render();
    const input = $('.term-input');
    if (input) input.focus();
  }

  function commitRecord() {
    const run = app.run;
    if (!run || run.recorded) return;
    const d = run.session.getDebrief() || run.debrief;
    if (!d) return;
    Storage.recordRun(d);
    run.recorded = true;
  }

  function closeRun() {
    commitRecord();
    stopRunTimers();
    app.run = null;
  }

  function suspendRun() {
    if (app.run && app.run.idleTimer) { clearTimeout(app.run.idleTimer); app.run.idleTimer = null; }
  }

  function abandonRun() {
    const run = app.run;
    if (!run) return;
    if (!run.debrief) {
      const res = run.session.abandonRun();
      run.debrief = res.debrief;
    }
    closeRun();
  }

  function stopRunTimers() {
    const run = app.run;
    if (!run) return;
    if (run.idleTimer) clearTimeout(run.idleTimer);
    if (run.timer && run.timer.interval) clearInterval(run.timer.interval);
  }

  window.addEventListener('pagehide', () => { if (app.run && app.run.debrief) commitRecord(); });

  /* ------------------------------------------------------------ workspace */

  function viewWorkspace() {
    const run = app.run;
    if (!run) {
      return h('div', { class: 'page' }, h('h1', { text: 'No ticket open' }),
        h('p', { class: 'muted', style: 'margin:8px 0 16px', text: 'Pick a scenario to start a run.' }),
        h('button', { type: 'button', class: 'btn btn-primary', onclick: () => navigate('scenarios') }, 'Browse scenarios'));
    }
    const sc = run.scenario;
    const st = run.session.getState();

    const head = h('header', { class: 'ws-head', 'data-region': 'header', tabindex: '-1' },
      h('span', { class: 'code', text: sc.ticketCode }),
      h('h1', { title: sc.title, text: sc.title }),
      h('span', { class: `chip mode-pill ${run.mode === 'interview' ? 'chip-accent' : ''}`, text: MODE_LABEL[run.mode] }),
      run.timer ? h('span', { class: 'timer', id: 'ws-timer', role: 'timer', 'aria-label': 'Time left' }, icon('clock', 'icon-sm'), h('span', { class: 'timer-val', text: fmtTime(run.timer.limit) }), h('span', { class: 'timer-note sr-only' })) : null,
      h('span', { id: 'ws-head-action' }));

    const left = h('div', { class: 'ws-left', 'data-region': 'left', tabindex: '-1', 'aria-label': 'Ticket details' },
      h('section', { 'aria-labelledby': 'tk-h' },
        h('h2', { id: 'tk-h' }, 'Ticket', h('span', { class: 'chip', text: `Reported ${sc.reportedAt}` })),
        h('p', { class: 'ticket-symptom', text: sc.symptom }),
        h('dl', { class: 'kv' }, h('dt', { text: 'Impact' }), h('dd', { text: sc.impact }), h('dt', { text: 'FortiOS' }), h('dd', { text: sc.fortiosVersion }))),
      h('section', { 'aria-labelledby': 'topo-h' },
        h('div', { class: 'field-row', style: 'justify-content:space-between;margin-bottom:6px' },
          h('h2', { id: 'topo-h', style: 'margin:0', text: 'Topology' }),
          h('button', { type: 'button', class: 'btn btn-sm btn-ghost topo-expand-btn', onclick: openTopologyModal }, 'Expand')),
        h('div', { id: 'ws-topo' })),
      h('section', { 'aria-labelledby': 'traffic-h' },
        h('h2', { id: 'traffic-h', text: 'Generate traffic' }),
        h('div', { class: 'stack', style: 'gap:6px' }, sc.traffic.map((t) => h('button', {
          type: 'button', class: 'btn traffic-btn', onclick: () => doTraffic(t)
        }, icon('play', 'icon-sm'), h('span', { text: t.label })))),
        h('p', { class: 'small muted', id: 'traffic-note', style: 'margin-top:6px', 'aria-live': 'polite' })),
      h('section', { id: 'ws-hints', 'aria-labelledby': 'hints-h' }));

    const tabs = [];
    if (st.decodeAccess.visible) tabs.push({ id: 'decode', label: 'Decode' });
    tabs.push({ id: 'diagnosis', label: 'My diagnosis' }, { id: 'debrief', label: 'Debrief' });
    if (!tabs.find((t) => t.id === run.tab)) run.tab = 'diagnosis';

    const tablist = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Analysis', 'data-region': 'tabs' },
      tabs.map((t) => h('button', {
        type: 'button', role: 'tab', class: 'tab', id: `tab-${t.id}`, 'aria-controls': `panel-${t.id}`,
        'aria-selected': String(run.tab === t.id), tabindex: run.tab === t.id ? '0' : '-1',
        onclick: () => selectTab(t.id)
      })));
    tablist.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const ids = tabs.map((t) => t.id);
      let i = ids.indexOf(run.tab);
      if (e.key === 'ArrowLeft') i = (i + ids.length - 1) % ids.length;
      else if (e.key === 'ArrowRight') i = (i + 1) % ids.length;
      else if (e.key === 'Home') i = 0;
      else i = ids.length - 1;
      selectTab(ids[i], true);
    });

    const bottom = h('div', { class: 'bottom', id: 'ws-bottom' }, tablist,
      tabs.map((t) => h('div', { class: 'tabpanel', role: 'tabpanel', id: `panel-${t.id}`, 'aria-labelledby': `tab-${t.id}`, tabindex: '0', hidden: run.tab !== t.id })));

    const right = h('div', { class: 'ws-right' },
      h('div', { id: 'ws-seq' }),
      h('div', { id: 'ws-banner' }),
      h('div', { class: 'term-wrap' },
        h('div', { class: 'term', id: 'term', role: 'log', 'aria-label': 'Terminal output', 'aria-live': 'off', 'data-region': 'term', tabindex: '-1' })),
      h('div', { class: 'term-input-row', 'data-region': 'input' },
        h('label', { for: 'term-input', class: 'sr-only', text: 'FortiGate command line' }),
        h('span', { class: 'ps', 'aria-hidden': 'true', text: st.prompt }),
        h('input', { id: 'term-input', class: 'term-input', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-describedby': 'term-input-note' }),
        h('span', { class: 'input-note', id: 'term-input-note', text: run.mode === 'interview' ? '? and Tab are off in Interview' : '? for help, Tab to complete' })),
      h('div', { class: 'mark-bar', id: 'ws-markbar' }),
      h('div', { class: 'pipe', id: 'ws-pipe', role: 'region', 'aria-label': 'Packet pipeline' }),
      h('div', {
        class: 'splitter', role: 'separator', tabindex: '0', 'aria-orientation': 'horizontal', 'aria-label': 'Resize bottom panel',
        'aria-valuemin': '120', 'aria-valuemax': '420', 'aria-valuenow': String(Storage.getSettings().bottomPanelHeight || 220)
      }),
      bottom);

    return h('div', { class: 'ws' }, head, h('div', { class: 'ws-body' }, left, right));
  }

  function afterWorkspaceMount() {
    const run = app.run;
    const term = $('#term');
    const st = run.session.getState();
    if (!st.outputBlocks.length) {
      term.appendChild(h('p', { class: 'term-empty', text: run.mode === 'interview' ? 'Type a command and press Enter.' : 'Type a command and press Enter. Type ? for the commands available at any point.' }));
    }
    st.outputBlocks.forEach((b) => term.appendChild(renderBlock(b, st.prompt)));
    wireTerminal(term);
    wireInput($('#term-input'));
    wireSplitter($('.splitter'));
    if (run.timer && !run.timer.interval && !run.timer.expired && !run.debrief) {
      run.timer.interval = setInterval(tickTimer, 1000);
    }
    if (run.timer) tickTimer();
    refreshWorkspace();
    term.scrollTop = term.scrollHeight;
  }

  function refreshWorkspace() {
    const run = app.run;
    if (!run || app.view !== 'workspace') return;
    if (run.debrief) run.debrief = run.session.getDebrief() || run.debrief;
    const st = run.session.getState();
    renderHeadAction();
    renderTopology();
    renderHints(st);
    renderSeq(st);
    renderBanner(st);
    renderMarkBar(st);
    renderPipeline();
    renderTabLabels(st);
    renderPanel(run.tab);
    updateLineStates(st);
    renderRail();
  }

  function renderHeadAction() {
    const run = app.run;
    const host = $('#ws-head-action');
    swap(host, run.debrief
      ? h('button', { type: 'button', class: 'btn btn-sm', onclick: () => navigate('scenarios') }, 'Close ticket')
      : h('button', { type: 'button', class: 'btn btn-sm btn-danger', onclick: confirmAbandon }, 'Abandon'));
  }

  async function confirmAbandon() {
    const ok = await openDialog({
      title: 'Abandon this run?',
      body: [h('p', { text: 'It will be saved as Abandoned. The debrief will not be shown.' })],
      actions: [{ label: 'Keep working', value: false, autofocus: true }, { label: 'Abandon run', value: true, kind: 'danger' }]
    });
    if (!ok) return;
    abandonRun();
    app.view = 'scenarios';
    render();
    announce('Run abandoned.', true);
  }

  function openTopologyModal() {
    const run = app.run;
    if (!run) return;
    const pipe = run.debrief && run.debrief.pipeline ? run.debrief.pipeline : null;
    const failing = pipe ? pipe.failingHopId : null;
    const isFaultOnly = Boolean(pipe && pipe.stages.some((s) => s.status === 'fault') && !pipe.stages.some((s) => s.status === 'drop'));
    openDialog({
      title: `${run.scenario.ticketCode} Topology`,
      body: [h('div', { class: 'topo-modal-wrap' }, topologySVG(run.scenario, failing, false, isFaultOnly, true))],
      actions: [{ label: 'Close', value: true, autofocus: true }]
    });
  }

  function renderTopology() {
    const run = app.run;
    const pipe = run.debrief && run.debrief.pipeline ? run.debrief.pipeline : null;
    const failing = pipe ? pipe.failingHopId : null;
    const isFaultOnly = Boolean(pipe && pipe.stages.some((s) => s.status === 'fault') && !pipe.stages.some((s) => s.status === 'drop'));
    swap($('#ws-topo'), topologySVG(run.scenario, failing, false, isFaultOnly));
  }

  function renderHints(st) {
    const host = $('#ws-hints');
    const hs = st.hints;
    if (!hs.visible) {
      swap(host, h('h2', { id: 'hints-h', text: 'Assists off' }),
        h('p', { class: 'assists-off', text: 'Interview mode: hints, ? help, Tab completion and Decode are disabled.' }));
      return;
    }
    const finished = Boolean(app.run.debrief);
    swap(host, 
      h('h2', { id: 'hints-h' }, 'Hints', h('span', { class: 'small', text: `${hs.usedCount} of ${hs.maxHints} used` })),
      h('ul', { class: 'hint-list' }, hs.rungs.map((r) => {
        if (r.used) {
          return h('li', null, h('div', { class: 'hint-used' }, icon('check', 'icon-sm'), ` Hint ${r.rung}: ${r.title}`), h('p', { class: 'hint-text', text: r.text }));
        }
        const cost = app.run.mode === 'solo' ? 'costs 1 rubric point' : 'free, but counted';
        return h('li', null,
          h('button', {
            type: 'button', class: 'btn hint-btn', disabled: r.locked || finished,
            'aria-describedby': r.locked ? `hint-lock-${r.rung}` : null,
            onclick: () => useHint(r.rung)
          }, h('span', null, `Hint ${r.rung} of ${hs.maxHints}: ${r.title}`), h('span', { class: 'cost', text: cost })),
          r.locked ? h('span', { class: 'lock-reason', id: `hint-lock-${r.rung}` }, icon('lock', 'icon-sm'), ` Locked: ${r.lockReason}`) : null);
      })));
  }

  function useHint(n) {
    const res = app.run.session.useHint(n);
    if (!res.ok) { announce(res.message, true); return; }
    refreshWorkspace();
    announce(`Hint ${n}: ${res.hint.text}`);
    const btns = $$('#ws-hints .hint-btn:not(:disabled)');
    if (btns[0]) btns[0].focus(); else { const t = $$('#ws-hints .hint-text').pop(); if (t) { t.tabIndex = -1; t.focus(); } }
  }

  function renderSeq(st) {
    const host = $('#ws-seq');
    if (!st.sequence.visible) { swap(host, ); return; }
    const words = { done: 'done', current: 'next', pending: 'not started' };
    swap(host, h('nav', { class: 'seq-rail', 'aria-label': 'Debug sequence progress' },
      h('span', { class: 'seq-title', text: 'Sequence' }),
      h('ol', null, st.sequence.steps.map((s, i) => [
        i ? h('li', { class: 'seq-sep', 'aria-hidden': 'true' }) : null,
        h('li', { class: `seq-step ${s.status}`, 'aria-current': s.status === 'current' ? 'step' : null },
          s.status === 'done' ? icon('check', 'icon-sm') : null, s.label, srOnly(`: ${words[s.status]}`))]))));
  }

  function triggerBanner() {
    const run = app.run;
    if (!run) return;
    if (run.session.getState().hasDebugLeftOn) {
      run.bannerTriggered = true;
      run.bannerDismissed = false;
      renderBanner(run.session.getState());
    }
  }

  function resetIdle() {
    const run = app.run;
    if (!run) return;
    if (run.idleTimer) clearTimeout(run.idleTimer);
    run.idleTimer = setTimeout(() => { if (app.run === run && app.view === 'workspace') triggerBanner(); }, 60000);
  }

  function renderBanner(st) {
    const run = app.run;
    const host = $('#ws-banner');
    if (!st.hasDebugLeftOn) { run.bannerTriggered = false; run.bannerDismissed = false; }
    const show = st.hasDebugLeftOn && run.bannerTriggered && !run.bannerDismissed;
    const had = host.childElementCount > 0;
    if (!show) { swap(host, ); return; }
    if (had) return;
    swap(host, h('div', { class: 'banner banner-warn', role: 'alert', style: `z-index:var(--z-banner)` },
      icon('alert'),
      h('p', null, h('strong', { text: 'Warning: ' }), 'Debug output is still enabled. On a real unit this keeps consuming CPU.'),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn btn-sm', onclick: insertCleanup }, icon('terminal', 'icon-sm'), 'Insert cleanup commands'),
        h('button', { type: 'button', class: 'btn btn-sm btn-ghost', onclick: () => { run.bannerDismissed = true; renderBanner(run.session.getState()); $('#term-input').focus(); } }, 'Dismiss'))));
  }

  function insertCleanup() {
    const run = app.run;
    const cmds = String(run.session.getState().cleanupCommandHint || '').split(';').map((c) => c.trim()).filter(Boolean);
    const input = $('#term-input');
    input.disabled = false;
    input.value = cmds.shift() || '';
    run.cleanupQueue = cmds;
    input.focus();
    announce(`Inserted ${input.value}. Press Enter to run it.${cmds.length ? ' The next cleanup command fills in after.' : ''}`);
  }

  function renderMarkBar(st) {
    const run = app.run;
    const host = $('#ws-markbar');
    const n = st.markedLineIds.length;
    if (run.debrief) {
      swap(host, h('span', { class: 'mark-count', text: `Marked: ${n} of ${st.maxMarkedLines}` }),
        h('span', { class: 'mark-reason', text: 'Run finished. You can still run cleanup commands.' }));
      return;
    }
    const chk = run.session.canConfirm(run.category, run.explanation);
    swap(host, 
      h('span', { class: 'mark-count', 'aria-live': 'polite', text: `Marked: ${n} of ${st.maxMarkedLines} lines` }),
      h('button', { type: 'button', class: 'btn btn-sm btn-ghost', disabled: !n, onclick: clearMarks }, 'Clear marks'),
      run.mode !== 'interview' && st.attempts ? h('span', { class: 'attempts', text: st.attempts > st.maxAttempts ? `Attempt ${st.attempts} (${st.maxAttempts}/${st.maxAttempts} used)` : `Attempt ${st.attempts} of ${st.maxAttempts} used` }) : null,
      h('span', { class: 'mark-reason', id: 'confirm-reason', text: run.markNote || (chk.allowed ? '' : chk.reason) }),
      st.canReveal ? h('button', { type: 'button', class: 'btn btn-sm', onclick: doReveal }, icon('eyeoff', 'icon-sm'), 'Reveal & debrief') : null,
      h('button', {
        type: 'button', class: 'btn btn-primary btn-sm', id: 'confirm-btn',
        'aria-disabled': chk.allowed ? null : 'true', 'aria-describedby': 'confirm-reason',
        onclick: openConfirm
      }, icon('flag', 'icon-sm'), 'Confirm diagnosis'));
  }

  function clearMarks() {
    const res = app.run.session.clearMarks();
    app.run.markNote = '';
    refreshWorkspace();
    announce(`Marks cleared. ${res.markedLineIds.length} lines marked.`);
  }

  function renderPipeline() {
    const run = app.run;
    const host = $('#ws-pipe');
    if (!run.debrief || !run.debrief.pipeline) {
      swap(host, h('span', { class: 'pipe-title', text: 'Packet pipeline' }),
        h('span', { class: 'pipe-hidden', role: 'status' }, icon('eyeoff', 'icon-sm'), 'Hidden until you confirm a diagnosis'));
      return;
    }
    if (host.querySelector('ol')) return;
    const p = run.debrief.pipeline;
    const detail = h('span', { class: 'pipe-detail', 'aria-live': 'polite' });
    const statusWord = { passed: 'passed', drop: 'packet dropped', fault: 'wrong result', 'not-reached': 'not reached' };
    const stageIcon = (st) => (st === 'passed' ? 'check' : (st === 'drop' ? 'x' : (st === 'fault' ? 'alert' : 'minus')));
    const stageBadge = (s) => {
      if (s.status === 'drop') return h('span', { text: ` ${s.statusLabel || 'DROP'}` });
      if (s.status === 'fault') return h('span', { text: ` ${s.statusLabel || 'WRONG RESULT'}` });
      return null;
    };
    const rm = reducedMotion();
    const ol = h('ol', { 'aria-label': `${p.type === 'packet' ? 'Packet pipeline' : 'Control plane'} stages` },
      p.stages.map((s, i) => [
        i ? h('li', { class: 'stage-sep', 'aria-hidden': 'true', text: '›' }) : null,
        h('li', {
          class: `stage ${s.status}`, tabindex: '0', title: s.detail,
          style: rm ? 'opacity:1;animation:none' : `animation-delay:${i * 200}ms`,
          'aria-label': `${s.label} stage: ${statusWord[s.status] || s.status}. ${s.detail}`,
          onfocus: () => { detail.textContent = s.detail; },
          onclick: () => { detail.textContent = s.detail; }
        }, icon(stageIcon(s.status), 'icon-sm'),
        s.label, stageBadge(s))]));
    swap(host, h('span', { class: 'pipe-title', text: p.type === 'packet' ? 'Packet pipeline' : 'Control plane' }), ol, detail);
    const problem = p.stages.find((s) => s.status === 'drop' || s.status === 'fault');
    if (problem) detail.textContent = problem.detail;
  }

  function renderTabLabels(st) {
    const run = app.run;
    const locked = { decode: !st.decodeAccess.unlocked, diagnosis: false, debrief: !run.debrief };
    const labels = { decode: 'Decode', diagnosis: 'My diagnosis', debrief: 'Debrief' };
    $$('.tab').forEach((t) => {
      const id = t.id.replace('tab-', '');
      swap(t, locked[id] ? icon('lock', 'icon-sm') : null, labels[id], locked[id] ? srOnly(' (locked)') : null);
    });
  }

  function selectTab(id, focus) {
    const run = app.run;
    if (!$(`#tab-${id}`)) return;
    run.tab = id;
    $$('.tab').forEach((t) => {
      const on = t.id === `tab-${id}`;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    $$('.tabpanel').forEach((p) => { p.hidden = p.id !== `panel-${id}`; });
    renderPanel(id);
    if (focus) $(`#tab-${id}`).focus();
  }

  function renderPanel(id) {
    const panel = $(`#panel-${id}`);
    if (!panel) return;
    if (id === 'decode') renderDecode(panel);
    else if (id === 'diagnosis') renderDiagnosis(panel);
    else renderDebriefPanel(panel);
  }

  function renderDecode(panel) {
    const run = app.run;
    const access = run.session.getState().decodeAccess;
    if (!access.unlocked) {
      swap(panel, h('div', { class: 'locked-panel' }, icon('lock'), h('p', { text: `Locked. ${access.reason}` })));
      return;
    }
    if (!run.decodeLineId) {
      swap(panel, h('p', { class: 'muted', text: 'Click or focus an output line to decode its fields.' }));
      return;
    }
    const d = run.session.decodeLine(run.decodeLineId);
    if (!d.unlocked) { swap(panel, h('div', { class: 'locked-panel' }, icon('lock'), h('p', { text: `Locked. ${d.reason}` }))); return; }
    swap(panel, h('div', { class: 'decode-card' },
      h('div', { class: 'field-row' }, h('h3', { text: 'Line' }), d.provenance ? provBadge(d.provenance) : null),
      h('div', { class: 'decode-line', text: d.text || '' }),
      h('p', { class: 'prose', text: d.explanation }),
      d.normalLooksLike ? h('div', null, h('h3', { text: 'What normal looks like' }), h('p', { class: 'prose', text: d.normalLooksLike })) : null));
  }

  function buildFeedbackNode(fb) {
    if (!fb) return null;
    const attemptLabel = fb.attempts > fb.maxAttempts
      ? `Attempt ${fb.attempts} (${fb.maxAttempts}/${fb.maxAttempts} used). `
      : `Attempt ${fb.attempts} of ${fb.maxAttempts}. `;
    return h('div', { class: 'feedback', role: 'status', style: 'margin-bottom:12px' }, icon('x', 'icon-sm bad-ic'),
      h('div', null, h('strong', { text: `Not the root cause. ${attemptLabel}` }), fb.message,
        fb.canReveal ? h('p', { class: 'small muted', style: 'margin-top:4px', text: 'You can keep trying, or use Reveal & debrief in the bar above.' }) : null));
  }

  function renderDiagnosis(panel) {
    const run = app.run;
    const finished = Boolean(run.debrief);
    const isInterview = run.mode === 'interview';
    const existingTa = panel.querySelector('textarea');
    if (existingTa && document.activeElement === existingTa) {
      updateWordCount();
      const fbHost = panel.querySelector('#diag-feedback');
      if (fbHost) swap(fbHost, buildFeedbackNode(run.feedback));
      return;
    }
    const ta = h('textarea', {
      id: 'diag-expl', rows: '4', disabled: finished,
      placeholder: isInterview ? 'Walk me through how you found it and how you would fix it.' : 'One sentence on what you saw and why it is the cause.',
      'aria-describedby': 'diag-wc', value: run.explanation,
      oninput: (e) => { run.explanation = e.target.value; updateWordCount(); renderMarkBar(run.session.getState()); }
    });
    swap(panel,
      h('div', { id: 'diag-feedback' }, buildFeedbackNode(run.feedback)),
      h('div', { class: 'diag' },
        h('fieldset', { class: 'cat-list' },
          h('legend', { text: 'Root-cause category' }),
          CATS.map((c) => h('label', null,
            h('input', {
              type: 'radio', name: 'rc', value: c.id, checked: run.category === c.id, disabled: finished,
              onchange: () => { run.category = c.id; renderMarkBar(run.session.getState()); }
            }), c.label))),
        h('div', { class: 'field' },
          h('label', { for: 'diag-expl', text: isInterview ? `Walk me through how you found it (at least ${CLIEngine.MIN_INTERVIEW_WORDS} words)` : 'Explanation (optional)' }),
          ta,
          h('span', { class: 'word-count', id: 'diag-wc' }))));
    updateWordCount();
  }

  function updateWordCount() {
    const run = app.run;
    const wc = $('#diag-wc');
    if (!wc) return;
    const n = words(run.explanation);
    wc.textContent = run.mode === 'interview' ? `${n} of ${CLIEngine.MIN_INTERVIEW_WORDS} words` : `${n} words`;
  }

  async function openConfirm() {
    const run = app.run;
    if (!run || run.debrief) return;
    const st = run.session.getState();
    const chk = run.session.canConfirm(run.category, run.explanation);
    if (!chk.allowed) {
      announce(chk.reason, true);
      if (!run.category || (run.mode === 'interview' && st.markedLineIds.length)) selectTab('diagnosis');
      return;
    }
    triggerBanner();
    const lineText = (id) => {
      for (const b of st.outputBlocks) { const l = b.lines.find((x) => x.lineId === id); if (l) return l.text; }
      return id;
    };
    const attemptNote = run.mode === 'interview'
      ? 'Interview mode: this is your only attempt.'
      : `This will be attempt ${st.attempts + 1} of ${st.maxAttempts}.`;
    const v = await openDialog({
      title: 'Confirm diagnosis',
      body: [
        h('p', { text: 'Marked lines:' }),
        h('ol', { class: 'dlg-lines' }, st.markedLineIds.map((id) => h('li', { text: lineText(id) }))),
        h('p', null, h('span', { class: 'muted', text: 'Root cause: ' }), catLabel(run.category)),
        run.explanation.trim() ? h('p', { class: 'small muted', text: `Explanation: ${run.explanation.trim().slice(0, 240)}${run.explanation.length > 240 ? '…' : ''}` }) : null,
        h('p', { class: 'small', text: attemptNote })
      ],
      actions: [{ label: 'Keep investigating', value: false, autofocus: true }, { label: 'Confirm diagnosis', value: true, kind: 'primary' }]
    });
    if (!v) return;
    handleOutcome(run.session.confirmDiagnosis({ category: run.category, explanation: run.explanation }));
  }

  function handleOutcome(res) {
    const run = app.run;
    if (!res.ok) { announce(res.message, true); return; }
    if (res.outcome === 'wrong') {
      run.feedback = { message: res.message, attempts: res.attempts, maxAttempts: res.maxAttempts, canReveal: res.canReveal };
      run.markNote = '';
      selectTab('diagnosis');
      refreshWorkspace();
      announce(`Not the root cause. Attempt ${res.attempts} of ${res.maxAttempts}. ${res.message}`, true);
      return;
    }
    finishRun(res.debrief, res.outcome);
  }

  async function doReveal() {
    const ok = await openDialog({
      title: 'Reveal the answer?',
      body: [h('p', { text: 'The run will be saved as Solved with reveal and the debrief opens.' })],
      actions: [{ label: 'Keep trying', value: false, autofocus: true }, { label: 'Reveal & debrief', value: true, kind: 'primary' }]
    });
    if (!ok) return;
    const res = app.run.session.revealAndDebrief();
    if (!res.ok) { announce(res.message, true); return; }
    finishRun(res.debrief, 'revealed');
  }

  const OUTCOME = {
    solved: { text: 'Solved', cls: 'ok', icon: 'check' },
    revealed: { text: 'Solved with reveal', cls: 'neutral', icon: 'eyeoff' },
    incorrect: { text: 'Incorrect', cls: 'bad', icon: 'x' },
    'time-expired': { text: 'Time expired', cls: 'bad', icon: 'clock' },
    abandoned: { text: 'Abandoned', cls: 'neutral', icon: 'minus' }
  };

  function finishRun(debrief) {
    const run = app.run;
    run.debrief = debrief;
    run.feedback = null;
    if (run.timer && run.timer.interval) { clearInterval(run.timer.interval); run.timer.interval = null; }
    const input = $('#term-input');
    if (input) input.disabled = false;
    triggerBanner();
    selectTab('debrief');
    refreshWorkspace();
    const o = OUTCOME[debrief.status] || OUTCOME.solved;
    announce(`${o.text}. Root cause: ${debrief.rootCause.summary}. The pipeline and debrief are now shown.`, true);
  }

  function renderDebriefPanel(panel) {
    const run = app.run;
    if (!run.debrief) {
      swap(panel, h('div', { class: 'locked-panel' }, icon('lock'), h('p', { text: 'Locked. The debrief opens after you confirm a diagnosis.' })));
      return;
    }
    const d = run.debrief;
    const o = OUTCOME[d.status] || OUTCOME.solved;
    const ran = d.userCommands.join('\n').toLowerCase();
    const stepMatched = (s) => (s.matchPatterns || []).some((p) => ran.includes(String(p).toLowerCase()));
    const synthCount = run.session.getState().outputBlocks.filter((b) => b.provenance && b.provenance.tier === 'synthetic' && b.kind === 'output').length;
    const isInterview = d.mode === 'interview';

    swap(panel, h('div', { class: 'debrief' },
      h('div', { class: 'debrief-head' },
        h('span', { class: `outcome ${o.cls}` }, icon(o.icon), o.text),
        h('span', { class: 'chip', text: `${MODE_LABEL[d.mode]}` }),
        h('span', { class: 'chip', text: `Time ${fmtTime(d.elapsedSeconds)}${d.pausedSeconds ? ` (paused ${fmtTime(d.pausedSeconds)})` : ''}` }),
        d.mode !== 'interview' ? h('span', { class: 'chip', text: `${d.hintsUsed} hint${d.hintsUsed === 1 ? '' : 's'}` }) : null,
        h('span', { class: 'chip', text: `${d.attempts} confirm${d.attempts === 1 ? '' : 's'}` })),
      d.hasDebugLeftOn ? h('div', { class: 'feedback', style: 'border-color:var(--warn)' }, icon('alert', 'icon-sm'),
        h('p', null, h('strong', { text: 'Warning: ' }), `Debug is still on. Run ${d.cleanupCommandHint}. The Cleanup item below updates when you do.`)) : null,
      h('section', null,
        h('div', { class: 'field-row' }, h('h3', { text: 'Root cause' }), provBadge(d.rootCause.provenance)),
        h('p', { class: 'muted small', text: catLabel(d.rootCause.category) }),
        h('p', { class: 'prose', text: d.rootCause.summary }),
        h('p', { class: 'prose' }, h('span', { class: 'muted', text: 'Fix: ' }), d.rootCause.fix)),
      h('section', null, h('h3', { class: 'sub-h', text: 'Rubric' }),
        h('ul', { class: 'rubric' }, d.rubric.map((r) => h('li', null,
          r.status === 'na'
            ? h('span', { class: 'state na' }, ' Not applicable')
            : h('span', { class: `state ${r.met ? 'met' : 'missed'}` }, icon(r.met ? 'check' : 'x', 'icon-sm'), r.met ? ' Met' : ' Missed'),
          h('span', null, r.label, h('span', { class: 'reason', text: ` ${r.reason}` })))))),
      h('div', { class: 'cols-2' },
        h('section', null, h('h3', { class: 'sub-h', text: 'Your commands' }),
          d.userCommands.length
            ? h('ol', { class: 'seq-list' }, d.userCommands.map((c) => h('li', null, h('span', { text: c }))))
            : h('p', { class: 'muted', text: 'No valid commands were run.' })),
        h('section', null, h('h3', { class: 'sub-h', text: 'Expected sequence' }),
          h('ol', { class: 'seq-list' }, d.expectedSequence.map((s) => {
            const ok = stepMatched(s);
            return h('li', null,
              icon(ok ? 'check' : (s.optional ? 'minus' : 'x'), `icon-sm ${ok ? 'ok-ic' : (s.optional ? '' : 'bad-ic')}`),
              h('span', null, s.command, srOnly(ok ? ' (you ran this)' : (s.optional ? ' (optional)' : ' (missed)')),
                s.optional ? h('span', { class: 'chip', style: 'margin-left:6px', text: 'optional' }) : null,
                h('span', { class: 'why', text: s.why })));
          })))),
      d.keyDecodes.length ? h('section', null, h('h3', { class: 'sub-h', text: 'Key lines' }),
        h('ul', { class: 'decode-list' }, d.keyDecodes.map((k) => h('li', null,
          h('div', { class: 'field-row' }, h('code', { class: 'decode-line', style: 'flex:1', text: k.sampleLine }), provBadge(k.provenance)),
          h('p', { style: 'margin-top:4px', text: k.meaning }),
          k.normalLooksLike ? h('p', { class: 'small muted', text: `Normal: ${k.normalLooksLike}` }) : null)))) : null,
      synthCount ? h('p', { class: 'small muted' }, icon('flask', 'icon-sm'), ` ${synthCount} output block${synthCount === 1 ? ' was' : 's were'} Synthetic in this run. Verify that wording on a real device.`) : null,
      h('section', null, h('h3', { class: 'sub-h', text: 'Interview answer' }),
        h('div', { class: isInterview ? 'cols-2' : '' },
          isInterview ? h('div', null, h('p', { class: 'small muted', text: 'Your answer' }), h('p', { class: 'prose', text: d.interview.userExplanation || '(no answer submitted)' })) : null,
          h('div', null, h('p', { class: 'small muted', text: 'Model answer' }), h('p', { class: 'prose', text: d.interview.modelAnswer }))),
        d.interview.selfCheckPoints && d.interview.selfCheckPoints.length ? h('fieldset', { class: 'self-check', style: 'border:0;padding:0;margin:10px 0 0' },
          h('legend', { class: 'small muted', text: 'Check your answer covered these points' }),
          d.interview.selfCheckPoints.map((p, i) => h('label', { for: `sc-${i}` }, h('input', { type: 'checkbox', id: `sc-${i}` }), p))) : null,
        d.interview.followUps && d.interview.followUps.length ? h('div', { style: 'margin-top:10px' },
          h('p', { class: 'small muted', text: 'Likely follow-up questions' }),
          h('ul', { style: 'padding-left:20px' }, d.interview.followUps.map((q) => h('li', { text: q })))) : null),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn', onclick: () => { const set = QUIZ_FOR_SCENARIO[run.scenario.id] || 'mixed'; navigate('quiz').then(() => quiz.start(set)); } }, 'Quiz these lines'),
        d.mode !== 'solo' ? h('button', { type: 'button', class: 'btn', onclick: () => startRun(run.scenario, 'solo') }, 'Retry in Solo') : h('button', { type: 'button', class: 'btn', onclick: () => startRun(run.scenario, 'solo') }, 'Retry'),
        h('button', { type: 'button', class: 'btn btn-primary', onclick: nextTicket }, 'Next ticket'))));
  }

  function nextTicket() {
    const i = SCENARIOS.findIndex((s) => s.id === app.run.scenario.id);
    app.pickId = SCENARIOS[(i + 1) % SCENARIOS.length].id;
    navigate('scenarios');
  }

  /* ------------------------------------------------------------ terminal */

  function isEvent(cmd) { return /^(Traffic generated|IKE negotiation triggered):/.test(cmd || ''); }

  function renderBlock(b, prompt) {
    const sel = Boolean(b.selectable);
    const cmdNode = isEvent(b.command)
      ? h('span', { class: 'blk-cmd event' }, icon('play', 'icon-sm'), ` ${b.command}`, h('span', { class: 'muted', text: `  ${b.timestamp || ''}` }))
      : h('span', { class: 'blk-cmd' }, h('span', { class: 'ps', text: prompt }), b.command);
    const body = h('ul', sel
      ? { class: 'blk-body', role: 'listbox', 'aria-multiselectable': 'true', 'aria-label': `Output of ${b.command}. Space marks a line.` }
      : { class: 'blk-body', role: 'list' });
    b.lines.forEach((l, i) => {
      const li = h('li', sel
        ? { class: 'tl sel', role: 'option', 'data-line': l.lineId, tabindex: i === 0 ? '0' : '-1', 'aria-selected': 'false', 'aria-label': `Line ${i + 1} of ${b.lines.length}: ${speakable(l.text)}` }
        : { class: 'tl', role: 'listitem' },
      h('span', { class: 'tl-text', text: l.text }), h('span', { class: 'tags', 'aria-hidden': 'true' }));
      body.appendChild(li);
    });
    return h('section', { class: `blk blk-${b.kind}`, 'data-block': b.blockId, 'aria-label': `${b.kind} block` },
      h('div', { class: 'blk-head' }, cmdNode,
        h('span', { class: 'blk-tools' }, provBadge(b.provenance),
          h('button', { type: 'button', class: 'btn btn-sm btn-ghost', 'aria-label': 'Copy output', title: 'Copy output', onclick: () => copyText(b.lines.map((l) => l.text).join('\n')) }, icon('copy', 'icon-sm')))),
      body);
  }

  function appendBlocks(blocks) {
    const run = app.run;
    const term = $('#term');
    const empty = term.querySelector('.term-empty');
    if (empty && blocks.length) empty.remove();
    const prompt = run.session.getState().prompt;
    blocks.forEach((b) => term.appendChild(renderBlock(b, prompt)));
    term.scrollTop = term.scrollHeight;
    if (blocks.length) {
      const lines = blocks.reduce((n, b) => n + b.lines.length, 0);
      const err = blocks.find((b) => b.kind === 'error');
      announce(err ? err.lines.map((l) => l.text).join(' ') : `${lines} new output line${lines === 1 ? '' : 's'}.`);
    }
  }

  function echoPrompt(text) {
    const term = $('#term');
    const empty = term.querySelector('.term-empty');
    if (empty) empty.remove();
    term.appendChild(h('div', { class: 'prompt-echo' }, h('span', { class: 'ps', text: app.run.session.getState().prompt }), text || ''));
    term.scrollTop = term.scrollHeight;
  }

  function updateLineStates(st) {
    const run = app.run;
    const marked = new Set(st.markedLineIds);
    const root = new Set(run.debrief ? run.debrief.rootLineIds : []);
    const key = new Set(run.debrief ? run.debrief.keyLineIds : []);
    $$('#term .tl.sel').forEach((li) => {
      const id = li.dataset.line;
      const isM = marked.has(id);
      li.setAttribute('aria-selected', String(isM));
      li.classList.toggle('is-root', root.has(id));
      li.classList.toggle('is-key', key.has(id));
      const tags = li.querySelector('.tags');
      swap(tags, 
        isM ? h('span', { class: 'chip chip-accent' }, icon('flag', 'icon-sm'), 'Marked') : null,
        root.has(id) ? h('span', { class: 'chip chip-danger' }, icon('x', 'icon-sm'), 'Root cause') : null,
        key.has(id) ? h('span', { class: 'chip', text: 'Key line' }) : null);
      const base = li.getAttribute('aria-label').replace(/ \((root cause|key line)\)$/, '');
      li.setAttribute('aria-label', base + (root.has(id) ? ' (root cause)' : (key.has(id) ? ' (key line)' : '')));
    });
  }

  function toggleMark(lineId) {
    const run = app.run;
    if (!run || run.debrief) return;
    const res = run.session.toggleMarkLine(lineId);
    run.markNote = res.ok ? '' : (res.message || '');
    run.decodeLineId = lineId;
    const st = run.session.getState();
    updateLineStates(st);
    renderMarkBar(st);
    if (run.tab === 'decode') renderPanel('decode');
    if (!res.ok && res.message) announce(res.message, true);
    else announce(st.markedLineIds.includes(lineId) ? `Marked. ${st.markedLineIds.length} of ${st.maxMarkedLines}.` : 'Unmarked.');
  }

  function wireTerminal(term) {
    term.addEventListener('click', (e) => {
      const li = e.target.closest('.tl.sel');
      if (!li || e.target.closest('button')) return;
      if (window.getSelection().toString().trim().length > 0) return; // user is copying text
      toggleMark(li.dataset.line);
    });
    term.addEventListener('focusin', (e) => {
      const li = e.target.closest('.tl.sel');
      if (!li || !app.run) return;
      app.run.decodeLineId = li.dataset.line;
      if (app.run.tab === 'decode') renderPanel('decode');
    });
    term.addEventListener('keydown', (e) => {
      const li = e.target.closest('.tl.sel');
      if (!li) return;
      const all = $$('#term .tl.sel');
      const i = all.indexOf(li);
      let next = null;
      if (e.key === 'ArrowDown') next = all[i + 1];
      else if (e.key === 'ArrowUp') next = all[i - 1];
      else if (e.key === 'Home') next = li.parentElement.firstElementChild;
      else if (e.key === 'End') next = li.parentElement.lastElementChild;
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggleMark(li.dataset.line); return; }
      else return;
      e.preventDefault();
      if (next) {
        if (next.parentElement === li.parentElement) {
          $$('.tl.sel', li.parentElement).forEach((x) => { x.tabIndex = -1; });
        } else {
          $$('.tl.sel', next.parentElement).forEach((x) => { x.tabIndex = -1; });
        }
        next.tabIndex = 0;
        next.focus();
      }
    });
  }

  function wireInput(input) {
    const run = app.run;
    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') run.lastTabValue = null;
      if (e.key === 'Enter') { e.preventDefault(); submitCommand(input); }
      else if (e.key === 'ArrowUp') {
        if (!run.history.length) return;
        e.preventDefault();
        run.histIdx = Math.max(0, run.histIdx - 1);
        input.value = run.history[run.histIdx];
      } else if (e.key === 'ArrowDown') {
        if (!run.history.length) return;
        e.preventDefault();
        run.histIdx = Math.min(run.history.length, run.histIdx + 1);
        input.value = run.history[run.histIdx] || '';
      } else if (e.key === 'Tab' && !e.shiftKey && input.value.trim()) {
        // Empty input lets Tab move focus normally, so keyboard users are never trapped.
        e.preventDefault();
        doTab(input);
      } else if (e.key === '?') {
        e.preventDefault();
        const res = run.session.requestHelp(`${input.value}?`);
        appendBlocks(res.blocks);
        afterAction();
      } else if (e.ctrlKey && !e.shiftKey && (e.key === 'c' || e.key === 'C') && input.selectionStart === input.selectionEnd) {
        e.preventDefault();
        const res = run.session.stopStream();
        input.value = '';
        appendBlocks(res.blocks);
        afterAction();
      }
    });
  }

  function submitCommand(input) {
    const run = app.run;
    const raw = input.value;
    input.value = '';
    if (!raw.trim()) { echoPrompt(''); return; }
    run.history.push(raw.trim());
    run.histIdx = run.history.length;
    const res = run.session.runCommand(raw);
    if (res.cleared) {
      swap($('#term'));
    }
    if (res.blocks.length) appendBlocks(res.blocks);
    else if (!res.cleared) echoPrompt(raw.trim());
    if (run.cleanupQueue.length) input.value = run.cleanupQueue.shift();
    afterAction();
  }

  function doTab(input) {
    const run = app.run;
    const value = input.value;
    const res = run.session.requestTabComplete(value);
    if (res.blocks && res.blocks.length) appendBlocks(res.blocks);
    if (!res.allowed) return;
    if (res.status === 'completed') { input.value = res.completed; run.lastTabValue = null; return; }
    if (res.status === 'ambiguous') {
      if (run.lastTabValue === value) {
        app.localBlock += 1;
        appendBlocks([{
          blockId: `local-${app.localBlock}`, command: `${value} <Tab>`, kind: 'help',
          provenance: { tier: 'synthetic', label: PROV.synthetic, sourceUrl: '', note: 'Completion candidates from the simulator command tree.' },
          lines: [{ lineId: `local-${app.localBlock}-0`, text: res.candidates.join('   ') }], selectable: false
        }]);
        run.lastTabValue = null;
      } else {
        run.lastTabValue = value;
        announce(`${res.candidates.length} matches. Press Tab again to list them.`);
      }
    } else {
      announce('No completion.');
    }
  }

  function doTraffic(t) {
    const run = app.run;
    const res = run.session.generateTraffic(t.id);
    if (res.blocks && res.blocks.length) appendBlocks(res.blocks);
    const note = $('#traffic-note');
    if (note) note.textContent = res.ok ? `Sent at ${new Date().toLocaleTimeString()}.` : (res.message || 'Traffic could not be sent.');
    afterAction();
  }

  function afterAction() {
    resetIdle();
    refreshWorkspace();
  }

  function wireSplitter(sp) {
    const bottom = $('#ws-bottom');
    const setH = (px) => {
      const v = Math.max(120, Math.min(420, Math.round(px)));
      document.documentElement.style.setProperty('--bottom-h', `${v}px`);
      sp.setAttribute('aria-valuenow', String(v));
      return v;
    };
    sp.addEventListener('pointerdown', (e) => {
      const startY = e.clientY;
      const startH = bottom.getBoundingClientRect().height;
      sp.setPointerCapture(e.pointerId);
      const move = (ev) => setH(startH - (ev.clientY - startY));
      const up = (ev) => {
        sp.removeEventListener('pointermove', move);
        sp.removeEventListener('pointerup', up);
        Storage.updateSettings({ bottomPanelHeight: setH(startH - (ev.clientY - startY)) });
      };
      sp.addEventListener('pointermove', move);
      sp.addEventListener('pointerup', up);
    });
    sp.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      const cur = bottom.getBoundingClientRect().height;
      Storage.updateSettings({ bottomPanelHeight: setH(cur + (e.key === 'ArrowUp' ? 16 : -16)) });
    });
  }

  /* ------------------------------------------------------------ interview timer */

  function timerRemaining(t) {
    const elapsed = (Date.now() - t.startedAt) / 1000 - t.paused;
    return Math.ceil(t.limit - elapsed);
  }

  function tickTimer() {
    const run = app.run;
    if (!run || !run.timer) return;
    const t = run.timer;
    const el = $('#ws-timer');
    if (run.debrief) {
      if (el) {
        const frozen = t.expired ? 0 : Math.max(0, Math.ceil(t.limit - run.debrief.elapsedSeconds));
        el.querySelector('.timer-val').textContent = `${fmtTime(frozen)} stopped`;
        el.classList.toggle('expired', t.expired);
        el.classList.remove('warn');
      }
      return;
    }
    if (document.hidden) return;
    const rem = Math.max(0, timerRemaining(t));
    if (el) {
      el.querySelector('.timer-val').textContent = fmtTime(rem);
      el.classList.toggle('warn', rem <= 120 && rem > 0);
      el.querySelector('.timer-note').textContent = rem <= 120 ? ' Warning: under 2 minutes left' : '';
    }
    [[300, '5 minutes left.'], [120, '2 minutes left.'], [60, '1 minute left.'], [30, '30 seconds left.']].forEach(([s, msg]) => {
      if (rem <= s && rem > 0 && !t.announced.has(s)) { t.announced.add(s); if (t.limit > s) announce(msg); }
    });
    if (rem <= 0 && !t.expired) expireTimer();
  }

  async function expireTimer() {
    const run = app.run;
    const t = run.timer;
    t.expired = true;
    clearInterval(t.interval);
    t.interval = null;
    const el = $('#ws-timer');
    if (el) { el.classList.remove('warn'); el.classList.add('expired'); el.querySelector('.timer-val').textContent = '00:00'; }
    const input = $('#term-input');
    if (input) input.disabled = true;
    announce('Time is up.', true);
    const choice = await openDialog({
      title: 'Time’s up',
      body: [h('p', { text: 'The interview clock has run out. Submit the lines you marked and what you have written, or end without an answer.' })],
      actions: [{ label: 'End without answer', value: 'end' }, { label: 'Submit what I have', value: 'submit', kind: 'primary', autofocus: true }],
      onCancelValue: 'submit'
    });
    if (app.run !== run || run.debrief) return;
    if (choice === 'end') {
      run.session.clearMarks();
      handleOutcome(run.session.confirmDiagnosis({ category: '', explanation: '', isTimeoutSubmission: true }));
    } else {
      handleOutcome(run.session.confirmDiagnosis({ category: run.category, explanation: run.explanation, isTimeoutSubmission: true }));
    }
  }

  document.addEventListener('visibilitychange', () => {
    const run = app.run;
    if (!run || !run.timer || run.debrief || run.timer.expired) return;
    const t = run.timer;
    if (document.hidden) { t.hiddenAt = Date.now(); return; }
    if (t.hiddenAt) {
      const away = (Date.now() - t.hiddenAt) / 1000;
      t.hiddenAt = null;
      if (away > 30) {
        t.paused += away;
        run.session.addPausedSeconds(Math.round(away));
        announce(`Timer paused for ${Math.round(away)} seconds while the window was hidden.`);
      }
      tickTimer();
    }
  });

  /* ------------------------------------------------------------ global keys */

  document.getElementById('open-settings').addEventListener('click', openSettings);

  document.addEventListener('keydown', (e) => {
    if (document.getElementById('dlg').open) return;
    if (app.view === 'quiz') { quiz.keys(e); return; }
    if (app.view !== 'workspace' || !app.run) return;
    const active = document.activeElement;
    const inOtherField = active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) && active.id !== 'term-input';

    if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); openConfirm(); return; }
    if (e.key === 'F6') { e.preventDefault(); cycleRegion(e.shiftKey ? -1 : 1); return; }
    if (inOtherField) return;
    if (e.ctrlKey && !e.shiftKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); $('#term-input').focus(); return; }
    if (e.altKey && ['1', '2', '3'].includes(e.key)) {
      const ids = $$('.tab').map((t) => t.id.replace('tab-', ''));
      const id = ids[Number(e.key) - 1];
      if (id) { e.preventDefault(); selectTab(id, true); }
      return;
    }
    if (e.ctrlKey && e.shiftKey && (e.key === 'M' || e.key === 'm')) {
      e.preventDefault();
      const lines = $$('#term .tl.sel');
      const target = lines.find((l) => l.getAttribute('aria-selected') === 'true') || lines[lines.length - 1];
      if (target) { lines.forEach((l) => { if (l.parentElement === target.parentElement) l.tabIndex = -1; }); target.tabIndex = 0; target.focus(); } else announce('No markable output yet. Generate traffic or run a diagnostic command.');
    }
  });

  function cycleRegion(dir) {
    const regions = ['left', 'term', 'input', 'tabs', 'header'].map((r) => $(`[data-region="${r}"]`)).filter(Boolean);
    const cur = regions.findIndex((r) => r.contains(document.activeElement));
    const next = regions[(cur + dir + regions.length) % regions.length];
    if (next.dataset.region === 'input') { $('#term-input').focus(); return; }
    if (next.dataset.region === 'tabs') { const t = $('.tab[aria-selected="true"]'); if (t) { t.focus(); return; } }
    if (next.dataset.region === 'term') { const l = $$('#term .tl.sel[tabindex="0"]').pop(); if (l) { l.focus(); return; } }
    next.focus();
  }

  /* ------------------------------------------------------------ boot */

  const ui = { $, app, h, swap, openDialog, icon, announce, provBadge, render, interviewActive, DATA, PROV, SCENARIOS, MODE_LABEL, fmtTime, download, pickImport, confirmReset, startRun };
  const quiz = window.FGTQuizView(ui);
  const progress = window.FGTProgressView(ui);
  const reference = window.FGTReferenceView(ui);
  const netlab = window.FGTNetLabView(ui);

  applySettings();
  render();
  window.FGTBackup.start(() => { applySettings(); render(); });
})();
