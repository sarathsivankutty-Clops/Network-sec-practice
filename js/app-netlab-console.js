/* Network Lab console: one scrollback per device, input on the prompt line.
   Device text is only ever set with textContent. */
(function () {
  'use strict';

  const PAGE = 23; // lines of an 80x24 screen, less the --More-- line

  const PLATFORMS = {
    ios: {
      title: (n) => `${n} - SSH - 80x24`,
      banner: ['', 'User Access Verification', '', 'Username: admin', 'Password:', ''],
      clear: /^clear$/i,
      questionHelp: true,
      more: ' --More-- '
    },
    windows: {
      title: (n) => `Command Prompt (${n})`,
      banner: ['Microsoft Windows [Version 10.0.22631]', '(c) Microsoft Corporation. All rights reserved.', ''],
      clear: /^cls$/i,
      questionHelp: false
    },
    linux: {
      title: (n) => `admin@${n.toLowerCase()}: ~`,
      banner: [],
      clear: /^clear$/,
      questionHelp: false
    },
    fortios: {
      title: (n) => `${n} - CLI Console`,
      banner: [],
      clear: /(?!)/, // FortiOS has no clear-screen command
      questionHelp: true,
      more: '--More-- ',
      liveInterrupt: true // Ctrl+C ends a running sniffer on the server
    }
  };

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  /* handlers: submit(device, line), help(device, line), complete(device, line) -> Promise<string>,
     interrupt(device, line), clear(device), evidence(device, line), isEvidence(device, line) */
  function createConsole(handlers) {
    const root = el('div', 'nl-console');
    const title = el('div', 'nl-titlebar');
    const out = el('div', 'nl-out');
    const log = el('div');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-live', 'polite');
    const form = el('form', 'nl-prompt');
    form.autocomplete = 'off';
    const ps = el('span', 'nl-ps');
    const input = el('input');
    input.setAttribute('aria-label', 'CLI command');
    input.spellcheck = false;
    input.autocapitalize = 'off';
    form.append(ps, input);
    out.append(log, form);
    root.append(title, out);

    let run = null;
    let cursor = 0;
    const drafts = {};

    const platform = () => PLATFORMS[run.device(run.active).os];

    const shownOf = (entry) => (platform().more ? entry.shown || PAGE : Infinity);

    // The last entry when it is stopped at --More--, otherwise null.
    function paused() {
      const entry = (run.logs[run.active] || []).slice(-1)[0];
      return entry && !entry.notice && entry.lines.length > shownOf(entry) ? entry : null;
    }

    function page(entry, key) {
      if (key === ' ') entry.shown = shownOf(entry) + PAGE;
      else if (key === 'Enter') entry.shown = shownOf(entry) + 1;
      else entry.lines = entry.lines.slice(0, shownOf(entry));
      show(run);
    }

    function outputLine(device, text) {
      const line = el('div', 'nl-line', text);
      if (!text.trim()) return line;
      line.classList.add('nl-pick');
      line.classList.toggle('nl-marked', handlers.isEvidence(device, text));
      line.tabIndex = -1;
      const keep = () => {
        // A drag to copy ends with a click; leave the selection alone.
        if (String(window.getSelection())) return;
        handlers.evidence(device, text);
      };
      line.addEventListener('click', keep);
      line.addEventListener('keydown', (e) => {
        const lines = [...log.querySelectorAll('.nl-pick')];
        const at = lines.indexOf(line);
        const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
        if (step && lines[at + step]) { e.preventDefault(); lines[at + step].focus(); }
        if (e.key === 'Enter') {
          e.preventDefault();
          handlers.evidence(device, text);
          const again = [...log.querySelectorAll('.nl-pick')][at];
          if (again) again.focus();
        }
        if (e.key === 'Escape') input.focus();
      });
      return line;
    }

    function show(state) {
      const switched = !run || run.active !== state.active;
      if (run && run.active) drafts[run.active] = input.value;
      run = state;
      const name = run.active;
      const { os } = run.device(name);
      root.dataset.os = os;
      title.textContent = platform().title(name);
      const kids = [];
      if (!run.cleared.has(name)) platform().banner.forEach((t) => kids.push(el('div', 'nl-line', t)));
      (run.logs[name] || []).forEach((entry) => {
        if (entry.notice) { kids.push(el('div', 'nl-line nl-notice', entry.notice)); return; }
        kids.push(el('div', 'nl-line nl-cmd', `${entry.prompt}${entry.cmd}`));
        if (entry.approximate && entry.lines.length) kids.push(el('div', 'nl-approx', 'approximate'));
        entry.lines.slice(0, shownOf(entry)).forEach((text) => kids.push(outputLine(name, text)));
        if (entry.lines.length > shownOf(entry)) kids.push(el('div', 'nl-line', platform().more));
      });
      log.replaceChildren(...kids);
      ps.textContent = run.prompts[name];
      if (switched) { input.value = drafts[name] || ''; cursor = 0; }
      out.scrollTop = out.scrollHeight;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const line = input.value;
      const name = run.active;
      input.value = '';
      cursor = 0;
      if (platform().clear.test(line.trim())) handlers.clear(name);
      else handlers.submit(name, line);
    });

    input.addEventListener('keydown', (e) => {
      const name = run.active;
      const history = run.history[name] || [];
      const waiting = paused();
      // Tab and shortcuts still work while paused, so focus is never trapped.
      const copying = e.ctrlKey && (e.key !== 'c' || input.selectionStart !== input.selectionEnd || String(window.getSelection()) !== '');
      if (waiting && !copying && (e.key === 'Enter' || (e.key.length === 1 && !e.altKey && !e.metaKey))) {
        e.preventDefault();
        page(waiting, e.ctrlKey ? 'q' : e.key);
        return;
      }
      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && history.length) {
        e.preventDefault();
        cursor = Math.min(history.length, Math.max(0, cursor + (e.key === 'ArrowUp' ? 1 : -1)));
        input.value = cursor ? history[history.length - cursor] : '';
      } else if (e.key === '?' && platform().questionHelp) {
        e.preventDefault();
        handlers.help(name, input.value);
      } else if (e.ctrlKey && e.key === 'c' && input.selectionStart === input.selectionEnd && !String(window.getSelection())) {
        e.preventDefault();
        const line = input.value;
        input.value = '';
        handlers.interrupt(name, line, Boolean(platform().liveInterrupt));
      } else if (e.key === 'Tab' && !e.shiftKey && input.value) {
        // Tab in an empty input moves focus out of the terminal.
        e.preventDefault();
        const typed = input.value;
        handlers.complete(name, typed).then((line) => {
          if (run.active === name && input.value === typed) input.value = line;
        });
      } else if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        const last = [...log.querySelectorAll('.nl-pick')].pop();
        if (last) last.focus();
      }
    });

    out.addEventListener('click', (e) => {
      if (!String(window.getSelection()) && !e.target.classList.contains('nl-pick')) input.focus();
    });

    return { root, show, focus: () => input.focus() };
  }

  window.FGTNetLabConsole = { createConsole };
})();
