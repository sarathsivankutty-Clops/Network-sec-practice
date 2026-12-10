(function (root) {
  'use strict';

  // Routing commands, rendered from device.routes and device.interfaces so every command agrees with the others.
  // Layouts follow tests/golden/<actionId>.txt; every `note` states what is borrowed or a lab value. Returns null for a target the device does not define.
  const DR = (root.FGTLab && root.FGTLab.DeviceRender) || (typeof require === 'function' ? require('../device-render.js') : null);
  if (!DR) return;

  const KB_ = 'https://community.fortinet.com/fortigate-3';
  const KB_PREF = `${KB_}/technical-tip-route-preference-and-priority-99670`;
  const DOCS_RC = 'https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/139692/routing-concepts';

  const toInt = (ip) => ip.split('.').reduce((a, o) => a * 256 + Number(o), 0);
  const toIp = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
  const maskLen = (mask) => toInt(mask).toString(2).replace(/0/g, '').length;
  const split = (prefix) => { const [ip, len] = prefix.split('/'); return { net: toInt(ip), len: Number(len), ip }; };
  const isIp = (s) => /^\d{1,3}(\.\d{1,3}){3}$/.test(s || '') && s.split('.').every((o) => Number(o) <= 255);
  const inPrefix = (ip, prefix) => { const p = split(prefix); const sz = 2 ** (32 - p.len); return Math.floor(toInt(ip) / sz) === Math.floor(p.net / sz); };
  const sorted = (d) => (d.routes || []).slice().sort((a, b) => split(a.prefix).net - split(b.prefix).net || split(a.prefix).len - split(b.prefix).len);
  const ifIndex = (d, name) => { const l = d.interfaces || []; const i = l.findIndex((x) => x.name === name); return i < 0 ? null : (l[i].index !== undefined ? l[i].index : i + 3); }; // lab value: index = position + 3 unless the device states it
  const isDefault = (r) => r.prefix === '0.0.0.0/0';
  const code = (r) => (r.type === 'connected' ? 'C' : `S${isDefault(r) ? '*' : ''}`);
  const body = (r) => (r.type === 'connected' ? `${r.prefix} is directly connected, ${r.dev}`
    : `${r.prefix} [${r.ad}/${r.metric}] ${r.via ? `via ${r.via}, ${r.dev}` : `is directly connected, ${r.dev}`}${r.tail ? `, ${r.tail}` : ''}`);
  const CODES = ['Codes: K - kernel, C - connected, S - static, R - RIP, B - BGP', '       O - OSPF, IA - OSPF inter area',
    '       N1 - OSPF NSSA external type 1, N2 - OSPF NSSA external type 2', '       E1 - OSPF external type 1, E2 - OSPF external type 2',
    '       i - IS-IS, L1 - IS-IS level-1, L2 - IS-IS level-2, ia - IS-IS inter area', '       V - BGP VPNv4'];
  const SPACING = 'The KB page collapses column padding; spacing follows the docs 8.0.2 sample and the ticket outputs. Fields not in device.routes ([x/y] priority tail) print only when the route states a `tail`.';

  DR.register('router.table.all', {
    sourceUrl: KB_PREF, tier: 'kb', version: 'unspecified', checked80: false,
    note: `Routes, next hops and interfaces follow device.routes. ${SPACING} Routes print one per line (no ECMP merge) and no dynamic routes exist on these devices.`,
    render(d) {
      if (!(d.routes || []).length) return null;
      return [...CODES, '       * - candidate default', 'Routing table for VRF=0', ...sorted(d).map((r) => `${code(r).padEnd(8)}${body(r)}`)];
    }
  });

  DR.register('router.table.database', {
    sourceUrl: KB_PREF, tier: 'kb', version: 'unspecified', checked80: false,
    note: `Same routes as the routing table, every one marked selected and FIB (no inactive routes exist on these devices). ${SPACING}`,
    render(d) {
      if (!(d.routes || []).length) return null;
      return [...CODES, '       > - selected route, * - FIB route, p - stale info', 'Routing table for VRF=0',
        ...sorted(d).map((r) => `${code(r).replace('*', '').padEnd(5)}*> ${body(r)}`)];
    }
  });

  const filtered = (type) => ({
    sourceUrl: KB_PREF, tier: 'kb', version: 'unspecified', checked80: false,
    note: `Only ${type} routes of device.routes, under the bare "Routing table for VRF=0" header of the KB sample (no Codes block). A device with no route of that type is not rendered (empty-table layout unsourced). ${SPACING}`,
    render(d) {
      if (!(d.routes || []).length) return null;
      const rows = sorted(d).filter((r) => r.type === type);
      return rows.length ? ['Routing table for VRF=0', ...rows.map((r) => `${code(r).padEnd(8)}${body(r)}`)] : null; // empty-table layout is unsourced
    }
  });
  DR.register('router.table.static', filtered('static'));
  DR.register('router.table.connected', filtered('connected'));

  // Route lookup: longest prefix, then lowest distance/metric; every route of that prefix with the same distance/metric is a next hop (ECMP).
  DR.register('router.table.details', {
    sourceUrl: DOCS_RC, tier: 'docs', version: '8.0.2', checked80: true,
    note: 'One next hop uses the layout of the ticket hand outputs (scenarios/rpf.js and implicit-deny.js: "  Known via ...", "  * <gw>, via <if>", no VRF header, no distance suffix; hand outputs are synthetic-tier, so this layout is not itself a Fortinet sample). Two or more next hops of the same prefix (ECMP) use the docs 8.0.2 layout (VRF header, 6-space indent, "distance 0" suffix). The connected entry layout is taken from the hand outputs only. Returns nothing when no route matches.',
    render(d, args) {
      const ip = args.ip;
      if (!isIp(ip)) return null;
      const hits = (d.routes || []).filter((r) => inPrefix(ip, r.prefix));
      if (!hits.length) return null;
      const longest = Math.max(...hits.map((r) => split(r.prefix).len));
      const cands = hits.filter((r) => split(r.prefix).len === longest);
      const best = cands.reduce((a, r) => (r.ad < a.ad || (r.ad === a.ad && r.metric < a.metric) ? r : a));
      const group = cands.filter((r) => r.ad === best.ad && r.metric === best.metric);
      const known = (ind) => `${ind}Known via "${best.type}", distance ${best.ad}, metric ${best.metric}, best`;
      if (group.length === 1) { // layout of the ticket hand outputs (scenarios/rpf.js, implicit-deny.js)
        const r = group[0];
        return [`Routing entry for ${best.prefix}`, known('  '), r.via ? `  * ${r.via}, via ${r.dev}` : `  * directly connected, ${r.dev}`];
      }
      return ['Routing table for VRF=0', `Routing entry for ${best.prefix}`, known('      '), ...group.map((r) => (r.via ? `      * ${r.via}, via ${r.dev} distance 0` : `      * directly connected, ${r.dev}`))]; // docs 8.0.2 ECMP layout
    }
  });

  // `get router info kernel` and `diagnose ip route list` share the action id. tab=255 (local and broadcast per interface address) then tab=254.
  DR.register('router.kernel', {
    sourceUrl: KB_PREF, tier: 'kb', version: 'unspecified', checked80: false,
    note: 'Golden is the leading tab=255 excerpt of the KB sample (the page stops there). tab=254 lines follow the layout of KB 101427 (connected: scope=253 proto=2, pref = interface IP; static: scope=0 proto=11) in routing-table order. Interface indexes are lab values (position + 3) unless the device states `index`. HA, loopback and ZebOS-internal entries of a real unit are not generated; /32 interfaces get no tab=255 entries (their layout is unsourced).',
    render(d) {
      if (!(d.routes || []).length) return null;
      const out = [];
      const head = (tab, scope, type, proto) => `tab=${tab} vf=0 scope=${scope} type=${type} proto=${proto} prio=0 0.0.0.0/0.0.0.0/0->`;
      (d.interfaces || []).filter((i) => i.ip && i.ip !== '0.0.0.0' && maskLen(i.mask) < 32).forEach((i) => {
        const dev = `dev=${ifIndex(d, i.name)}(${i.name})`;
        const len = maskLen(i.mask);
        const net = Math.floor(toInt(i.ip) / 2 ** (32 - len)) * 2 ** (32 - len);
        const bcast = net + 2 ** (32 - len) - 1;
        const tail = `pref=${i.ip} gwy=0.0.0.0 ${dev}`;
        out.push(`${head(255, 253, 3, 2)}${toIp(net)}/32 ${tail}`, `${head(255, 254, 2, 2)}${i.ip}/32 ${tail}`, `${head(255, 253, 3, 2)}${toIp(bcast)}/32 ${tail}`);
      });
      sorted(d).forEach((r) => {
        const idx = ifIndex(d, r.dev);
        if (idx === null) return;
        const dev = `dev=${idx}(${r.dev})`;
        if (r.type === 'connected') {
          const ifc = d.interfaces.find((i) => i.name === r.dev);
          out.push(`${head(254, 253, 1, 2)}${r.prefix} pref=${ifc.ip} gwy=0.0.0.0 ${dev}`);
        } else out.push(`${head(254, 0, 1, 11)}${r.prefix} pref=0.0.0.0 gwy=${r.via || '0.0.0.0'} ${dev}`);
      });
      return out;
    }
  });

  // Static routes get `edit` ids 1..n in routing-table order (lab value: the device does not carry the config ids).
  DR.register('show.router.static', {
    sourceUrl: `${KB_}/technical-tip-fortigate-routing-debug-commands-177121`, tier: 'kb', version: 'unspecified', checked80: false,
    note: 'Destination, gateway and device follow device.routes. Edit ids are lab values (1..n in routing-table order). A device with no static route, or with a static route whose distance is not the default 10, is not rendered (non-default distance layout unsourced). The KB sample prints `set dst 0.0.0.0 0.0.0.0` for the default route; priority and other settings are not printed.',
    render(d) {
      const rows = sorted(d).filter((r) => r.type === 'static');
      if (!rows.length || rows.some((r) => r.ad !== 10)) return null; // empty-config and non-default distance layouts unsourced
      const out = ['config router static'];
      rows.forEach((r, n) => {
        const p = split(r.prefix);
        const mask = toIp(p.len === 0 ? 0 : (2 ** 32 - 2 ** (32 - p.len)));
        out.push(`    edit ${n + 1}`, `        set dst ${p.ip} ${mask}`);
        if (r.via) out.push(`        set gateway ${r.via}`);
        out.push(`        set device "${r.dev}"`, '    next');
      });
      out.push('end');
      return out;
    }
  });

  // Policy routes: device.policyRoutes (absent on all tickets). Header-only output for none is inferred from the header line of the samples.
  DR.register('firewall.proute.list', {
    sourceUrl: `${KB_}/technical-tip-verify-the-matching-policy-route-93265`, tier: 'kb', version: 'unspecified', checked80: false,
    note: 'Entries follow device.policyRoutes. A device with no policy routes is not rendered (empty-list layout unsourced), and neither is a device with SD-WAN (its rules are not modelled). No ticket defines policyRoutes; the field exists for the golden fixture.',
    render(d) {
      if ((d.interfaces || []).some((i) => i.type === 'sdwan') || !(d.policyRoutes || []).length) return null; // empty-list layout unsourced
      const out = ['list route policy info(vf=root):'];
      (d.policyRoutes || []).forEach((p) => out.push(
        `id=${p.id} dscp_tag=0xff 0xff flags=0x0 tos=0x00 tos_mask=0x00 protocol=0 sport=0:0 iif=${p.iif} dport=0-65535 oif=${p.oifIndex}(${p.oif}) gwy=${p.gwy}`,
        `source wildcard(1): ${p.src}`, `destination wildcard(1): ${p.dst}`, `hit_count=${p.hitCount} last_used=${p.lastUsed}`));
      return out;
    }
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = { registered: true };
})(typeof window !== 'undefined' ? window : globalThis);
