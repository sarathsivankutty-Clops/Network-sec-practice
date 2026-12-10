/* Network Lab topology map. Draws only what the API returned. */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const GLYPHS = {
    router: '<circle class="nl-shape" r="22"/><path class="nl-glyph" d="M-12 0h24M0-12v24M8-4l4 4-4 4M-8-4l-4 4 4 4"/>',
    firewall: '<rect class="nl-shape" x="-24" y="-19" width="48" height="38"/><path class="nl-glyph" d="M-24-6h48M-24 6h48M-8-19v13M8-6v12M-8 6v13"/>',
    switch: '<rect class="nl-shape" x="-28" y="-15" width="56" height="30" rx="5"/><path class="nl-glyph" d="M-16-4h30l-5-4M16 5h-30l5 4"/>',
    server: '<rect class="nl-shape" x="-15" y="-22" width="30" height="44" rx="3"/><path class="nl-glyph" d="M-9-12h18M-9-4h18M-9 4h18"/>',
    pc: '<rect class="nl-shape" x="-22" y="-18" width="44" height="30" rx="3"/><path class="nl-glyph" d="M-10 18h20M0 12v6"/>',
    cloud: '<ellipse class="nl-shape" rx="30" ry="19"/>'
  };

  function svg(tag, attrs) {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => node.setAttribute(k, v));
    return node;
  }

  const describe = (d) => (d.addresses.length
    ? `${d.name}: ${d.addresses.map((a) => `${a.iface} ${a.ip}`).join(' | ')}`
    : d.name);

  function build(host, view, tip, onOpen) {
    const at = Object.fromEntries(view.devices.map((d) => [d.name, d]));
    const links = view.links.map(([a, b]) => {
      const from = at[a.split(':')[0]];
      const to = at[b.split(':')[0]];
      return svg('line', { class: 'nl-link', x1: from.x, y1: from.y, x2: to.x, y2: to.y });
    });
    const nodes = view.devices.map((d) => {
      const hasCli = d.os !== 'none';
      const group = svg('g', { class: 'nl-node', transform: `translate(${d.x},${d.y})`, ...(hasCli ? { tabindex: '0', role: 'button', 'aria-label': `Open CLI of ${d.name}` } : {}) });
      group.dataset.name = d.name;
      group.innerHTML = GLYPHS[d.kind] || GLYPHS.pc;
      const label = svg('text', { y: 38 });
      label.textContent = d.name;
      group.appendChild(label);
      const show = () => { tip.textContent = describe(d); };
      group.addEventListener('mouseenter', show);
      group.addEventListener('focus', show);
      if (!hasCli) { group.classList.add('nl-nocli'); return group; }
      group.addEventListener('click', () => onOpen(d.name));
      group.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(d.name); }
      });
      return group;
    });
    host.replaceChildren(...links, ...nodes);
  }

  // Nodes are built once; later calls only restyle them, so focus and hover stay put.
  // fault: device name to highlight, set only after the debrief.
  function drawMap(host, view, { active, fault, tip, onOpen }) {
    if (!host.firstChild) build(host, view, tip, onOpen);
    host.querySelectorAll('.nl-node').forEach((node) => {
      node.classList.toggle('nl-active', node.dataset.name === active);
      node.classList.toggle('nl-fault', node.dataset.name === fault);
    });
  }

  window.FGTNetLabMap = { drawMap, describe };
})();
