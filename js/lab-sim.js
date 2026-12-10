/* Behaviour simulator over a lab configuration. Pure: createSim(config, down, env).
   `down` lists interfaces without link; `env` describes the lab's outside world (peer, servers).
   Only what labs use is modelled (docs/adr/0001). */
(function (root) {
  'use strict';

  const dep = (name, file) => (root.FGTLab && root.FGTLab[name]) || require(file);
  const SERVICES = { HTTP: [6, 80], HTTPS: [6, 443], DNS: [17, 53], SSH: [6, 22], RDP: [6, 3389], PING: [1] };
  const ZONE = 'virtual-wan-link';
  // A list left unset means the device default offer, which these labs treat as compatible.
  const overlap = (mine, theirs) => !mine || !mine.length || mine.some((x) => theirs.includes(x));

  function createSim(config, down, env) {
    const E = dep('ConfigEngine', './config-engine.js');
    const world = env || {};
    const linksDown = down || [];
    const split = (ipmask) => {
      const [ip, mask] = ipmask.split(' ');
      return { ip: E.parseIp(ip), bits: E.bitsFromMask(mask) };
    };
    const contains = (ipmask, ip) => {
      const n = split(ipmask);
      const size = 2 ** (32 - n.bits);
      return Math.floor(E.parseIp(ip) / size) === Math.floor(n.ip / size);
    };
    const prefix = (ipmask) => {
      const n = split(ipmask);
      const size = 2 ** (32 - n.bits);
      return `${E.formatIp(Math.floor(n.ip / size) * size)}/${n.bits}`;
    };
    const find = (path, id) => config.entries(path).find((e) => e.id === id) || null;
    const isDown = (name, extra) => {
      const intf = find('system interface', name);
      return linksDown.includes(name) || (extra || []).includes(name) || Boolean(intf && intf.status === 'down');
    };

    /* ---------------------------------------------------------- IPsec */

    function ipsec(name, extra, seen) {
      const p1 = find('vpn ipsec phase1-interface', name);
      if (!p1) return { name, exists: false, p1: false, p2: false, up: false, reason: 'no phase 1' };
      const peer = (world.peers || {})[p1['remote-gw']];
      const visited = (seen || []).concat(name);
      // A backup tunnel with `set monitor` stays down while the monitored tunnel is up.
      const standby = (p1.monitor || []).some((m) => !visited.includes(m) && ipsec(m, extra, visited).up);
      let reason = null;
      if (standby) reason = 'standby: monitored tunnel is up';
      else if (isDown(p1.interface, extra)) reason = 'interface down';
      else if (!peer) reason = 'no response from remote gateway';
      else if (p1['ike-version'] !== peer.ikeVersion) reason = 'IKE version mismatch';
      else if (!overlap(p1.proposal, peer.proposal) || !overlap(p1.dhgrp, peer.dhgrp)) reason = 'no proposal chosen';
      else if (p1.psksecret !== peer.psk) reason = 'authentication failed (pre-shared key)';
      const p2s = config.entries('vpn ipsec phase2-interface').filter((p) => p.phase1name === name);
      const p2 = !reason && p2s.find((p) => overlap(p.proposal, peer.proposal2) && overlap(p.dhgrp, peer.dhgrp)
        && p['src-subnet'] === peer.dst && p['dst-subnet'] === peer.src);
      return { name, exists: true, p1: !reason, p2: Boolean(p2), up: Boolean(p2), reason: reason || (p2 ? null : 'quick mode selector or proposal mismatch'), config: p1, phase2: p2 || p2s[0] || null };
    }

    const tunnels = (extra) => config.entries('vpn ipsec phase1-interface').map((p) => ipsec(p.id, extra));

    /* ---------------------------------------------------------- routing and SD-WAN */

    const sdwan = () => config.object('system sdwan');
    function members(extra) {
      const s = sdwan();
      if (s.status !== 'enable') return [];
      return s.members.map((m) => ({ ...m, alive: !isDown(m.interface, extra) }));
    }

    function routes(extra) {
      const list = [];
      config.entries('system interface').forEach((i) => {
        if (!isDown(i.id, extra) && split(i.ip).ip) list.push({ type: 'C', prefix: prefix(i.ip), dst: i.ip, device: i.id, distance: 0, priority: 0, active: true });
      });
      const statics = [];
      config.entries('router static').filter((r) => r.status === 'enable').forEach((r) => {
        const base = { type: 'S', prefix: prefix(r.dst), dst: r.dst, distance: r.distance, priority: r.priority };
        if (r['sdwan-zone'] && r['sdwan-zone'].length) {
          members(extra).filter((m) => m.alive).forEach((m) => statics.push({ ...base, device: m.interface, gateway: m.gateway, sdwan: true }));
          return;
        }
        if (!r.device || isDown(r.device, extra)) return;
        if (find('vpn ipsec phase1-interface', r.device) && !ipsec(r.device, extra).up) return;
        statics.push({ ...base, device: r.device, gateway: r.gateway });
      });
      statics.forEach((r) => {
        r.active = !list.some((c) => c.type === 'C' && c.prefix === r.prefix)
          && r.distance === Math.min(...statics.filter((o) => o.prefix === r.prefix).map((o) => o.distance));
      });
      return list.concat(statics).sort((a, b) => split(a.dst).ip - split(b.dst).ip || a.distance - b.distance);
    }

    const addrHit = (names, ip) => names.some((n) => n === 'all' || config.entries('firewall address').some((a) => a.id === n && contains(a.subnet, ip)));

    // First matching SD-WAN rule with a live preferred member, or null.
    function sdwanPick(packet, extra) {
      const alive = members(extra).filter((m) => m.alive);
      for (const rule of sdwan().service || []) {
        if (!addrHit(rule.dst || [], packet.dst) || !addrHit(rule.src || [], packet.src)) continue;
        const member = (rule['priority-members'] || []).map((id) => alive.find((m) => m.id === String(id))).find(Boolean);
        if (member) return { rule, member };
      }
      return null;
    }

    function lookup(ip, extra, packet) {
      const best = routes(extra)
        .filter((r) => r.active && contains(r.dst, ip))
        .sort((a, b) => split(b.dst).bits - split(a.dst).bits || a.priority - b.priority)[0] || null;
      if (!best || !best.sdwan) return best;
      const choice = sdwanPick(packet || { src: '0.0.0.0', dst: ip }, extra);
      return choice ? { ...best, device: choice.member.interface, gateway: choice.member.gateway, rule: choice.rule.id } : best;
    }

    /* ---------------------------------------------------------- authentication */

    function ldap(name) {
      const s = find('user ldap', name);
      const d = world.directory;
      if (!s || !d) return { ok: false, reason: 'server not configured' };
      if (s.server !== d.ip) return { ok: false, reason: 'cannot reach server' };
      if (d.secure && (s.secure !== d.secure || s.port !== d.port)) return { ok: false, reason: 'secure connection refused' };
      if (s.type !== 'regular' || s.username !== d.bindUser || s.password !== d.bindPassword) return { ok: false, reason: 'bind failed' };
      if (s.dn !== d.dn || s.cnid !== d.cnid) return { ok: false, reason: 'user not found' };
      return { ok: true, reason: null };
    }

    function radius(name) {
      const s = find('user radius', name);
      const r = world.radius;
      if (!s || !r) return { ok: false, reason: 'server not configured' };
      if (s.server !== r.ip) return { ok: false, reason: 'cannot reach server' };
      return s.secret === r.secret ? { ok: true, reason: null } : { ok: false, reason: 'invalid secret' };
    }

    function authServers(user) {
      const out = [];
      if (world.directory && world.directory.users[user]) config.entries('user ldap').forEach((s) => { if (ldap(s.id).ok) out.push(s.id); });
      if (world.radius && world.radius.users[user]) config.entries('user radius').forEach((s) => { if (radius(s.id).ok) out.push(s.id); });
      return out;
    }

    const userInGroups = (user, groups) => groups.some((g) => {
      const group = find('user group', g);
      return Boolean(group && user && authServers(user).some((s) => (group.member || []).includes(s)));
    });

    /* ---------------------------------------------------------- security profiles */

    // 'deep', 'certificate' or 'none': how much of an HTTPS session the policy lets FortiGate see.
    function sslMode(policy) {
      const name = policy['ssl-ssh-profile'];
      if (name === 'deep-inspection') return 'deep';
      if (name === 'certificate-inspection') return 'certificate';
      const profile = find('firewall ssl-ssh-profile', name);
      const status = profile && profile.https.status;
      if (status === 'deep-inspection') return 'deep';
      return status === 'certificate-inspection' ? 'certificate' : 'none';
    }

    const sslDeep = (policy) => sslMode(policy) === 'deep';

    function urlMatch(entry, url) {
      if (entry.type === 'wildcard') {
        const rx = new RegExp(`^${entry.url.split('*').map((p) => p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`);
        return rx.test(url) || rx.test(url.split('/')[0]);
      }
      if (entry.type === 'regex') {
        try { return new RegExp(entry.url).test(url); } catch (_err) { return false; }
      }
      return url === entry.url || url.startsWith(`${entry.url}/`);
    }

    function inspect(policy, packet) {
      if (!policy || policy['utm-status'] !== 'enable') return null;
      const https = packet.dport === 443;
      const visible = !https || sslDeep(policy);
      const usable = (path, field) => {
        const p = policy[field] ? find(path, policy[field]) : null;
        return p && (p['feature-set'] === undefined || p['feature-set'] === policy['inspection-mode']) ? p : null;
      };
      const web = usable('webfilter profile', 'webfilter-profile');
      // Web filtering HTTPS needs at least certificate inspection (the server name).
      if (web && packet.url && (!https || sslMode(policy) !== 'none')) {
        const table = find('webfilter urlfilter', String(web.web['urlfilter-table']));
        // Without deep inspection only the server name of an HTTPS request is visible.
        const seen = visible ? packet.url : packet.url.split('/')[0];
        const hit = table && table.entries.find((e) => e.status === 'enable' && urlMatch(e, seen));
        if (hit && hit.action === 'block') return { by: 'webfilter', detail: `URL ${seen} blocked by URL filter entry ${hit.id}` };
      }
      const av = usable('antivirus profile', 'av-profile');
      if (av && packet.virus && visible && av.http['av-scan'] === 'block') return { by: 'antivirus', detail: `file blocked: ${packet.virus}` };
      const ips = usable('ips sensor', 'ips-sensor');
      if (ips && packet.attack && visible) {
        const hit = ips.entries.find((e) => e.status !== 'disable' && (!e.severity || e.severity.includes(packet.attack.severity)));
        if (hit && (hit.action === 'block' || hit.action === 'reset')) return { by: 'ips', detail: `attack ${packet.attack.name} ${hit.action === 'reset' ? 'reset' : 'blocked'}` };
      }
      const app = usable('application list', 'application-list');
      if (app && packet.app) {
        const hit = app.entries.find((e) => (e.category || []).includes(packet.app.category));
        if (hit && hit.action !== 'pass') return { by: 'appctrl', detail: `application ${packet.app.name} blocked (category ${packet.app.category})` };
      }
      return null;
    }

    /* ---------------------------------------------------------- forwarding */

    const intf = (names, name) => names.includes('any') || names.includes(name)
      || (names.includes(ZONE) && members().some((m) => m.interface === name));

    // A VIP translates only when an enabled policy from the arriving interface references it.
    function vipFor(packet) {
      const used = (id) => config.entries('firewall policy').some((p) => p.status === 'enable' && p.dstaddr.includes(id) && intf(p.srcintf, packet.inIf));
      return config.entries('firewall vip').find((v) => v.extip === packet.dst && (v.extintf === 'any' || v.extintf === packet.inIf)
        && (v.portforward !== 'enable' || (v.extport === packet.dport && (v.protocol === 'udp' ? 17 : 6) === packet.proto)) && used(v.id)) || null;
    }

    function matches(p, packet, outIf, vip) {
      const svc = p.service.some((s) => s === 'ALL' || (SERVICES[s][0] === packet.proto && (!SERVICES[s][1] || SERVICES[s][1] === packet.dport)));
      const dst = vip ? p.dstaddr.includes(vip.id) : addrHit(p.dstaddr, packet.dst);
      if (!(p.status === 'enable' && intf(p.srcintf, packet.inIf) && intf(p.dstintf, outIf) && addrHit(p.srcaddr, packet.src) && dst && svc)) return false;
      return !p.groups || !p.groups.length || userInGroups(packet.user, p.groups);
    }

    function trace(original, extra) {
      const result = { packet: original, vip: null, dnat: null, route: null, policy: null, allowed: false, snatIp: null, blocked: null, tunnel: null, ingressDown: false };
      // Nothing arrives over a dead link or an IPsec tunnel that is not up.
      const from = find('vpn ipsec phase1-interface', original.inIf);
      if (isDown(original.inIf, extra) || (from && !ipsec(original.inIf, extra).up)) {
        result.ingressDown = true;
        return result;
      }
      const vip = vipFor(original);
      let port = original.dport;
      if (vip) {
        if (vip.portforward === 'enable' && vip.mappedport) port = vip.mappedport;
        result.vip = vip;
        result.dnat = { ip: vip.mappedip, port };
      }
      const target = vip ? vip.mappedip : original.dst;
      result.route = lookup(target, extra, { ...original, dst: target });
      if (!result.route) return result;
      const policy = config.entries('firewall policy').find((p) => matches(p, { ...original, dport: port }, result.route.device, vip)) || null;
      result.policy = policy;
      result.allowed = Boolean(policy && policy.action === 'accept');
      if (!result.allowed) return result;
      if (policy.nat === 'enable') {
        const pool = policy.ippool === 'enable' && policy.poolname ? find('firewall ippool', policy.poolname[0]) : null;
        if (pool) {
          // Overload pool mapping from the 8.0.2 dynamic SNAT guide: Y = P1 + X mod R1.
          const first = E.parseIp(pool.startip);
          const count = Math.max(1, E.parseIp(pool.endip) - first + 1);
          result.snatIp = E.formatIp(first + (E.parseIp(original.src) % count));
        } else {
          const out = find('system interface', result.route.device);
          result.snatIp = out ? out.ip.split(' ')[0] : null;
        }
      }
      if (find('vpn ipsec phase1-interface', result.route.device)) result.tunnel = ipsec(result.route.device, extra);
      result.blocked = inspect(policy, original);
      if (result.blocked) result.allowed = false;
      return result;
    }

    /* ---------------------------------------------------------- system services */

    function ha(extra) {
      const c = config.object('system ha');
      const peer = world.haPeer;
      const formed = Boolean(peer && c.mode === peer.mode && c['group-id'] === peer.groupId && c['group-name'] === peer.groupName
        && c.password === peer.password && c.hbdev && c.hbdev.includes(peer.hbdev) && !isDown(peer.hbdev, extra));
      if (!formed) return { formed: false, config: c, primary: null };
      const lostMonitor = (c.monitor || []).some((m) => isDown(m, extra));
      // The peer is already running, so without override its uptime outranks our priority.
      // shortcut: equal priority (serial number tie-break) is not modelled; add it if a lab needs it.
      const wins = !lostMonitor && c.override === 'enable' && c.priority > peer.priority;
      return { formed: true, config: c, primary: wins ? 'local' : 'peer', lostMonitor };
    }

    function dhcp(intfName) {
      const server = config.entries('system dhcp server').find((s) => s.interface === intfName && s.status === 'enable');
      if (!server || !server['ip-range'].length || isDown(intfName)) return null;
      return { ip: server['ip-range'][0]['start-ip'], end: server['ip-range'][server['ip-range'].length - 1]['end-ip'], gateway: server['default-gateway'], netmask: server.netmask };
    }

    function conserve() {
      const g = config.object('system global');
      const used = world.memoryUsed || 0;
      return {
        used,
        extreme: g['memory-use-threshold-extreme'], red: g['memory-use-threshold-red'], green: g['memory-use-threshold-green'],
        // Conserve mode starts at red and, once entered, lasts until memory falls below green.
        active: used >= g['memory-use-threshold-red'] || Boolean(world.inConserve && used >= g['memory-use-threshold-green']),
        avFailopen: g['av-failopen'], ipsFailopen: config.object('ips global')['fail-open']
      };
    }

    function faz() {
      const s = config.object('log fortianalyzer setting');
      if (!world.faz || s.status !== 'enable') return { ok: false, reason: 'FortiAnalyzer logging is not enabled', config: s };
      if (s.server !== world.faz.ip) return { ok: false, reason: 'cannot reach FortiAnalyzer', config: s };
      return { ok: true, reason: null, config: s };
    }

    return {
      entries: config.entries, object: config.object,
      contains, prefix, isDown, routes, lookup, members, sdwanPick, trace, ipsec, tunnels, ha, dhcp, conserve, faz, ldap, radius, authServers, sslMode, sslDeep, world
    };
  }

  const api = { createSim };
  root.FGTLab = root.FGTLab || {};
  root.FGTLab.LabSim = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
