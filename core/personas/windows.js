'use strict';

// Windows command prompt over the shared network model.

const { loadCatalog } = require('../catalog.js');
const { real, approximate, notSimulated, isAddress, maskOf, networkOf, bitsOf, macOf, lookup } = require('./common.js');

const NIC = 'Ethernet0';

const SERVER_ONLY = /^Get-(Dhcp|DnsServer)/;
const dashed = (name) => macOf(name).toUpperCase().replace(/:/g, '-');

module.exports = function createWindows(network, device) {
  const catalog = loadCatalog('windows');
  const { kind, interfaces } = network.config(device);
  // shortcut: only the first adapter is shown, add the others when a server has two.
  const iface = Object.keys(interfaces)[0];
  const user = kind === 'server' ? 'Administrator' : 'user';

  const prompt = () => `C:\\Users\\${user}>`;

  function address() {
    const port = network.config(device).interfaces[iface] || {};
    if (!port.dhcp) {
      const [ip, bits] = (port.ip || '0.0.0.0/0').split('/');
      return { dhcp: false, apipa: false, ip, mask: maskOf(Number(bits)), gateway: port.gateway || '' };
    }
    const lease = network.dhcp(device);
    return lease.ok
      ? { dhcp: true, apipa: false, ip: lease.ip, mask: lease.mask, gateway: lease.gateway, dns: lease.dns }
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
      field('Physical Address. . . . . . . . .', dashed(device)),
      field('DHCP Enabled. . . . . . . . . . .', a.dhcp ? 'Yes' : 'No'),
      field('Autoconfiguration Enabled . . . .', 'Yes'),
      ...addressLines(a, '(Preferred)'),
      ...(a.dns ? [field('DNS Servers . . . . . . . . . . .', a.dns)] : []),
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

  const targetOf = (args) => args.find((a) => !/^[-/]/.test(a));

  function nslookup([name, server]) {
    if (!name) return notSimulated();
    const answer = lookup(network, device, name, server);
    if (!answer.answered) return approximate(['DNS request timed out.', '    timeout was 2 seconds.', `*** Request to ${answer.server || 'UnKnown'} timed-out`]);
    const head = ['Server:  UnKnown', `Address:  ${answer.server}`, ''];
    return approximate(answer.ip
      ? [...head, `Name:    ${name}`, `Address:  ${answer.ip}`, '']
      : [...head, `*** UnKnown can't find ${name}: Non-existent domain`]);
  }

  function tracert(args) {
    const name = targetOf(args);
    const target = name && (isAddress(name) ? name : lookup(network, device, name).ip);
    if (!target) return approximate([`Unable to resolve target system name ${name || ''}.`]);
    const { ok, hops } = network.ping(device, target);
    const row = (n, rest) => `${String(n).padStart(3)}    ${rest}`;
    return approximate(['', `Tracing route to ${target} over a maximum of 30 hops`, '',
      ...hops.map((h, i) => row(i + 1, `<1 ms    <1 ms    <1 ms  ${h.ip}`)),
      ...(ok ? [] : [row(hops.length + 1, '*        *        *     Request timed out.')]),
      '', 'Trace complete.']);
  }

  // Neighbors on the same segment that answer.
  function neighbors() {
    const mine = address();
    if (mine.apipa) return [];
    const bits = bitsOf(mine.mask);
    return network.deviceNames().filter((n) => n !== device)
      .flatMap((n) => network.addresses(n).map((a) => ({ ...a, device: n })))
      .filter((a) => networkOf(a.ip, bits) === networkOf(mine.ip, bits) && network.ping(device, a.ip).ok);
  }

  function arp([option]) {
    if (option !== '-a') return notSimulated();
    return approximate(['', `Interface: ${address().ip} --- 0xb`, '  Internet Address      Physical Address      Type',
      ...neighbors().map((n) => `  ${n.ip.padEnd(22)}${dashed(n.device).toLowerCase().padEnd(22)}dynamic`)]);
  }

  function route([verb = '']) {
    if (verb.toLowerCase() !== 'print') return notSimulated();
    const a = address();
    const row = (net, mask, gateway) => `${net.padStart(17)}${mask.padStart(17)}${gateway.padStart(17)}${a.ip.padStart(17)}`;
    return approximate(['IPv4 Route Table', '===========================================================================', 'Active Routes:',
      'Network Destination        Netmask          Gateway       Interface',
      ...(a.gateway ? [row('0.0.0.0', '0.0.0.0', a.gateway)] : []),
      row(networkOf(a.ip, bitsOf(a.mask)), a.mask, 'On-link'),
      '===========================================================================']);
  }

  function netIpAddress() {
    const a = address();
    return approximate(['', `IPAddress         : ${a.ip}`, `InterfaceAlias    : ${NIC}`, 'AddressFamily     : IPv4',
      `PrefixLength      : ${bitsOf(a.mask)}`, `PrefixOrigin      : ${a.apipa ? 'WellKnown' : a.dhcp ? 'Dhcp' : 'Manual'}`, '']);
  }

  function testNetConnection(args) {
    const name = targetOf(args);
    const target = name && (isAddress(name) ? name : lookup(network, device, name).ip);
    if (!target) return approximate([`WARNING: Name resolution of ${name || ''} failed`]);
    return approximate(['', `ComputerName     : ${name}`, `RemoteAddress    : ${target}`, `InterfaceAlias   : ${NIC}`,
      `SourceAddress    : ${address().ip}`, `PingSucceeded    : ${network.ping(device, target).ok ? 'True' : 'False'}`, '']);
  }

  function scopeStatistics() {
    const scopes = network.config(device).dhcpScopes || [];
    return approximate(['', 'ScopeId         Free  InUse  Reserved', '-------         ----  -----  --------',
      ...scopes.map((s) => {
        const used = network.deviceNames().filter((n) => Object.values(network.config(n).interfaces).some((i) => i.dhcp))
          .filter((n) => { const lease = network.dhcp(n); return lease.ok && lease.gateway === s.gateway; }).length;
        return `${s.subnet.split('/')[0].padEnd(16)}${String(200 - used).padEnd(6)}${String(used).padEnd(7)}0`;
      }), '']);
  }

  function dnsRecords() {
    const records = network.config(device).records || {};
    return approximate(['', 'HostName   RecordType  RecordData', '--------   ----------  ----------',
      ...Object.entries(records).map(([name, ip]) => `${name.split('.')[0].padEnd(11)}A           ${ip}`), '']);
  }

  const HANDLERS = {
    ipconfig, ping, nslookup, tracert, arp, route,
    'Get-NetIPAddress': netIpAddress,
    'Test-NetConnection': testNetConnection,
    'Get-DhcpServerv4ScopeStatistics': scopeStatistics,
    'Get-DnsServerResourceRecord': dnsRecords,
  };

  function run(line) {
    if (!line.trim()) return real();
    const found = catalog.resolve(line);
    if (found.status !== 'known' || (kind === 'pc' && SERVER_ONLY.test(found.command))) {
      return real([`'${line.trim().split(/\s+/)[0]}' is not recognized as an internal or external command,`,
        'operable program or batch file.', '']);
    }
    if (!HANDLERS[found.command] || found.args.includes('/?')) return notSimulated();
    return HANDLERS[found.command](found.args);
  }

  return { prompt, run, help: catalog.help, complete: catalog.complete };
};
