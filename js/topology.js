/* Topology diagrams: tinted network zones, isometric devices, interface boxes on the central
   FortiGate and port pills on the links. Pure: returns SVG markup as a string.
   Model: { center: { id, label, sub }, left: [chain], right: [chain] }, where a chain is a list of
   hops ordered outward from the center: { id, kind, label, sub, link, intf: [title, ...lines] }.
   `intf` belongs to the first hop of a chain. */
(function (root) {
  'use strict';

  const ZONES = [
    { fill: '#E8F3DE', line: '#8DB36B', ink: '#3F6B22' },
    { fill: '#FBE8DA', line: '#D8925F', ink: '#9A4A12' },
    { fill: '#EEE9FB', line: '#9C8AD8', ink: '#4F3A9E' },
    { fill: '#DFF2F4', line: '#67AEB8', ink: '#125F6B' }
  ];
  const INK = '#1F2436';
  const MUTED = '#4C556B';
  const WIRE = '#262C3D';

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const rect = (x, y, w, h, r, fill, stroke, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"${extra || ''}/>`;
  const text = (x, y, s, size, fill, weight) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight || 400}" text-anchor="middle">${esc(s)}</text>`;
  const poly = (points, fill) => `<polygon points="${points}" fill="${fill}" stroke="#1D3557" stroke-width="1" stroke-linejoin="round"/>`;
  const wire = (points) => `<polyline points="${points}" fill="none" stroke="${WIRE}" stroke-width="2.5"/>`;

  // Words wrapped to a character budget; longer words are cut into pieces.
  function wrap(value, max) {
    const out = [];
    String(value).split(/\s+/).filter(Boolean).forEach((word) => {
      const last = out[out.length - 1];
      if (last && last.length + word.length + 1 <= max) { out[out.length - 1] = `${last} ${word}`; return; }
      for (let i = 0; i < word.length; i += max) out.push(word.slice(i, i + max));
    });
    return out;
  }

  // Devices are drawn in a 64 x 56 box centred on (cx, top + 28).
  function icon(kind, cx, top) {
    const g = (body) => `<g transform="translate(${cx - 32} ${top})">${body}</g>`;
    const box = (a, b, c) => poly('8,16 24,6 58,6 42,16', a) + poly('8,16 42,16 42,52 8,52', b) + poly('42,16 58,6 58,42 42,52', c);
    if (kind === 'firewall') {
      return g(`${box('#8FC3F0', '#3C7FC0', '#2A5C90')}<path d="M12 22h26v24H12zM12 30h26M12 38h26M21 22v8M30 30v8M21 38v8" fill="none" stroke="#fff" stroke-width="1.6"/>`);
    }
    if (kind === 'router') {
      return g(`<path d="M6 22v16c0 7 12 12 26 12s26-5 26-12V22" fill="#2F6AA6" stroke="#1D3557"/><ellipse cx="32" cy="22" rx="26" ry="12" fill="#6FAAE0" stroke="#1D3557"/><path d="M18 18l9 3m-9-3l5-2m-5 2l2 4M46 26l-9-3m9 3l-5 2m5-2l-2-4M36 20l9-4m0 0l-6-1m6 1l-2 4M28 24l-9 4m0 0l6 1m-6-1l2-4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`);
    }
    if (kind === 'server') {
      return g(`${poly('18,10 28,3 48,3 38,10', '#F4F6FA')}${poly('18,10 38,10 38,53 18,53', '#D9DEE8')}${poly('38,10 48,3 48,46 38,53', '#AEB6C6')}<path d="M22 17h12M22 22h12M22 27h12" stroke="#4C556B" stroke-width="1.5"/><circle cx="24" cy="43" r="2.2" fill="#3C7FC0"/>`);
    }
    if (kind === 'cloud') {
      return g('<path d="M18 44a11 11 0 01-1-22 15 15 0 0128-5 12 12 0 013 27z" fill="#E7F0FB" stroke="#3C7FC0" stroke-width="2"/>');
    }
    return g(`${rect(7, 6, 50, 34, 3, '#3F4658', '#1F2436')}${rect(11, 10, 42, 26, 1, '#586178', 'none')}<path d="M28 40h8l2 8H26z" fill="#9AA2B4"/>${rect(18, 48, 28, 5, 2, '#C4CAD6', '#7D869A')}`);
  }

  const ZONE_W = 140;
  const lines = (hop) => (hop.sub || []).reduce((all, s) => all.concat(wrap(s, 21)), []);
  const titleLines = (hop) => wrap(hop.label, 18);
  const zoneHeight = (hop) => 12 + titleLines(hop).length * 16 + lines(hop).length * 14 + 62;

  function zone(hop, x, y, h, colour) {
    const cx = x + ZONE_W / 2;
    let at = y + 20;
    let out = rect(x, y, ZONE_W, h, 10, colour.fill, colour.line);
    titleLines(hop).forEach((t) => { out += text(cx, at, t, 13, colour.ink, 700); at += 16; });
    lines(hop).forEach((t) => { out += text(cx, at, t, 11, INK); at += 14; });
    return out + icon(hop.kind, cx, y + h - 62);
  }

  const pillWidth = (label) => Math.max(40, String(label).length * 6.4 + 16);
  const pill = (cx, cy, label) => (label ? rect(cx - pillWidth(label) / 2, cy - 11, pillWidth(label), 22, 8, '#fff', '#7D869A') + text(cx, cy + 4, label, 11, INK, 500) : '');

  const INTF_W = 112;
  const intfHeight = (intf) => (intf ? 10 + intf.length * 14 : 0);
  function intfBox(intf, cx, cy, colour) {
    const h = intfHeight(intf);
    let out = rect(cx - INTF_W / 2, cy - h / 2, INTF_W, h, 6, colour.fill, colour.line);
    intf.forEach((t, i) => { out += text(cx, cy - h / 2 + 16 + i * 14, t, i ? 11 : 12, i ? INK : colour.ink, i ? 400 : 700); });
    return out;
  }

  function marker(box, faultOnly) {
    const colour = faultOnly ? '#855000' : '#B42318';
    const label = faultOnly ? 'Fault here' : 'Drop here';
    const cx = box.x + box.w / 2;
    return rect(box.x - 3, box.y - 3, box.w + 6, box.h + 6, 12, 'none', colour, ` class="t-mark" stroke-width="3"${faultOnly ? ' stroke-dasharray="7 4"' : ''}`)
      + rect(cx - 42, box.y - 12, 84, 20, 10, colour, colour) + text(cx, box.y + 2, label, 11, '#fff', 700);
  }

  const centerText = (center) => {
    const name = wrap(center.label, 20);
    const sub = (center.sub || []).reduce((all, s) => all.concat(wrap(s, 22)), []);
    return { name, sub, h: 56 + name.length * 16 + sub.length * 14 + 6 };
  };
  function centerBody(center, cx, top) {
    const t = centerText(center);
    let out = icon('firewall', cx, top);
    let at = top + 70;
    t.name.forEach((s) => { out += text(cx, at, s, 13, INK, 700); at += 16; });
    t.sub.forEach((s) => { out += text(cx, at - 1, s, 11, MUTED); at += 14; });
    return out;
  }

  // Branches side by side above and below the FortiGate (narrow panes).
  function stacked(model, boxes) {
    const left = model.left || [];
    const right = model.right || [];
    const n = Math.max(left.length, right.length, 1);
    const width = Math.max(300, n * (ZONE_W + 10) + 10);
    const col = (i, count) => (width / count) * (i + 0.5);
    const GAP = 46;
    const chainHeight = (c) => c.reduce((sum, hop) => sum + zoneHeight(hop) + GAP, 0) - GAP;
    const above = left.length ? Math.max(...left.map(chainHeight)) : 0;
    const top = 16 + (left.length ? above + GAP : 0);
    const inH = Math.max(0, ...left.map((c) => intfHeight(c[0].intf)));
    const outH = Math.max(0, ...right.map((c) => intfHeight(c[0].intf)));
    const body = centerText(model.center).h;
    const h = 10 + (inH ? inH + 8 : 0) + body + (outH ? outH + 8 : 0) + 6;
    const center = { x: 6, y: top, w: width - 12, h };
    let wires = '';
    let art = rect(center.x, center.y, center.w, center.h, 12, '#F5F9FF', '#5B8FD0');
    boxes[model.center.id] = center;
    let height = center.y + center.h;
    const side = (chains, up, offset) => chains.forEach((chain, i) => {
      const cx = col(i, chains.length);
      const colour = ZONES[(offset + i) % ZONES.length];
      const intf = chain[0].intf;
      const edge = up ? center.y : center.y + center.h;
      const anchor = intf ? (up ? center.y + 8 + inH / 2 : center.y + center.h - 8 - outH / 2) : edge;
      let near = up ? center.y - GAP : center.y + center.h + GAP;
      let from = anchor;
      chain.forEach((hop) => {
        const zh = zoneHeight(hop);
        const y = up ? near - zh : near;
        wires += wire(`${cx},${from} ${cx},${up ? y + zh : y}`);
        art += zone(hop, cx - ZONE_W / 2, y, zh, colour) + pill(cx, up ? near + GAP / 2 : near - GAP / 2, hop.link);
        boxes[hop.id] = { x: cx - ZONE_W / 2, y, w: ZONE_W, h: zh };
        from = up ? y : y + zh;
        near = up ? y - GAP : y + zh + GAP;
        height = Math.max(height, y + zh);
      });
      if (intf) art += intfBox(intf, cx, anchor, colour);
    });
    side(left, true, 0);
    side(right, false, left.length);
    art += centerBody(model.center, width / 2, center.y + 10 + (inH ? inH + 8 : 0));
    return { width, height: height + 8, markup: wires + art };
  }

  // Left to right, one row per branch (the expanded view).
  function wide(model, boxes) {
    const left = model.left || [];
    const right = model.right || [];
    const hops = [].concat(...left, ...right);
    const gap = Math.max(76, ...hops.map((hop) => (hop.link ? pillWidth(hop.link) + 28 : 0)));
    const rowH = Math.max(110, ...hops.map(zoneHeight)) + 18;
    const rows = Math.max(left.length, right.length, 1);
    const body = centerText(model.center).h;
    const total = Math.max(rows * rowH, body + 32);
    const deepest = (chains) => Math.max(0, ...chains.map((c) => c.length));
    const leftW = deepest(left) * (ZONE_W + gap);
    const hasIn = left.some((c) => c[0].intf);
    const hasOut = right.some((c) => c[0].intf);
    const centerW = 150 + (hasIn ? INTF_W : 0) + (hasOut ? INTF_W : 0);
    const center = { x: 8 + leftW, y: 14, w: centerW, h: total };
    const width = center.x + centerW + deepest(right) * (ZONE_W + gap) + 8;
    let wires = '';
    let art = rect(center.x, center.y, center.w, center.h, 12, '#F5F9FF', '#5B8FD0');
    boxes[model.center.id] = center;
    const side = (chains, toLeft, offset) => chains.forEach((chain, i) => {
      const cy = center.y + (total / chains.length) * (i + 0.5);
      const colour = ZONES[(offset + i) % ZONES.length];
      const intf = chain[0].intf;
      const edge = toLeft ? center.x : center.x + center.w;
      const anchor = intf ? (toLeft ? center.x + 10 + INTF_W / 2 : center.x + center.w - 10 - INTF_W / 2) : edge;
      let from = anchor;
      let near = toLeft ? center.x - gap : center.x + center.w + gap;
      chain.forEach((hop) => {
        const zh = zoneHeight(hop);
        const x = toLeft ? near - ZONE_W : near;
        wires += wire(`${from},${cy} ${toLeft ? x + ZONE_W : x},${cy}`);
        art += zone(hop, x, cy - zh / 2, zh, colour) + pill(toLeft ? near + gap / 2 : near - gap / 2, cy, hop.link);
        boxes[hop.id] = { x, y: cy - zh / 2, w: ZONE_W, h: zh };
        from = toLeft ? x : x + ZONE_W;
        near = toLeft ? x - gap : x + ZONE_W + gap;
      });
      if (intf) art += intfBox(intf, anchor, cy, colour);
    });
    side(left, true, 0);
    side(right, false, left.length);
    art += centerBody(model.center, center.x + (hasIn ? INTF_W : 0) + 75, center.y + (total - body) / 2);
    return { width, height: total + 28, markup: wires + art };
  }

  function describe(model) {
    const say = (hop) => `${hop.label}${hop.sub && hop.sub.length ? ` (${hop.sub.join(', ')})` : ''}`;
    const chains = (model.left || []).concat(model.right || []);
    const parts = chains.map((chain) => chain.map((hop, i) => `${hop.link ? `${hop.link} to ` : ''}${say(hop)}${i === 0 && hop.intf ? ` on interface ${hop.intf.join(' ')}` : ''}`).join(', then '));
    return `Topology: ${say(model.center)}${parts.length ? `. Connections: ${parts.join('; ')}` : ''}.`;
  }

  function render(model, options) {
    const opts = options || {};
    const boxes = {};
    const out = (opts.wide ? wide : stacked)(model, boxes);
    const failed = opts.fail ? boxes[opts.fail] : null;
    let label = describe(model);
    if (failed) {
      const hop = [model.center].concat(...(model.left || []), ...(model.right || [])).find((x) => x.id === opts.fail);
      label += opts.faultOnly ? ` Fault at ${hop.label}.` : ` Packet dropped at ${hop.label}.`;
    }
    return { width: Math.round(out.width), height: Math.round(out.height), markup: out.markup + (failed ? marker(failed, opts.faultOnly) : ''), label };
  }

  // Tickets are linear chains; the first firewall becomes the central device.
  function fromScenario(topology, compact) {
    const nodes = topology.nodes;
    const at = Math.max(0, nodes.findIndex((n) => n.role === 'firewall'));
    const node = nodes[at];
    const parts = (n) => String(n.ip || '').split('|').map((s) => s.trim()).filter(Boolean);
    const named = parts(node).map((p) => p.match(/^(\w+):\s*(.+)$/)).filter(Boolean);
    const used = new Set();
    const linkLabel = (a, b) => {
      const l = topology.links.find((x) => (x.from === a.id && x.to === b.id) || (x.from === b.id && x.to === a.id));
      return l ? l.label : '';
    };
    function chain(list) {
      let previous = node;
      return list.map((n, i) => {
        const full = linkLabel(previous, n);
        previous = n;
        // A host address with its own mask already names its subnet; the link subnet may be a transit net.
        const subnet = /\/\d/.test(String(n.ip)) ? null : (full.match(/\((\d[\d.]*\/\d+)\)/) || [])[1];
        const hop = {
          id: n.id, kind: n.role === 'host' ? 'pc' : n.role, label: n.label,
          sub: [subnet, ...parts(n), compact ? null : n.sublabel].filter(Boolean),
          link: full.replace(/\s*\(.*\)$/, '')
        };
        if (i === 0) {
          const mine = named.filter((m) => new RegExp(`\\b${m[1]}\\b`).test(full));
          mine.forEach((m) => used.add(m[0]));
          if (mine.length) hop.intf = mine.length === 1 ? [mine[0][1], mine[0][2]] : [mine.map((m) => m[1]).join(' / '), ...mine.map((m) => m[2])];
        }
        return hop;
      });
    }
    const left = at > 0 ? [chain(nodes.slice(0, at).reverse())] : [];
    const right = at < nodes.length - 1 ? [chain(nodes.slice(at + 1))] : [];
    const sub = parts(node).filter((p) => !used.has(p)).concat(compact || !node.sublabel ? [] : [node.sublabel]);
    return { center: { id: node.id, label: node.label, sub }, left, right };
  }

  const api = { render, fromScenario };
  root.FGTLab = root.FGTLab || {};
  root.FGTLab.Topology = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
