/* One configure-and-verify lab session. Verify output and grading are both derived from the
   configured state (docs/adr/0001), so they cannot contradict what the learner typed. */
(function (root) {
  'use strict';

  const dep = (name, file) => (root.FGTLab && root.FGTLab[name]) || require(file);

  const DOC = 'https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide';
  const tier = (t, page, note) => ({ tier: t, sourceUrl: `${DOC}/${page}`, note });
  const DERIVED = 'Layout follows the cited 8.0 guide page; values come from your configuration.';
  const INVENTED = 'Written for the simulator; values come from your configuration. Verify wording on a device.';
  const PROV = {
    routes: tier('adapted', '139692/routing-concepts', DERIVED),
    flow: tier('adapted', '54688/debugging-the-packet-flow', DERIVED),
    sdwan: tier('adapted', '818746/sd-wan-related-diagnose-commands', DERIVED),
    ipsec: tier('adapted', '44240/ipsec-related-diagnose-commands', DERIVED),
    ha: tier('synthetic', '63913/check-ha-synchronization-status', INVENTED),
    conserve: tier('synthetic', '194558/conserve-mode', INVENTED),
    misc: { tier: 'synthetic', sourceUrl: 'https://docs.fortinet.com/document/fortigate/8.0.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet', note: INVENTED },
    cli: tier('synthetic', '257686/cli-error-codes', 'Simulator CLI. Return codes follow the documented list; message text may differ on a device.')
  };

  function flowLines(t) {
    const p = t.packet;
    if (t.ingressDown) return [`No packet received: ${p.inIf} is down.`];
    const out = [`msg="vd-root received a packet(proto=${p.proto}, ${p.src}:${p.sport}->${p.dst}:${p.dport}) from ${p.inIf}."`, 'msg="allocate a new session"'];
    if (t.dnat) out.push(`msg="DNAT ${p.dst}:${p.dport}->${t.dnat.ip}:${t.dnat.port}"`);
    if (!t.route) return out.concat('msg="no route to destination, drop"');
    out.push(`msg="find a route: gw-${t.route.gateway && t.route.gateway !== '0.0.0.0' ? t.route.gateway : (t.dnat ? t.dnat.ip : p.dst)} via ${t.route.device}"`);
    if (!t.policy || t.policy.action !== 'accept') return out.concat(`msg="Denied by forward policy check (policy ${t.policy ? t.policy.id : 0})"`);
    if (t.snatIp) out.push(`msg="find SNAT: IP-${t.snatIp}, port-${p.sport}"`);
    out.push(`msg="Allowed by Policy-${t.policy.id}:${t.snatIp ? ' SNAT' : (t.tunnel ? ' encrypt' : '')}"`);
    if (t.tunnel) out.push(`msg="enter IPsec tunnel-${t.tunnel.name}"`);
    if (t.blocked) out.push(`Security profile (${t.blocked.by}): ${t.blocked.detail}`);
    return out;
  }

  function routeLines(sim, database) {
    const head = database
      ? ['Codes: C - connected, S - static', '       > - selected route, * - FIB route', 'Routing table for VRF=0']
      : ['Codes: C - connected, S - static', '       * - candidate default', 'Routing table for VRF=0'];
    return head.concat(sim.routes().filter((r) => database || r.active).map((r) => {
      const code = database ? `${r.type}    ${r.active ? '*>' : '  '} ` : `${r.type}${r.prefix === '0.0.0.0/0' ? '*' : ' '}      `;
      if (r.type === 'C') return `${code}${r.prefix} is directly connected, ${r.device}`;
      const via = r.gateway && r.gateway !== '0.0.0.0' ? `via ${r.gateway}, ${r.device}` : `via ${r.device}`;
      return `${code}${r.prefix} [${r.distance}/0] ${via}`;
    }));
  }

  const peerGw = (t) => (t.config ? t.config['remote-gw'] : '0.0.0.0');

  // Verify commands: words (each may be abbreviated), provenance, and a renderer over the simulator.
  const VERIFY = [
    { words: 'get router info routing-table all', prov: 'routes', out: (s) => routeLines(s, false) },
    { words: 'get router info routing-table database', prov: 'routes', out: (s) => routeLines(s, true) },
    { words: 'get system status', prov: 'misc', out: (s, a, lab) => [`Version: FortiGate simulator, FortiOS ${lab.fortiosVersion} training model`, `Hostname: ${s.object('system global').hostname || lab.hostname}`] },
    { words: 'get system interface', prov: 'misc', out: (s) => s.entries('system interface').map((i) => `== [ ${i.id} ]  ip: ${i.ip}  status: ${s.isDown(i.id) ? 'down' : 'up'}  allowaccess: ${(i.allowaccess || []).join(' ')}`) },
    { words: 'execute dhcp lease-list', prov: 'misc', out: (s) => { const rows = s.entries('system interface').map((i) => [i.id, s.dhcp(i.id)]).filter((r) => r[1]); return rows.length ? rows.map(([n, d]) => `${n}  IP ${d.ip}  netmask ${d.netmask}  gateway ${d.gateway}`) : ['(no leases: no working DHCP server)']; } },
    {
      words: 'diagnose sys sdwan member', prov: 'sdwan',
      out: (s) => { const m = s.members(); return m.length ? m.map((x) => `Member(${x.id}): interface: ${x.interface}, gateway: ${x.gateway}, priority: 0 1024, weight: 0`) : ['(SD-WAN is not enabled or has no members)']; }
    },
    {
      words: 'diagnose sys sdwan health-check', optional: 2, prov: 'sdwan', // [status] [name]
      out: (s, rest) => {
        const name = rest[0] && 'status'.startsWith(rest[0]) ? rest[1] : rest[0];
        const all = s.object('system sdwan')['health-check'];
        if (!all.length || !s.members().length) return ['(no health check configured)'];
        const hc = name ? all.filter((h) => h.id === name) : all;
        if (!hc.length) return [`(no health check named ${name})`];
        return [].concat(...hc.map((h) => [`Health Check(${h.id}):`, ...s.members().map((m) => (m.alive
          ? `Seq(${m.id} ${m.interface}): state(alive), packet-loss(0.000%) latency(0.110), jitter(0.024) sla_map=0x0`
          : `Seq(${m.id} ${m.interface}): state(dead), packet-loss(100.000%) sla_map=0x0`))]));
      }
    },
    {
      words: 'diagnose sys sdwan service4', prov: 'sdwan',
      out: (s) => {
        const rules = s.object('system sdwan').service;
        if (!rules.length) return ['(no SD-WAN rules)'];
        return [].concat(...rules.map((r) => [`Service(${r.id}): ${r.name || ''} mode(${r.mode})`, `  Members: ${(r['priority-members'] || []).map((id) => { const m = s.members().find((x) => x.id === String(id)); return m ? `${id}(${m.interface}, ${m.alive ? 'alive' : 'dead'})` : `${id}(missing)`; }).join(' ')}`]));
      }
    },
    {
      words: 'diagnose vpn ike gateway list', prov: 'ipsec',
      out: (s) => { const t = s.tunnels(); return t.length ? [].concat(...t.map((x) => ['vd: root/0', `name: ${x.name}`, `version: ${x.config['ike-version']}`, `addr: -> ${peerGw(x)}`, `IKE SA: created 1/1  established ${x.p1 ? '1/1' : '0/1'}`, `IPsec SA: established ${x.p2 ? '1/1' : '0/1'}`, x.reason ? `(simulator reason: ${x.reason})` : 'status: established'])) : ['(no IPsec phase 1 configured)']; }
    },
    {
      words: 'diagnose vpn tunnel list', prov: 'ipsec',
      out: (s) => { const t = s.tunnels(); return t.length ? [].concat(...t.map((x) => [`name=${x.name} ver=${x.config['ike-version']} -> ${peerGw(x)}`, x.phase2 ? `proxyid=${x.phase2.id} src: ${x.phase2['src-subnet']}  dst: ${x.phase2['dst-subnet']}` : 'proxyid_num=0', x.up ? 'SA: ref=3 (established)' : 'SA: none'])) : ['(no tunnels)']; }
    },
    { words: 'get vpn ipsec tunnel summary', prov: 'ipsec', out: (s) => s.tunnels().map((x) => `'${x.name}' ${peerGw(x)}:0  selectors(total,up): 1/${x.up ? 1 : 0}`).concat(s.tunnels().length ? [] : ['(no tunnels)']) },
    {
      words: 'get system ha status', prov: 'ha',
      out: (s) => {
        const h = s.ha();
        if (h.config.mode === 'standalone') return ['HA Health Status: standalone', 'Mode: Standalone'];
        if (!h.formed) return ['HA Health Status: no peer found', `Mode: HA ${h.config.mode.toUpperCase()}`, `Group Name: ${h.config['group-name'] || ''}`, `Group ID: ${h.config['group-id']}`];
        const local = h.primary === 'local';
        return ['HA Health Status: OK', 'Mode: HA A-P', `Group Name: ${h.config['group-name']}`, `Group ID: ${h.config['group-id']}`,
          `Primary     : ${local ? 'this unit' : 'peer unit'}`, `Secondary   : ${local ? 'peer unit' : 'this unit'}`, 'Configuration Status: in-sync'];
      }
    },
    {
      words: 'diagnose hardware sysinfo conserve', prov: 'conserve',
      out: (s) => { const c = s.conserve(); return [`memory conserve mode: ${c.active ? 'on' : 'off'}`, `memory used: ${c.used}%`, `memory used threshold extreme: ${c.extreme}%`, `memory used threshold red: ${c.red}%`, `memory used threshold green: ${c.green}%`]; }
    },
    {
      words: 'diagnose test authserver ldap', args: 3, prov: 'misc',
      out: (s, [server, user, password]) => {
        const state = s.ldap(server);
        const good = state.ok && s.world.directory.users[user] === password;
        return [good ? `authenticate '${user}' against '${server}' succeeded!` : `authenticate '${user}' against '${server}' failed! (${state.reason || 'invalid credentials'})`];
      }
    },
    {
      words: 'diagnose test authserver radius', args: 4, prov: 'misc',
      out: (s, [server, , user, password]) => {
        const state = s.radius(server);
        const good = state.ok && s.world.radius.users[user] === password;
        return [good ? `authenticate '${user}' against '${server}' succeeded!` : `authenticate '${user}' against '${server}' failed! (${state.reason || 'invalid credentials'})`];
      }
    },
    { words: 'execute log fortianalyzer test-connectivity', prov: 'misc', out: (s) => { const f = s.faz(); return f.ok ? [`FortiAnalyzer ${f.config.server}: connection allowed`, `Upload option: ${f.config['upload-option']}`] : [`Connection failed: ${f.reason}`]; } }
  ];

  function matchVerify(tokens) {
    return VERIFY.find((v) => {
      const words = v.words.split(' ');
      const extra = tokens.length - words.length - (v.args || 0);
      return extra >= 0 && extra <= (v.optional || 0) && words.every((w, i) => w.startsWith(tokens[i]));
    }) || null;
  }

  function createSession(lab) {
    const E = dep('ConfigEngine', './config-engine.js');
    const Sim = dep('LabSim', './lab-sim.js');
    const config = E.createConfig(dep('ConfigSchema', '../data/config-schema.js'), lab.initialConfig);
    const down = [];
    let blockId = 0;
    let hintsShown = 0;
    let passed = false;
    let revealed = false;

    const sim = (links) => Sim.createSim(config, links, lab.env);

    function block(command, kind, prov, lines) {
      blockId += 1;
      const provenance = { ...prov, label: prov.tier === 'adapted' ? 'Adapted' : 'Synthetic' };
      return { blockId: `lab-${blockId}`, command, kind, provenance, lines: lines.map((text, i) => ({ lineId: `lab-${blockId}-${i}`, text })), selectable: false };
    }

    function run(raw) {
      const tokens = E.tokenize(raw);
      const verify = config.atRoot() && tokens.length ? matchVerify(tokens) : null;
      if (verify) return { blocks: [block(raw, 'output', PROV[verify.prov], verify.out(sim(down), tokens.slice(verify.words.split(' ').length), lab))] };
      const r = config.run(raw);
      const lines = r.unknown ? r.lines.concat('(Lab note: this command is not modelled in this lab. It may be valid on a real FortiGate.)') : r.lines;
      return { blocks: lines.length ? [block(raw, r.ok ? 'output' : 'error', PROV.cli, lines)] : [] };
    }

    function traffic(id) {
      const t = (lab.traffic || []).find((x) => x.id === id);
      if (!t) return { blocks: [] };
      return { blocks: [block(`Traffic generated: ${t.label}`, 'output', PROV.flow, flowLines(sim(down).trace(t.packet)))] };
    }

    function setLink(name, up) {
      const i = down.indexOf(name);
      if (up && i >= 0) down.splice(i, 1);
      if (!up && i < 0) down.push(name);
      return { blocks: [block(`Link ${name} ${up ? 'up' : 'down'}`, 'system', PROV.cli, [`Simulated link on ${name} is now ${up ? 'up' : 'down'}.`])] };
    }

    // Grades the configuration with all links up, whatever the learner has toggled.
    function check() {
      const graded = sim([]);
      // A check that cannot read the configuration it needs counts as not met.
      const met = (c) => { try { return Boolean(c.test(graded)); } catch (_err) { return false; } };
      const results = lab.checks.map((c) => ({ id: c.id, label: c.label, passed: met(c) }));
      passed = results.every((r) => r.passed);
      return { results, passed };
    }

    return {
      run,
      traffic,
      setLink,
      check,
      help: (raw) => {
        const list = config.help(raw).map((o) => `  ${o.token}`);
        return { blocks: [block(raw, 'help', PROV.cli, list.length ? list : ['  No completions at this position.'])] };
      },
      complete: (raw) => config.complete(raw),
      prompt: () => config.prompt(lab.hostname),
      isLinkUp: (name) => !down.includes(name),
      hint: () => {
        if (hintsShown < lab.hints.length) hintsShown += 1;
        return { shown: lab.hints.slice(0, hintsShown), more: hintsShown < lab.hints.length };
      },
      hintsShown: () => lab.hints.slice(0, hintsShown),
      reveal: () => { revealed = true; },
      solution: () => (passed || revealed ? lab.solution : null)
    };
  }

  const api = { createSession, verifyCommands: () => VERIFY.map((v) => v.words) };
  root.FGTLab = root.FGTLab || {};
  root.FGTLab.LabEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
