'use strict';

// FortiGate CLI. Parsing, "?" and Tab come from js/cli-tree.js, configuration
// from js/config-engine.js and sourced output from js/device-render.js, the same
// modules the tickets and labs use.

const CLITree = require('../../js/cli-tree.js');
const ConfigEngine = require('../../js/config-engine.js');
const DeviceRender = require('../../js/device-render.js');
require('../../js/device-renderers/system.js');
require('../../js/device-renderers/routing.js');
require('../../js/device-renderers/l2.js');
const SCHEMA_MODULE = require('../../data/config-schema.js');
const { real, approximate, notSimulated, isAddress, maskOf, bitsOf, networkOf, macOf } = require('./common.js');

const SCHEMA = SCHEMA_MODULE.SCHEMA || SCHEMA_MODULE;
const ADDRESS_ALL = 'all';
const ICMP = 1; // the only protocol the model sends
const IDLE_RESOURCES = require('../../data/device-models.js')['implicit-deny'].resources;

const withMask = (cidr) => {
  const [ip, bits] = cidr.split('/');
  return `${ip} ${maskOf(Number(bits))}`;
};
const asCidr = (value) => {
  const [ip, mask] = value.split(' ');
  return `${ip}/${bitsOf(mask)}`;
};
const quoted = (list) => list.map((v) => `"${v}"`).join(' ');
const addressNames = (list) => quoted((list || ['any']).map((a) => (a === 'any' ? ADDRESS_ALL : a)));

function initialScript(network, device) {
  const config = network.config(device);
  const script = ['config system global', `set hostname "${device}"`, 'end', 'config system interface'];
  Object.entries(config.interfaces).forEach(([name, port]) => {
    script.push(`edit "${name}"`, ...(port.ip ? [`set ip ${withMask(port.ip)}`] : []), ...(port.shutdown ? ['set status down'] : []), 'next');
  });
  const narrowed = (config.policies || []).flatMap((p) => [...(p.srcaddr || []), ...(p.dstaddr || [])]).filter((a) => a !== 'any');
  script.push('end', 'config firewall address');
  new Set(narrowed).forEach((cidr) => script.push(`edit "${cidr}"`, `set subnet ${withMask(cidr.includes('/') ? cidr : `${cidr}/32`)}`, 'next'));
  script.push('end', 'config router static');
  (config.routes || []).forEach((route, i) => {
    // A next hop off every subnet stays in the configuration, as on the device.
    const out = network.route(device, route.via) || { iface: Object.keys(config.interfaces)[0] };
    script.push(`edit ${i + 1}`, ...(route.dst === '0.0.0.0/0' ? [] : [`set dst ${withMask(route.dst)}`]),
      `set gateway ${route.via}`, `set device "${out.iface}"`, 'next');
  });
  script.push('end', 'config firewall policy');
  (config.policies || []).forEach((p) => {
    script.push(`edit ${p.id}`, ...(p.name ? [`set name "${p.name}"`] : []),
      `set srcintf ${quoted(p.srcintf)}`, `set dstintf ${quoted(p.dstintf)}`,
      `set srcaddr ${addressNames(p.srcaddr)}`, `set dstaddr ${addressNames(p.dstaddr)}`, 'set service "ALL"',
      `set action ${p.action}`, `set nat ${p.nat ? 'enable' : 'disable'}`, 'next');
  });
  script.push('end');
  return script.join('\n');
}

module.exports = function createFortios(network, device) {
  const shell = ConfigEngine.createConfig(SCHEMA, initialScript(network, device));
  const flow = { enabled: false, filter: {}, left: 0, traces: 0 };
  let sniffer = null;
  let pending = [];

  /* ------------------------------------------------ configuration to network */

  function addressesOf(names) {
    return (names || []).map((name) => {
      if (name === ADDRESS_ALL) return 'any';
      const entry = shell.entries('firewall address').find((a) => a.id === name);
      return entry && entry.subnet ? asCidr(entry.subnet) : '0.0.0.0/32';
    });
  }

  function apply() {
    shell.entries('system interface').forEach((port) => {
      // 0.0.0.0 0.0.0.0 means no address, not a route to everything.
      network.set(device, port.id, 'ip', port.ip && !port.ip.startsWith('0.0.0.0 ') ? asCidr(port.ip) : null);
      network.set(device, port.id, 'shutdown', port.status === 'down');
    });
    network.update(device, 'routes', shell.entries('router static')
      .filter((r) => r.status !== 'disable' && r.gateway && r.gateway !== '0.0.0.0')
      .map((r) => ({ dst: r.dst ? asCidr(r.dst) : '0.0.0.0/0', via: r.gateway })));
    network.update(device, 'policies', shell.entries('firewall policy').map((p) => ({
      id: Number(p.id), srcintf: [].concat(p.srcintf || []), dstintf: [].concat(p.dstintf || []),
      srcaddr: addressesOf(p.srcaddr), dstaddr: addressesOf(p.dstaddr),
      action: p.action, nat: p.nat === 'enable', status: p.status,
    })));
  }

  function configure(line) {
    const result = shell.run(line);
    if (result.ok) apply();
    return { result, output: approximate(result.lines) };
  }

  /* ------------------------------------------------ debug flow and sniffer */

  // addr, saddr and daddr match the packet as it arrived or as it leaves.
  const matches = (event, { addr, saddr, daddr, proto }) => {
    const packets = [event, event.egress];
    return (!addr || packets.some((p) => p.src === addr || p.dst === addr))
      && (!saddr || packets.some((p) => p.src === saddr))
      && (!daddr || packets.some((p) => p.dst === daddr))
      && (!proto || proto === ICMP);
  };

  function sniff(event) {
    const kind = event.reply ? 'echo reply' : 'echo request';
    const forwarded = event.verdict === 'accept' || event.verdict === 'forward';
    const seen = [[event.inIface, 'in', event], ...(forwarded ? [[event.outIface, 'out', event.egress]] : [])]
      .filter(([iface]) => sniffer.iface === 'any' || sniffer.iface === iface);
    if (!seen.length) return;
    sniffer.count += 1;
    const time = (sniffer.count / 1000).toFixed(6);
    seen.forEach(([iface, dir, p]) => pending.push(`${time} ${iface} ${dir} ${p.src} -> ${p.dst}: icmp: ${kind}`));
  }

  function trace(event) {
    flow.left -= 1;
    flow.traces += 1;
    const head = (func) => `id=65308 trace_id=${flow.traces} func=${func} msg=`;
    pending.push(`${head('print_pkt_detail')}"vd-root:0 received a packet(proto=1, ${event.src}:1->${event.dst}:2048) tun_id=0.0.0.0 from ${event.inIface}. type=${event.reply ? 0 : 8}, code=0."`);
    if (!event.reply) pending.push(`${head('init_ip_session_common')}"allocate a new session-${String(flow.traces).padStart(8, '0')}"`);
    if (event.outIface) pending.push(`${head('vf_ip_route_input_common')}"find a route: flag=04000000 gw-${event.next} via ${event.outIface}"`);
    if (event.verdict === 'accept') pending.push(`${head('fw_forward_handler')}"Allowed by Policy-${event.policy}:"`);
    if (event.verdict === 'accept' && event.egress.src !== event.src) pending.push(`${head('__ip_session_run_tuple')}"SNAT ${event.src}->${event.egress.src}:1"`);
    if (event.verdict === 'deny') pending.push(`${head('fw_forward_handler')}"Denied by forward policy check (policy ${event.policy})"`);
  }

  network.onPacket((event) => {
    if (event.device !== device) return;
    if (sniffer && matches(event, { addr: sniffer.host })) sniff(event);
    if (flow.enabled && flow.left && matches(event, flow.filter)) trace(event);
  });

  function stopSniffer() {
    if (!sniffer) return [];
    const { count } = sniffer;
    sniffer = null;
    return ['', `${count} packets received by filter`, '0 packets dropped by kernel'];
  }

  function startSniffer([iface = 'any', filter = '']) {
    const host = (filter.match(/(?:host\s+)?((?:\d{1,3}\.){3}\d{1,3})/) || [])[1] || null;
    sniffer = { iface, host, count: 0 };
    return approximate([`interfaces=[${iface}]`, `filters=[${filter || 'none'}]`]);
  }

  /* ------------------------------------------------ show and diagnose output */

  // The shape js/device-renderers expects, built from the live network.
  function model() {
    const config = network.config(device);
    const connected = network.addresses(device);
    return {
      version: '8.0.0', build: '0167', platform: 'FortiGate-VM64-KVM', mode: 'NAT', hostname: device, serial: 'FGVM01LAB0000002',
      // Idle lab values, shared with the tickets: nothing here measures load.
      resources: { ...IDLE_RESOURCES, buildDate: '250101', systemTime: new Date().toString().slice(0, 24) },
      interfaces: Object.entries(config.interfaces).map(([name, port], i) => {
        const [ip, bits] = (port.ip || '0.0.0.0/0').split('/');
        return { name, ip, mask: maskOf(Number(bits)), status: port.shutdown ? 'down' : 'up', speed: '1000', type: 'physical', alias: '', mac: `${macOf(device).slice(0, -2)}0${i}`, allowaccess: ['ping', 'https', 'ssh'] };
      }),
      routes: [
        ...(config.routes || []).map((r) => ({ r, out: network.route(device, r.via) })).filter(({ out }) => out)
          .map(({ r, out }) => ({ type: 'static', prefix: r.dst, via: r.via, dev: out.iface, ad: 10, metric: 0 })),
        ...connected.map((a) => ({ type: 'connected', prefix: `${networkOf(a.ip, a.bits)}/${a.bits}`, via: null, dev: a.iface, ad: 0, metric: 0 })),
      ],
    };
  }

  function ping(target) {
    if (!isAddress(target)) return approximate(['Unable to resolve hostname.']);
    const { ok } = network.ping(device, target);
    const replies = [0, 1, 2, 3, 4].map((n) => (ok ? `64 bytes from ${target}: icmp_seq=${n} ttl=255 time=0.5 ms` : null)).filter(Boolean);
    return approximate([`PING ${target} (${target}): 56 data bytes`, ...replies, '', `--- ${target} ping statistics ---`,
      `5 packets transmitted, ${ok ? 5 : 0} packets received, ${ok ? 0 : 100}% packet loss`]);
  }

  const filterBy = (key, value) => { flow.filter[key] = value; return real(); };

  const ACTIONS = {
    'exec.ping': (args) => ping(args.target),
    'sniffer.packet': (args) => startSniffer(args.snifferArgs || []),
    'debug.flow.filter.addr': (args) => filterBy('addr', args.ip),
    'debug.flow.filter.saddr': (args) => filterBy('saddr', args.ip),
    'debug.flow.filter.daddr': (args) => filterBy('daddr', args.ip),
    'debug.flow.filter.proto': (args) => filterBy('proto', Number(args.proto)),
    'debug.flow.filter.clear': () => { flow.filter = {}; return real(); },
    // Accepted: the trace already shows function names and carries no timestamps to toggle.
    'debug.flow.show.fn.enable': () => real(),
    'debug.console.timestamp.enable': () => real(),
    'debug.console.timestamp.disable': () => real(),
    'debug.flow.trace.start': (args) => { flow.left = Number(args.count) || 10; return real(); },
    'debug.flow.trace.stop': () => { flow.left = 0; return real(); },
    'debug.enable': () => { flow.enabled = true; return real(); },
    'debug.disable': () => { flow.enabled = false; return real(); },
    'debug.reset': () => { Object.assign(flow, { enabled: false, filter: {}, left: 0 }); return real(); },
  };

  const parseError = (message) => real([message, 'Command fail. Return code -61']);

  function command(line) {
    const first = line.trim().split(/\s+/)[0];
    // Inside config every word belongs to the configuration shell.
    if (!shell.atRoot()) return configure(line).output;
    if (['config', 'show'].some((c) => c.startsWith(first))) {
      const { result, output } = configure(line);
      if (!result.unknown) return output;
    }
    const parsed = CLITree.parseCommand(line);
    if (parsed.status !== 'ok') return parseError(parsed.message || `Command parse error before '${first}'`);
    if (ACTIONS[parsed.action]) return ACTIONS[parsed.action](parsed.args);
    const rendered = DeviceRender.render(parsed.action, model(), parsed.args);
    return rendered ? real(rendered.lines.map((l) => l.text)) : notSimulated();
  }

  function run(line) {
    const seen = pending;
    pending = [];
    if (line === '\u0003') return approximate([...seen, ...stopSniffer()]);
    if (!line.trim()) return approximate(seen);
    const stopped = stopSniffer();
    const result = command(line);
    // Traffic the command itself caused is printed with it.
    return { ...result, lines: [...seen, ...stopped, ...result.lines, ...pending.splice(0)] };
  }

  function help(line) {
    if (!shell.atRoot()) return shell.help(line).map((o) => o.token);
    const found = CLITree.getHelp(line);
    return (found.options || []).map((o) => (o.desc ? `${o.token.padEnd(24)}${o.desc}` : o.token));
  }

  function complete(line) {
    if (!shell.atRoot()) return shell.complete(line).completed;
    return CLITree.autocomplete(line).completed || line;
  }

  return { prompt: () => shell.prompt(device), run, help, complete };
};
