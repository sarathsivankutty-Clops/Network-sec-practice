'use strict';

// Cisco IOS router and switch CLI over the shared network model.

const { loadCatalog } = require('../catalog.js');
const { real, approximate, notSimulated, isAddress, maskOf } = require('./common.js');

const TYPES = { Gi: 'GigabitEthernet', Fa: 'FastEthernet', Te: 'TenGigabitEthernet', Vlan: 'Vlan', Po: 'Port-channel' };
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
    if (!name || !(interfaces()[name] || /^Vlan\d+$/.test(name))) return invalid('interface '.length);
    current = name;
    mode = 'if';
    return real();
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

  const EXEC = {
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
  const CONFIG = { interface: enterInterface };
  const INTERFACE = {
    interface: enterInterface,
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
    // The command list also holds "interface vlan", "interface tunnel" and so on.
    const [, type, tail] = /^(interface) (.+)$/.exec(typed) || [];
    const command = type || typed;
    const args = type ? [...tail.split(' '), ...rest] : rest;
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
    return execute(found.command, found.args);
  }

  return { prompt, run, help: catalog.help, complete: catalog.complete };
};
