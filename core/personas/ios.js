'use strict';

// Cisco IOS router and switch CLI over the shared network model.

const { loadCatalog } = require('../catalog.js');
const { real, approximate, notSimulated, isAddress, maskOf, bitsOf, networkOf, macOf } = require('./common.js');

const TYPES = { Gi: 'GigabitEthernet', Fa: 'FastEthernet', Te: 'TenGigabitEthernet', Vlan: 'Vlan', Po: 'Port-channel' };
// Commands whose arguments the catalog also lists as keywords ("interface vlan").
const OPEN_ENDED = ['interface', 'ip nat inside source', 'no ip nat inside source', 'access-list', 'no access-list',
  'ip route', 'no ip route', 'ip access-group', 'no ip access-group', 'ip address', 'traceroute', 'ping'];
const cisco = (mac) => mac.replace(/:/g, '').replace(/(.{4})(?=.)/g, '$1.');
const wildcard = (bits) => maskOf(bits).split('.').map((n) => 255 - Number(n)).join('.');

// "any", "host a.b.c.d" or "a.b.c.d [wildcard]" from the front of the words.
function aclAddress(words) {
  const first = words.shift();
  if (first === 'any') return 'any';
  if (first === 'host') return isAddress(words[0]) ? `${words.shift()}/32` : null;
  if (!isAddress(first)) return null;
  if (!isAddress(words[0])) return `${first}/32`;
  const bits = bitsOf(words.shift().split('.').map((n) => 255 - Number(n)).join('.'));
  return `${first}/${bits}`;
}

const aclText = (address) => {
  if (address === 'any') return 'any';
  const [ip, bits] = address.split('/');
  return bits === '32' ? `host ${ip}` : `${ip} ${wildcard(Number(bits))}`;
};

const PROMPTS = { exec: '#', config: '(config)#', if: '(config-if)#' };

const longName = (name) => name.replace(/^[A-Za-z]+/, (short) => TYPES[short] || short);

// "vl20", "vlan 20" and "g0/24" to the names used in the topology.
function shortName(typed) {
  const match = /^([a-z-]+)([\d/]+)$/i.exec(typed.replace(/\s+/g, ''));
  if (!match) return null;
  const type = Object.entries(TYPES).find(([, long]) => long.toLowerCase().startsWith(match[1].toLowerCase()));
  return type ? `${type[0]}${match[2]}` : null;
}

// "10,20,50-52" to numbers, or null when it is not a VLAN list.
function vlanList(text) {
  if (!/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(text || '')) return null;
  const out = [];
  for (const part of text.split(',')) {
    const [from, to = from] = part.split('-').map(Number);
    if (from < 1 || to > 4094 || to < from) return null;
    for (let v = from; v <= to; v += 1) out.push(v);
  }
  return out;
}

const ranges = (vlans) => [...vlans].sort((a, b) => a - b)
  .reduce((out, v) => {
    const last = out[out.length - 1];
    if (last && v === last[1] + 1) last[1] = v;
    else out.push([v, v]);
    return out;
  }, [])
  .map(([from, to]) => (from === to ? `${from}` : `${from}-${to}`))
  .join(',');

module.exports = function createIos(network, device) {
  const catalog = loadCatalog('ios');
  const interfaces = () => network.config(device).interfaces;
  let mode = 'exec';
  let current = null;
  let argumentAt = 0; // column of the first argument of the line being run, for the caret

  const prompt = () => `${device}${PROMPTS[mode]}`;
  const invalid = (at = 0) => real([`${' '.repeat(prompt().length + at)}^`, "% Invalid input detected at '^' marker.", '']);
  const set = (key, value) => { network.set(device, current, key, value); return real(); };
  const port = () => interfaces()[current] || {};
  const isSwitched = () => Boolean(port().mode);
  const isRouted = () => /^Vlan/.test(current) || !port().mode;

  function showVlanBrief() {
    const entries = Object.entries(interfaces());
    const vlans = new Set([1]);
    entries.forEach(([name, p]) => {
      if (p.mode === 'access') vlans.add(p.vlan);
      if (p.mode === 'trunk') p.allowed.forEach((v) => vlans.add(v));
      if (/^Vlan\d+$/.test(name)) vlans.add(Number(name.slice(4)));
    });
    const lines = ['VLAN Name                             Status    Ports',
      '---- -------------------------------- --------- -------------------------------'];
    [...vlans].sort((a, b) => a - b).forEach((vlan) => {
      const ports = entries.filter(([, p]) => p.mode === 'access' && p.vlan === vlan).map(([name]) => name);
      const name = vlan === 1 ? 'default' : `VLAN${String(vlan).padStart(4, '0')}`;
      const head = `${String(vlan).padEnd(4)} ${name.padEnd(32)} ${'active'.padEnd(9)} `;
      lines.push(`${head}${ports.slice(0, 4).join(', ')}`.trimEnd());
      for (let i = 4; i < ports.length; i += 4) lines.push(`${' '.repeat(head.length)}${ports.slice(i, i + 4).join(', ')}`);
    });
    return real(lines);
  }

  function showTrunks() {
    const trunks = Object.entries(interfaces()).filter(([, p]) => p.mode === 'trunk' && !p.shutdown);
    if (!trunks.length) return real();
    const row = (name, ...rest) => `${name.padEnd(12)}${rest.join('')}`;
    return real(['',
      'Port        Mode             Encapsulation  Status        Native vlan',
      ...trunks.map(([name]) => row(name, 'on'.padEnd(17), '802.1q'.padEnd(15), 'trunking'.padEnd(14), '1')),
      '',
      'Port        Vlans allowed on trunk',
      ...trunks.map(([name, p]) => row(name, ranges(p.allowed) || 'none'))]);
  }

  function showIpInterfaceBrief() {
    const entries = Object.entries(interfaces()).sort(([a], [b]) => /^Vlan/.test(b) - /^Vlan/.test(a));
    return real(['Interface              IP-Address      OK? Method Status                Protocol',
      ...entries.map(([name, p]) => {
        const up = !p.shutdown && (/^Vlan/.test(name) || network.linked(device, name));
        const status = p.shutdown ? 'administratively down' : up ? 'up' : 'down';
        return `${longName(name).padEnd(23)}${(p.ip ? p.ip.split('/')[0] : 'unassigned').padEnd(16)}YES `
          + `${(p.ip ? 'manual' : 'unset').padEnd(7)}${status.padEnd(22)}${up ? 'up' : 'down'}`;
      })]);
  }

  function showRunningConfig(args) {
    const [keyword = '', ...rest] = args;
    if (!keyword || !'interface'.startsWith(keyword.toLowerCase())) return notSimulated();
    const name = shortName(rest.join(''));
    const p = name && interfaces()[name];
    if (!p) return invalid();
    const body = [`interface ${longName(name)}`];
    if (p.mode === 'access') body.push(` switchport access vlan ${p.vlan}`, ' switchport mode access');
    if (p.mode === 'trunk') body.push(` switchport trunk allowed vlan ${ranges(p.allowed)}`, ' switchport mode trunk');
    if (p.ip) {
      const [ip, bits] = p.ip.split('/');
      body.push(` ip address ${ip} ${maskOf(Number(bits))}`);
    }
    (p.helpers || []).forEach((h) => body.push(` ip helper-address ${h}`));
    if (p.aclIn) body.push(` ip access-group ${p.aclIn} in`);
    if (p.aclOut) body.push(` ip access-group ${p.aclOut} out`);
    if (p.nat) body.push(` ip nat ${p.nat}`);
    if (p.shutdown) body.push(' shutdown');
    body.push('end');
    return real(['Building configuration...', '', `Current configuration : ${body.join('\n').length} bytes`, '!', ...body]);
  }

  function ping([ip]) {
    if (!isAddress(ip)) return approximate(['% Unrecognized host or address, or protocol not running.']);
    const { ok } = network.ping(device, ip);
    return real(['Type escape sequence to abort.',
      `Sending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:`,
      ok ? '!!!!!' : '.....',
      ok ? 'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/3 ms' : 'Success rate is 0 percent (0/5)']);
  }

  function enterInterface(args) {
    const name = shortName(args.join(''));
    if (!name || !(interfaces()[name] || /^Vlan\d+$/.test(name))) return invalid(argumentAt);
    current = name;
    mode = 'if';
    return real();
  }

  function ipAddress([ip, mask], remove) {
    if (!isRouted()) return invalid();
    if (remove) return set('ip', null);
    if (!isAddress(ip) || !isAddress(mask)) return invalid(argumentAt);
    return set('ip', `${ip}/${bitsOf(mask)}`);
  }

  function switchportMode([word = '']) {
    const wanted = ['access', 'trunk'].find((m) => word && m.startsWith(word.toLowerCase()));
    if (!wanted || /^Vlan/.test(current)) return invalid(argumentAt);
    if (wanted === 'access' && port().vlan === undefined) set('vlan', 1);
    // A new trunk carries every VLAN this device knows.
    if (wanted === 'trunk' && !port().allowed) {
      set('allowed', [...new Set([1, ...Object.values(interfaces()).flatMap((p) => p.allowed || (p.vlan ? [p.vlan] : []))])].sort((a, b) => a - b));
    }
    return set('mode', wanted);
  }

  function helper(args, remove) {
    const [ip] = args;
    if (!isRouted() || (ip ? !isAddress(ip) : !remove)) return invalid();
    const helpers = port().helpers || [];
    if (!remove) return set('helpers', helpers.includes(ip) ? helpers : [...helpers, ip]);
    return set('helpers', ip ? helpers.filter((h) => h !== ip) : []);
  }

  function allowedVlans(args) {
    const verb = ['add', 'remove'].includes(args[0]) ? args[0] : null;
    const vlans = vlanList(args[verb ? 1 : 0]);
    if (!isSwitched() || !vlans) return invalid();
    const now = port().allowed || [];
    if (verb === 'add') return set('allowed', [...new Set([...now, ...vlans])]);
    if (verb === 'remove') return set('allowed', now.filter((v) => !vlans.includes(v)));
    return set('allowed', vlans);
  }

  function accessVlan([text]) {
    const vlans = vlanList(text);
    return isSwitched() && vlans && vlans.length === 1 ? set('vlan', vlans[0]) : invalid();
  }

  const device_ = () => network.config(device);

  function showIpRoute() {
    const routes = device_().routes || [];
    const connected = network.addresses(device);
    const fallback = routes.find((r) => r.dst === '0.0.0.0/0');
    return approximate(['Codes: L - local, C - connected, S - static, * - candidate default', '',
      fallback ? `Gateway of last resort is ${fallback.via} to network 0.0.0.0` : 'Gateway of last resort is not set', '',
      ...routes.filter((r) => network.route(device, r.via))
        .map((r) => `${(r.dst === '0.0.0.0/0' ? 'S*' : 'S').padEnd(6)}${r.dst} [1/0] via ${r.via}`),
      ...connected.flatMap((a) => [
        `C     ${networkOf(a.ip, a.bits)}/${a.bits} is directly connected, ${longName(a.iface)}`,
        `L     ${a.ip}/32 is directly connected, ${longName(a.iface)}`,
      ])]);
  }

  function showAccessLists() {
    return approximate(Object.entries(device_().acls || {}).flatMap(([name, rules]) => [
      `${Number(name) < 100 ? 'Standard' : 'Extended'} IP access list ${name}`,
      ...rules.map((r, i) => `    ${(i + 1) * 10} ${r.action} ${Number(name) < 100 ? aclText(r.src) : `ip ${aclText(r.src)} ${aclText(r.dst)}`}`),
    ]));
  }

  const showTranslations = () => approximate(['Pro Inside global         Inside local          Outside local         Outside global',
    ...network.translations(device).map((t) => `icmp ${`${t.outside}:1`.padEnd(20)}${`${t.inside}:1`.padEnd(22)}${`${t.to}:1`.padEnd(22)}${t.to}:1`)]);

  const showMacTable = () => approximate(['          Mac Address Table', '-------------------------------------------', '',
    'Vlan    Mac Address       Type        Ports', '----    -----------       --------    -----',
    ...network.macTable(device).map((e) => `${String(e.vlan).padStart(4)}    ${cisco(macOf(e.device))}    DYNAMIC     ${e.port}`)]);

  function showSpanningTree() {
    const entries = Object.entries(interfaces()).filter(([, p]) => p.mode && !p.shutdown);
    const vlans = [...new Set(entries.flatMap(([, p]) => (p.mode === 'access' ? [p.vlan] : p.allowed)))].sort((a, b) => a - b);
    return approximate(vlans.flatMap((vlan) => [
      `VLAN${String(vlan).padStart(4, '0')}`, '  Spanning tree enabled protocol ieee', '',
      'Interface           Role Sts Cost      Prio.Nbr Type', '------------------- ---- --- --------- -------- ----',
      ...entries.filter(([name, p]) => network.linked(device, name) && (p.mode === 'access' ? p.vlan === vlan : p.allowed.includes(vlan)))
        .map(([name]) => `${name.padEnd(20)}Desg FWD 4         128.${name.split('/').pop().padEnd(5)}P2p`),
      '',
    ]));
  }

  function showCdpNeighbors() {
    const rows = Object.keys(interfaces()).map((name) => ({ name, peer: network.peerOf(device, name) }))
      .filter(({ peer }) => peer && network.config(peer.split(':')[0]).os === 'ios')
      .map(({ name, peer }) => `${peer.split(':')[0].padEnd(17)}${name.padEnd(18)}${peer.split(':')[1]}`);
    return approximate(['Device ID        Local Intrfce     Port ID', ...rows]);
  }

  function traceroute(args) {
    const target = args.find(isAddress);
    if (!target) return approximate(['% Unrecognized host or address, or protocol not running.']);
    const { ok, hops } = network.ping(device, target);
    return approximate(['Type escape sequence to abort.', `Tracing the route to ${target}`,
      ...hops.map((h, i) => `  ${i + 1} ${h.ip} 1 msec 1 msec 1 msec`), ...(ok ? [] : [`  ${hops.length + 1}  *  *  *`])]);
  }

  function staticRoute([dst, mask, via], remove) {
    if (!isAddress(dst) || !isAddress(mask) || !(remove && !via) && !isAddress(via)) return invalid();
    const prefix = `${dst}/${bitsOf(mask)}`;
    const others = (device_().routes || []).filter((r) => !(r.dst === prefix && (!via || r.via === via)));
    network.update(device, 'routes', remove ? others : [...others, { dst: prefix, via }]);
    return real();
  }

  function accessList([name, action, ...words]) {
    if (!/^\d+$/.test(name || '') || !['permit', 'deny'].includes(action)) return invalid();
    const extended = Number(name) >= 100;
    if (extended && words.shift() !== 'ip') return notSimulated();
    const src = aclAddress(words);
    const dst = extended ? aclAddress(words) : 'any';
    if (!src || !dst || words.length) return invalid();
    const acls = device_().acls || {};
    network.update(device, 'acls', { ...acls, [name]: [...(acls[name] || []), { action, src, dst }] });
    return real();
  }

  function removeAccessList([name]) {
    const { [name]: gone, ...rest } = device_().acls || {};
    network.update(device, 'acls', rest);
    return real();
  }

  function accessGroup([name, direction = ''], remove) {
    const key = { in: 'aclIn', out: 'aclOut' }[direction.toLowerCase()];
    if (!isRouted() || !name || !key) return invalid();
    return set(key, remove ? null : name);
  }

  const natRole = (role) => (isRouted() ? set('nat', role) : invalid());
  const overload = (args, on) => {
    if (!args.includes('overload')) return notSimulated();
    network.update(device, 'natOverload', on);
    return real();
  };

  const EXEC = {
    'show ip route': showIpRoute,
    'show access-lists': showAccessLists,
    'show ip nat translations': showTranslations,
    'show mac address-table': showMacTable,
    'show spanning-tree': showSpanningTree,
    'show cdp neighbors': showCdpNeighbors,
    traceroute,
    'show vlan brief': showVlanBrief,
    'show interfaces trunk': showTrunks,
    'show ip interface brief': showIpInterfaceBrief,
    'show running-config': showRunningConfig,
    'show running-config interface': (args) => showRunningConfig(['interface', ...args]),
    ping,
    'configure terminal': () => {
      mode = 'config';
      return approximate(['Enter configuration commands, one per line.  End with CNTL/Z.']);
    },
  };
  const CONFIG = {
    interface: enterInterface,
    'ip route': (args) => staticRoute(args, false),
    'no ip route': (args) => staticRoute(args, true),
    'access-list': accessList,
    'no access-list': removeAccessList,
    'ip nat inside source': (args) => overload(args, true),
    'no ip nat inside source': (args) => overload(args, false),
  };
  const INTERFACE = {
    ...CONFIG,
    'ip address': (args) => ipAddress(args, false),
    'no ip address': (args) => ipAddress(args, true),
    'switchport mode': switchportMode,
    'switchport mode access': () => switchportMode(['access']),
    'switchport mode trunk': () => switchportMode(['trunk']),
    'ip access-group': (args) => accessGroup(args, false),
    'no ip access-group': (args) => accessGroup(args, true),
    'ip nat inside': () => natRole('inside'),
    'ip nat outside': () => natRole('outside'),
    'no ip nat inside': () => natRole(null),
    'no ip nat outside': () => natRole(null),
    'ip helper-address': (args) => helper(args, false),
    'no ip helper-address': (args) => helper(args, true),
    'switchport access vlan': accessVlan,
    'switchport trunk allowed vlan': allowedVlans,
    shutdown: () => set('shutdown', true),
    'no shutdown': () => set('shutdown', false),
  };
  const HANDLERS = { exec: EXEC, config: CONFIG, if: INTERFACE };
  const handled = new Set([EXEC, CONFIG, INTERFACE].flatMap(Object.keys));

  function execute(typed, rest) {
    const open = typed !== 'interface range' && OPEN_ENDED.find((base) => typed.startsWith(`${base} `));
    const command = open || typed;
    const args = open ? [...typed.slice(open.length + 1).split(' '), ...rest] : rest;
    if (command === 'end') { mode = 'exec'; return real(); }
    if (command === 'exit') { mode = mode === 'if' ? 'config' : 'exec'; return real(); }
    if (command.startsWith('do ')) {
      const inner = command.slice(3);
      if (mode === 'exec') return invalid();
      return EXEC[inner] ? EXEC[inner](args) : notSimulated();
    }
    const handler = HANDLERS[mode][command];
    if (handler) return handler(args);
    return handled.has(command) ? invalid() : notSimulated();
  }

  function run(line) {
    if (!line.trim()) return real();
    const found = catalog.resolve(line);
    if (found.status === 'unknown') return invalid(found.at);
    if (found.status === 'incomplete') return real(['% Incomplete command.']);
    if (found.status === 'ambiguous') return real([`% Ambiguous command:  "${line.trim()}"`]);
    argumentAt = found.args.length ? line.indexOf(found.args[0]) : line.length;
    return execute(found.command, found.args);
  }

  return { prompt, run, help: catalog.help, complete: catalog.complete };
};
