'use strict';

// Linux shell over the shared network model. No sourced samples yet, so every
// handler is marked approximate.

const { loadCatalog } = require('../catalog.js');
const { approximate, notSimulated, isAddress, networkOf, macOf, lookup, real } = require('./common.js');

module.exports = function createLinux(network, device) {
  const catalog = loadCatalog('linux');
  const config = () => network.config(device);
  const prompt = () => `admin@${device.toLowerCase()}:~$ `;

  function ip(args) {
    const [what = '', verb = 'show', ...more] = args.filter((a) => !a.startsWith('-'));
    // Anything but "show" would change or select something this model does not.
    if (!'show'.startsWith(verb) || more.length) return notSimulated();
    const addresses = network.addresses(device);
    if (what && 'address'.startsWith(what)) {
      return approximate(['1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000',
        '    inet 127.0.0.1/8 scope host lo',
        ...addresses.flatMap((a, i) => [
          `${i + 2}: ${a.iface}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000`,
          `    link/ether ${macOf(device)} brd ff:ff:ff:ff:ff:ff`,
          `    inet ${a.ip}/${a.bits} brd ${networkOf(a.ip, a.bits).replace(/\d+$/, '255')} scope global ${a.iface}`,
        ])]);
    }
    if (what && 'route'.startsWith(what)) {
      return approximate(addresses.flatMap((a) => [
        ...(a.gateway ? [`default via ${a.gateway} dev ${a.iface}`] : []),
        `${networkOf(a.ip, a.bits)}/${a.bits} dev ${a.iface} proto kernel scope link src ${a.ip}`,
      ]));
    }
    return notSimulated();
  }

  const targetOf = (args) => args.find(isAddress) || args.filter((a) => !a.startsWith('-')).pop();
  const addressOf = (name) => (isAddress(name) ? name : lookup(network, device, name).ip);

  function ping(args) {
    const name = targetOf(args);
    const target = name && addressOf(name);
    if (!target) return approximate([`ping: ${name || ''}: Name or service not known`]);
    const { ok } = network.ping(device, target);
    const replies = ok ? [1, 2, 3, 4].map((seq) => `64 bytes from ${target}: icmp_seq=${seq} ttl=64 time=0.5 ms`) : [];
    return approximate([`PING ${name} (${target}) 56(84) bytes of data.`, ...replies, '', `--- ${name} ping statistics ---`,
      `4 packets transmitted, ${ok ? 4 : 0} received, ${ok ? 0 : 100}% packet loss, time 3004ms`]);
  }

  function traceroute(args) {
    const name = targetOf(args);
    const target = name && addressOf(name);
    if (!target) return approximate([`${name || ''}: Name or service not known`]);
    const { ok, hops } = network.ping(device, target);
    const lines = hops.map((h, i) => `${String(i + 1).padStart(2)}  ${h.ip}  0.5 ms  0.5 ms  0.5 ms`);
    if (!ok) lines.push(`${String(hops.length + 1).padStart(2)}  * * *`);
    return approximate([`traceroute to ${name} (${target}), 30 hops max, 60 byte packets`, ...lines]);
  }

  const services = () => config().services || {};

  function ss(args) {
    if (!args.join('').includes('l')) return notSimulated();
    return approximate(['Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process',
      ...Object.entries(services()).filter(([, s]) => s.running).map(([name, s]) => `${s.proto.padEnd(6)}${(s.proto === 'tcp' ? 'LISTEN' : 'UNCONN').padEnd(7)}0      0      ${`0.0.0.0:${s.port}`.padEnd(19)}0.0.0.0:*         users:(("${name}"))`)]);
  }

  function systemctl([verb, unit = '']) {
    if (!['status', 'restart', 'start', 'stop'].includes(verb) || !unit) return notSimulated();
    const name = unit.replace(/\.service$/, '');
    const service = Object.hasOwn(services(), name) && services()[name];
    if (!service) return approximate([`Unit ${name}.service could not be found.`]);
    if (verb !== 'status') {
      network.update(device, 'services', { ...services(), [name]: { ...service, running: verb !== 'stop' } });
      return real();
    }
    return approximate([`● ${name}.service`, `     Loaded: loaded (/lib/systemd/system/${name}.service; enabled)`,
      `     Active: ${service.running ? 'active (running)' : 'inactive (dead)'}`]);
  }

  function cat([file]) {
    if (file === '/etc/resolv.conf') return approximate((config().dns || []).map((d) => `nameserver ${d}`));
    if (file === '/etc/hosts') return approximate(['127.0.0.1 localhost', `127.0.1.1 ${device.toLowerCase()}`]);
    return notSimulated();
  }

  function dig(args) {
    const name = args.find((a) => !/^[-+@]/.test(a));
    if (!name) return notSimulated();
    const at = (args.find((a) => a.startsWith('@')) || '').slice(1);
    const answer = lookup(network, device, name, at || undefined);
    if (!answer.answered) return approximate([`;; communications error to ${answer.server}#53: timed out`, ';; no servers could be reached']);
    return approximate([`;; ->>HEADER<<- opcode: QUERY, status: ${answer.ip ? 'NOERROR' : 'NXDOMAIN'}`, '',
      ';; QUESTION SECTION:', `;${name}.\t\tIN\tA`, '',
      ...(answer.ip ? [';; ANSWER SECTION:', `${name}.\t3600\tIN\tA\t${answer.ip}`, ''] : []),
      `;; SERVER: ${answer.server}#53`]);
  }

  const HANDLERS = { ip, ping, traceroute, ss, systemctl, cat, dig };

  function run(line) {
    if (!line.trim() || line === '\u0003') return real();
    const found = catalog.resolve(line);
    if (found.status !== 'known') return real([`bash: ${found.word}: command not found`]);
    if (!HANDLERS[found.command] || found.args.includes('--help')) return notSimulated();
    return HANDLERS[found.command](found.args);
  }

  return { prompt, run, help: catalog.help, complete: catalog.complete };
};
