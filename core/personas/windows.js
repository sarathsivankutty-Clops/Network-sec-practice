'use strict';

// Windows command prompt over the shared network model.

const { loadCatalog } = require('../catalog.js');
const { real, approximate, notSimulated, isAddress, maskOf } = require('./common.js');

const NIC = 'Ethernet0';

const macOf = (name) => {
  let seed = [...name].reduce((n, c) => (n * 33 + c.charCodeAt(0)) >>> 0, 5381);
  const parts = ['00', '0C', '29'];
  for (let i = 0; i < 3; i += 1) {
    parts.push((seed & 255).toString(16).padStart(2, '0').toUpperCase());
    seed >>>= 8;
  }
  return parts.join('-');
};

module.exports = function createWindows(network, device) {
  const catalog = loadCatalog('windows');
  const { kind, interfaces } = network.config(device);
  const iface = Object.keys(interfaces)[0];
  const user = kind === 'server' ? 'Administrator' : 'user';

  const prompt = () => `C:\\Users\\${user}>`;

  function address() {
    const port = network.config(device).interfaces[iface];
    if (!port.dhcp) {
      const [ip, bits] = port.ip.split('/');
      return { dhcp: false, apipa: false, ip, mask: maskOf(Number(bits)), gateway: port.gateway || '' };
    }
    const lease = network.dhcp(device);
    return lease.ok
      ? { dhcp: true, apipa: false, ip: lease.ip, mask: lease.mask, gateway: lease.gateway }
      : { dhcp: true, apipa: true, ip: lease.ip, mask: '255.255.0.0', gateway: '' };
  }

  const field = (label, value) => `   ${label} :${value ? ` ${value}` : ''}`;

  const addressLines = (a, preferred) => [
    field(a.apipa ? 'Autoconfiguration IPv4 Address. .' : 'IPv4 Address. . . . . . . . . . .', `${a.ip}${preferred}`),
    field('Subnet Mask . . . . . . . . . . .', a.mask),
    field('Default Gateway . . . . . . . . .', a.gateway),
  ];

  const adapter = (body) => ['', 'Windows IP Configuration', '', ...body];

  function summary() {
    return approximate(adapter([`Ethernet adapter ${NIC}:`, '',
      field('Connection-specific DNS Suffix  .', ''), ...addressLines(address(), '')]));
  }

  function detail() {
    const a = address();
    const lines = adapter([
      field('Host Name . . . . . . . . . . . .', device),
      field('Primary Dns Suffix  . . . . . . .', ''),
      field('Node Type . . . . . . . . . . . .', 'Mixed'),
      field('IP Routing Enabled. . . . . . . .', 'No'),
      field('WINS Proxy Enabled. . . . . . . .', 'No'),
      '', `Ethernet adapter ${NIC}:`, '',
      field('Connection-specific DNS Suffix  .', ''),
      field('Description . . . . . . . . . . .', 'Intel(R) 82574L Gigabit Network Connection'),
      field('Physical Address. . . . . . . . .', macOf(device)),
      field('DHCP Enabled. . . . . . . . . . .', a.dhcp ? 'Yes' : 'No'),
      field('Autoconfiguration Enabled . . . .', 'Yes'),
      ...addressLines(a, '(Preferred)'),
    ]);
    // Only the layout without a lease has a documented sample.
    return a.apipa ? real(lines) : approximate(lines);
  }

  function release(released) {
    if (!network.config(device).interfaces[iface].dhcp) return notSimulated();
    network.set(device, iface, 'released', released);
    return summary();
  }

  function ipconfig([option = '']) {
    const choice = option.toLowerCase();
    if (!choice) return summary();
    if (choice === '/all') return detail();
    if (choice === '/release') return release(true);
    if (choice === '/renew') return release(false);
    return notSimulated();
  }

  function ping(args) {
    const target = args.find(isAddress) || args[args.length - 1];
    if (!isAddress(target)) {
      return approximate([`Ping request could not find host ${target || ''}. Please check the name and try again.`]);
    }
    const { ok } = network.ping(device, target);
    const reply = ok ? `Reply from ${target}: bytes=32 time<1ms TTL=128` : 'Request timed out.';
    return real(['', `Pinging ${target} with 32 bytes of data:`, '', reply, reply, reply, reply, '',
      `Ping statistics for ${target}:`,
      `    Packets: Sent = 4, Received = ${ok ? 4 : 0}, Lost = ${ok ? 0 : 4} (${ok ? 0 : 100}% loss),`,
      ...(ok ? ['Approximate round trip times in milli-seconds:', '    Minimum = 0ms, Maximum = 0ms, Average = 0ms'] : [])]);
  }

  const HANDLERS = { ipconfig, ping };

  function run(line) {
    if (!line.trim()) return real();
    const found = catalog.resolve(line);
    if (found.status !== 'known') {
      return real([`'${line.trim().split(/\s+/)[0]}' is not recognized as an internal or external command,`,
        'operable program or batch file.', '']);
    }
    return HANDLERS[found.command] ? HANDLERS[found.command](found.args) : notSimulated();
  }

  return { prompt, run, help: catalog.help, complete: catalog.complete };
};
