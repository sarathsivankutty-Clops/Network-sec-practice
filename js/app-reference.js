/* Reference view. Extracted from app.js; shared helpers and state arrive through `ui`. */
(function () {
  'use strict';


  window.FGTReferenceView = function (ui) {
    const { DATA, PROV, app, h, icon, provBadge, interviewActive, render, $ } = ui;

    function asList(v) {
      if (v === null || v === undefined || v === '') return [];
      if (Array.isArray(v)) return v.map((x) => (typeof x === 'object' ? Object.entries(x).map(([k, val]) => `${k}: ${val}`).join(' — ') : String(x)));
      if (typeof v === 'object') return Object.entries(v).map(([k, val]) => `${k}: ${val}`);
      return [String(v)];
    }

    function urlTier(u) {
      const s = Array.isArray(u) ? u[0] : u;
      if (/docs\.fortinet\.com/.test(s || '')) return 'docs';
      if (/community\.fortinet\.com/.test(s || '')) return 'kb';
      return 'synthetic';
    }

    function srcBadge(u) {
      const url = Array.isArray(u) ? u.join('\n') : (u || '');
      const tier = urlTier(u);
      return provBadge({ tier, label: PROV[tier], sourceUrl: url, note: '' });
    }

    function viewReference() {
      if (interviewActive()) {
        return h('div', { class: 'page' }, h('div', { class: 'locked-panel' }, icon('lock'), h('p', { text: 'Reference is off during an Interview run.' })));
      }
      const q = app.refQuery.trim().toLowerCase();
      const hit = (obj) => !q || JSON.stringify(obj).toLowerCase().includes(q);
      const cmds = (DATA.commands || []).filter(hit);
      const drops = ((DATA.workflow_debug_flow || {}).drop_messages || []).filter(hit);
      const cleanup = (DATA.debug_cleanup || []).filter(hit);
      const vers = (DATA.version_differences || []).filter(hit);

      const ddList = (v) => {
        const items = asList(v);
        if (!items.length) return h('dd', { class: 'muted', text: '—' });
        return items.length === 1 ? h('dd', { text: items[0] }) : h('dd', null, h('ul', { style: 'padding-left:18px' }, items.map((t) => h('li', { text: t }))));
      };

      const cmdItem = (c) => {
        const sample = asList(c.sample_output);
        const noSample = !sample.length || (sample.length === 1 && /^not found/i.test(sample[0]));
        return h('details', { class: 'ref-item' },
          h('summary', null, h('span', { class: 'cmd', text: c.command }), h('span', { class: 'chip', text: c.category }),
            c.caution && !/^(none|—|-)$/i.test(String(c.caution)) ? h('span', { class: 'chip chip-warn' }, icon('alert', 'icon-sm'), 'Caution') : null),
          h('dl', { class: 'ref-body' },
            h('dt', { text: 'Purpose' }), ddList(c.purpose),
            h('dt', { text: 'When to use' }), ddList(c.when_to_use),
            h('dt', { text: 'Key parameters' }), ddList(c.key_parameters),
            h('dt', { text: 'Sample output' }),
            noSample ? h('dd', { class: 'muted', text: 'No verified sample available. Check the source.' }) : h('dd', null, h('pre', { text: sample.join('\n') })),
            h('dt', { text: 'How to read it' }), ddList(c.how_to_read_it),
            h('dt', { text: 'Common faults' }), ddList(c.common_faults),
            h('dt', { text: 'Related' }), ddList(c.related_commands),
            h('dt', { text: 'Caution' }), ddList(c.caution),
            c.version_notes ? [h('dt', { text: 'Version notes' }), ddList(c.version_notes)] : null,
            h('dt', { text: 'Source' }), h('dd', null, h('div', { class: 'field-row' }, srcBadge(c.source_url), h('span', { class: 'small muted mono', style: 'word-break:break-all', text: asList(c.source_url).join(' ') })))));
      };

      const section = (id, title, count, total, content) => h('section', { class: 'ref-section', 'aria-labelledby': id },
        h('h2', { id }, title, h('span', { class: 'small muted', text: q ? `${count} of ${total}` : String(total) })),
        count ? content : h('p', { class: 'muted', text: 'No matches.' }));

      const search = h('input', {
        type: 'search', id: 'ref-search', placeholder: 'Search commands, messages, versions', value: app.refQuery,
        oninput: (e) => { app.refQuery = e.target.value; render(); const s = $('#ref-search'); s.focus(); s.setSelectionRange(s.value.length, s.value.length); }
      });

      return h('div', { class: 'page' },
        h('div', { class: 'page-head' }, h('div', null, h('h1', { text: 'Reference' }),
          h('p', { class: 'muted', text: `FortiOS 7.4 command notes from the lab dataset. Built ${(DATA.meta && DATA.meta.built) || ''}. Every entry links its source.` }))),
        h('div', { class: 'ref-tools' }, h('label', { for: 'ref-search', class: 'sr-only', text: 'Search reference' }), search),
        section('ref-cmd', 'Commands', cmds.length, (DATA.commands || []).length, h('div', { class: 'ref-list' }, cmds.map(cmdItem))),
        section('ref-drop', 'Debug flow drop messages', drops.length, ((DATA.workflow_debug_flow || {}).drop_messages || []).length,
          h('table', { class: 'ref-table' }, h('thead', null, h('tr', null, h('th', { scope: 'col', text: 'Message' }), h('th', { scope: 'col', text: 'Meaning' }))),
            h('tbody', null, drops.map((d) => h('tr', null, h('td', null, h('code', { text: d.msg })),
              h('td', null, d.meaning, Object.entries(d).filter(([k]) => !['msg', 'meaning'].includes(k)).map(([k, v]) => h('div', { class: 'small muted', text: `${k.replace(/_/g, ' ')}: ${asList(v).join('; ')}` })))))))),
        section('ref-clean', 'Debug cleanup', cleanup.length, (DATA.debug_cleanup || []).length,
          h('table', { class: 'ref-table' }, h('thead', null, h('tr', null, ['Command', 'Effect', 'Source'].map((t) => h('th', { scope: 'col', text: t })))),
            h('tbody', null, cleanup.map((c) => h('tr', null, h('td', null, h('code', { text: c.command })), h('td', { text: c.effect }), h('td', null, srcBadge(c.source_url))))))),
        section('ref-ver', 'Version differences', vers.length, (DATA.version_differences || []).length,
          h('table', { class: 'ref-table' }, h('thead', null, h('tr', null, ['Area', 'Change', 'Source'].map((t) => h('th', { scope: 'col', text: t })))),
            h('tbody', null, vers.map((v) => h('tr', null, h('td', { text: v.area }), h('td', { text: v.change }), h('td', null, srcBadge(v.source_url))))))));
    }

    return { view: viewReference };
  };
})();
