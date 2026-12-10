(function (root) {
  'use strict';

  // Per-ticket device state that read-only command renderers draw from (see js/device-render.js).
  // Values come from each ticket's own topology and outputs; anything the ticket never states is a neutral lab value.
  const M24 = '255.255.255.0';
  const M30 = '255.255.255.252';
  const ifc = (name, ip, mask, alias, mac) => ({
    name, ip, mask, status: 'up',
    speed: '1000', // lab value
    type: 'physical', alias, mac,
    allowaccess: ['ping', 'https', 'ssh'] // lab value
  });
  const tun = (name, mac) => ({ name, ip: '0.0.0.0', mask: '255.255.255.255', status: 'up', speed: '0', type: 'tunnel', alias: '', mac }); // lab value
  const conn = (prefix, dev) => ({ type: 'connected', prefix, via: null, dev, ad: 0, metric: 0 });
  const stat = (prefix, via, dev) => ({ type: 'static', prefix, via, dev, ad: 10, metric: 0 });
  const pol = (id, name, srcintf, dstintf, srcaddr, dstaddr, service, nat) => ({
    id, name, srcintf: [srcintf], dstintf: [dstintf], srcaddr: [srcaddr], dstaddr: [dstaddr], service: [service],
    action: 'accept', nat,
    status: 'enable' // lab value (tickets show no status line)
  });
  const base = { version: '7.4.4', build: '2662', platform: 'FortiGate-VM64-KVM', mode: 'NAT' }; // TKT-001..004 only (7.4): stated for implicit-deny and rpf; lab value for ipsec-phase2 and wrong-nat (no get.system.status)
  const v8 = Object.assign({}, base, { version: '8.0.2', build: '1000' }); // 8.0 tickets (fortiosVersion '8.0'): version matches the HA ticket's stated v8.0.2; build is a lab value

  const DEVICES = {
    'implicit-deny': Object.assign({}, base, {
      hostname: 'FGT-EDGE',
      serial: 'FGVM01LAB0000001',
      interfaces: [
        ifc('port1', '10.10.10.1', M24, 'LAN', '00:09:0f:00:01:01'), // mac: lab value
        ifc('dmz', '10.10.20.1', M24, 'DMZ', '00:09:0f:00:01:02'), // mac: lab value
        ifc('port2', '172.16.50.1', M24, 'Servers', '00:09:0f:00:01:03'), // mac: lab value
        ifc('wan1', '203.0.113.10', M24, 'WAN', '00:09:0f:00:01:04') // mac: lab value
      ],
      routes: [
        stat('0.0.0.0/0', '203.0.113.1', 'wan1'),
        conn('10.10.10.0/24', 'port1'), conn('10.10.20.0/24', 'dmz'),
        conn('172.16.50.0/24', 'port2'), conn('203.0.113.0/24', 'wan1')
      ],
      policies: [
        pol(1, 'LAN-to-Internet', 'port1', 'wan1', 'LAN_10.10.10.0_24', 'all', 'ALL', 'enable'),
        pol(2, 'LAN-to-AppServers', 'port1', 'port2', 'LAN_10.10.10.0_24', 'APP-01_172.16.50.10', 'HTTPS', 'disable')
      ]
    }),
    rpf: Object.assign({}, base, {
      hostname: 'FGT-CORE',
      serial: 'FGVM01LAB0000002',
      interfaces: [
        ifc('port1', '10.0.0.2', M30, '', '00:09:0f:00:02:01'), // alias, mac: lab value
        ifc('port2', '10.0.2.2', M30, '', '00:09:0f:00:02:02'), // alias, mac: lab value
        ifc('port3', '192.168.11.1', M24, '', '00:09:0f:00:02:03') // alias, mac: lab value
      ],
      routes: [
        conn('10.0.0.0/30', 'port1'), conn('10.0.2.0/30', 'port2'),
        stat('172.16.1.0/24', '10.0.0.1', 'port1'), conn('192.168.11.0/24', 'port3')
      ],
      policies: [
        pol(5, 'Branch-to-HQ', 'port2', 'port3', 'Branch_172.16.1.0_24', 'HQ_192.168.11.0_24', 'ALL', 'disable')
      ]
    }),
    'ipsec-phase2': Object.assign({}, base, {
      hostname: 'FGT-HQ',
      serial: 'FGVM01LAB0000003', // lab value
      interfaces: [
        ifc('port1', '10.10.1.1', M24, '', '00:09:0f:00:03:01'), // alias, mac: lab value
        ifc('wan1', '198.51.100.1', M24, '', '00:09:0f:00:03:02'), // alias, mac: lab value
        tun('to_Branch', '00:00:00:00:00:00')
      ],
      routes: [
        stat('0.0.0.0/0', '198.51.100.254', 'wan1'), conn('10.10.1.0/24', 'port1'),
        stat('10.20.5.0/24', null, 'to_Branch'), conn('198.51.100.0/24', 'wan1')
      ],
      policies: [
        pol(6, 'HQ-to-Branch-VPN', 'port1', 'to_Branch', 'HQ_10.10.1.0_24', 'Branch_10.20.5.0_24', 'ALL', 'disable')
      ]
    }),
    'wrong-nat': Object.assign({}, base, {
      hostname: 'FGT-EDGE',
      serial: 'FGVM01LAB0000004', // lab value
      interfaces: [
        ifc('port1', '10.10.1.1', M24, '', '00:09:0f:00:04:01'), // alias, mac: lab value
        ifc('wan1', '203.0.113.10', M24, '', '00:09:0f:00:04:02') // alias, mac: lab value; /24 mask lab value (matches the connected route)
      ],
      routes: [
        stat('0.0.0.0/0', '203.0.113.1', 'wan1'), conn('10.10.1.0/24', 'port1'), conn('203.0.113.0/24', 'wan1')
      ],
      policies: [
        pol(4, 'Billing-to-Partner-API', 'port1', 'wan1', 'BILLING-01_10.10.1.40', 'Partner_API_198.51.100.25', 'HTTPS', 'enable')
      ]
    }),
    'conserve-mode': Object.assign({}, v8, {
      hostname: 'FGT-EDGE',
      serial: 'FGVM01LAB0000005', // lab value
      interfaces: [
        ifc('port2', '10.0.1.1', M24, '', '00:09:0f:00:05:01'), // alias, mac: lab value
        ifc('port1', '203.0.113.10', M24, '', '00:09:0f:00:05:02') // alias, mac, /24 mask: lab value
      ],
      routes: [
        stat('0.0.0.0/0', '203.0.113.1', 'port1'), // lab value
        conn('10.0.1.0/24', 'port2'), conn('203.0.113.0/24', 'port1')
      ],
      policies: [
        pol(3, 'LAN-to-Internet', 'port2', 'port1', 'all', 'all', 'ALL', 'enable') // name, addresses, service: lab value
      ]
    }),
    'ha-out-of-sync': Object.assign({}, v8, {
      platform: 'FortiGate-VM64-HV',
      hostname: 'FGT-A',
      serial: 'FGVMXXXX00000007',
      interfaces: [
        ifc('port1', '10.0.1.1', M24, '', '00:09:0f:00:06:01'), // ip, alias, mac: lab value
        ifc('port2', '203.0.113.10', M24, '', '00:09:0f:00:06:02'), // ip, alias, mac: lab value
        Object.assign(ifc('port4', '0.0.0.0', '0.0.0.0', 'HA heartbeat', '00:09:0f:00:06:04'), { speed: '10000' }) // ip, mac: lab value; speed from get.system.ha (physical/10000full)
      ],
      routes: [
        stat('0.0.0.0/0', '203.0.113.1', 'port2'), conn('10.0.1.0/24', 'port1'), conn('203.0.113.0/24', 'port2') // lab value
      ],
      policies: [
        pol(1, 'LAN-to-Internet', 'port1', 'port2', 'all', 'all', 'ALL', 'enable') // lab value
      ]
    }),
    'sdwan-member': Object.assign({}, v8, {
      hostname: 'FGT-BR',
      serial: 'FGVM01LAB0000007', // lab value
      interfaces: [
        ifc('port1', '10.0.5.1', M24, 'LAN', '00:09:0f:00:07:01'), // ip, alias, mac: lab value
        ifc('wan1', '192.0.2.10', M24, '', '00:09:0f:00:07:02'), // alias, mac: lab value
        ifc('wan2', '198.51.100.10', M24, '', '00:09:0f:00:07:03'), // alias, mac: lab value
        { name: 'virtual-wan-link', ip: '0.0.0.0', mask: '0.0.0.0', status: 'up', speed: '0', type: 'sdwan', alias: '', mac: '00:00:00:00:00:00' } // SD-WAN zone (ticket enables sdwan); lab value
      ],
      routes: [
        // wan2's gateway is deliberately not a route: the ticket only reveals it through its own sdwan outputs
        stat('0.0.0.0/0', '192.0.2.1', 'wan1'), // lab value
        conn('10.0.5.0/24', 'port1'), conn('192.0.2.0/24', 'wan1'), conn('198.51.100.0/24', 'wan2')
      ],
      policies: [
        pol(1, 'Branch-to-App', 'port1', 'virtual-wan-link', 'all', 'all', 'HTTPS', 'enable') // lab value
      ]
    }),
    'ipsec-phase1': Object.assign({}, v8, {
      hostname: 'FGT-HQ',
      serial: 'FGVM01LAB0000008', // lab value
      interfaces: [
        ifc('port1', '10.10.1.1', M24, '', '00:09:0f:00:08:01'), // ip, alias, mac: lab value
        ifc('wan1', '198.51.100.1', M24, '', '00:09:0f:00:08:02'), // alias, mac, /24 mask: lab value (matches the connected route)
        tun('to_DC', '00:00:00:00:00:00')
      ],
      routes: [
        stat('0.0.0.0/0', '198.51.100.254', 'wan1'), conn('10.10.1.0/24', 'port1'),
        stat('10.30.1.0/24', null, 'to_DC'), conn('198.51.100.0/24', 'wan1') // lab value
      ],
      policies: [
        pol(1, 'HQ-to-DC-VPN', 'port1', 'to_DC', 'all', 'all', 'ALL', 'disable') // lab value
      ]
    }),
    'vip-unreachable': Object.assign({}, v8, {
      hostname: 'FGT-DC',
      serial: 'FGVM01LAB0000009', // lab value
      interfaces: [
        ifc('wan1', '198.51.100.10', M24, '', '00:09:0f:00:09:01'), // alias, mac: lab value
        ifc('dmz', '172.16.1.1', M24, '', '00:09:0f:00:09:02') // alias, mac: lab value
      ],
      routes: [
        stat('0.0.0.0/0', '198.51.100.1', 'wan1'), conn('172.16.1.0/24', 'dmz'), conn('198.51.100.0/24', 'wan1')
      ],
      policies: [
        pol(12, 'Publish-Web', 'wan1', 'dmz', 'all', 'SRV_172.16.1.20', 'HTTPS', 'disable') // nat: lab value
      ]
    }),
    'ldap-group': Object.assign({}, v8, {
      hostname: 'FGT-HQ',
      serial: 'FGVM01LAB0000010', // lab value
      interfaces: [
        ifc('port3', '10.10.4.1', M24, '', '00:09:0f:00:10:03'), // alias, mac, /24 mask: lab value
        ifc('port4', '10.50.0.1', M24, '', '00:09:0f:00:10:04') // ip, alias, mac: lab value (finance app subnet)
      ],
      routes: [
        conn('10.10.4.0/24', 'port3'), conn('10.50.0.0/24', 'port4')
      ],
      policies: [
        Object.assign(pol(8, 'Finance-Access', 'port3', 'port4', 'all', 'Finance-App', 'ALL', 'disable'), { groups: ['Finance'] }) // name, service, nat: lab value; groups from the hand policy
      ]
    }),
    'https-warning': Object.assign({}, v8, {
      hostname: 'FGT-HQ',
      serial: 'FGVM01LAB0000011', // lab value
      interfaces: [
        ifc('port2', '10.10.10.1', M24, '', '00:09:0f:00:11:02'), // alias, mac: lab value
        ifc('port1', '203.0.113.10', M24, '', '00:09:0f:00:11:01') // ip, alias, mac: lab value
      ],
      routes: [
        stat('0.0.0.0/0', '203.0.113.1', 'port1'), conn('10.10.10.0/24', 'port2'), conn('203.0.113.0/24', 'port1')
      ],
      policies: [
        pol(4, 'LAN-to-Internet', 'port2', 'port1', 'all', 'all', 'ALL', 'enable') // name, addresses, service: lab value
      ]
    }),
    'webfilter-block': Object.assign({}, v8, {
      hostname: 'FGT-HQ',
      serial: 'FGVM01LAB0000012', // lab value
      interfaces: [
        ifc('port2', '10.10.1.1', M24, '', '00:09:0f:00:12:02'), // alias, mac: lab value
        ifc('port1', '203.0.113.10', M24, '', '00:09:0f:00:12:01') // ip, alias, mac: lab value
      ],
      routes: [
        stat('0.0.0.0/0', '203.0.113.1', 'port1'), conn('10.10.1.0/24', 'port2'), conn('203.0.113.0/24', 'port1') // lab value
      ],
      policies: [
        pol(2, 'LAN-to-Internet', 'port2', 'port1', 'all', 'all', 'ALL', 'enable') // name, addresses, service: lab value
      ]
    })
  };

  // Resource figures behind get system status/performance, diagnose sys top and diagnose hardware sysinfo.
  // Only conserve-mode states its figures (its own outputs); every other ticket keeps neutral healthy lab values.
  const LAB_RESOURCES = { // lab value (all keys)
    cpu: { user: 1, system: 0, nice: 0, idle: 99, iowait: 0, irq: 0, softirq: 0, steal: 0 },
    mem: { totalK: 2004540, usedK: 586528, freeK: 1333012, freeableK: 85000 },
    network: [[1, 0], [0, 0], [0, 0]], // kbps in / out over 1, 10, 30 minutes
    sessions: [25, 25, 25], setupRate: [0, 0, 0],
    uptime: { days: 6, hours: 14, minutes: 16 },
    vmCpus: 1, ramMb: 1992,
    systemTime: 'Tue Dec 1 09:14:22 2026', lastReboot: 'warm reboot', haMode: 'standalone',
    conserve: { state: 'off', extremePct: 95, redPct: 88, greenPct: 82 },
    processes: [
      { name: 'bcm.user', pid: 93, state: 'S <', cpu: 0.3, mem: 0.4 },
      { name: 'httpsd', pid: 18922, state: 'S', cpu: 0.2, mem: 0.5 },
      { name: 'newcli', pid: 20195, state: 'R', cpu: 0.1, mem: 0.1 },
      { name: 'cmdbsvr', pid: 115, state: 'S', cpu: 0.0, mem: 0.8 },
      { name: 'miglogd', pid: 136, state: 'S', cpu: 0.0, mem: 0.5 },
      { name: 'forticron', pid: 146, state: 'S', cpu: 0.0, mem: 0.5 }
    ],
    crashlog: [],
    global: {}
  };
  const RESOURCES = {
    'conserve-mode': Object.assign({}, LAB_RESOURCES, { // figures from the ticket's get.system.perf, hardware.conserve, sys.top, crashlog and show.system.global outputs
      cpu: { user: 3, system: 4, nice: 0, idle: 93, iowait: 0, irq: 0, softirq: 0, steal: 0 },
      mem: { totalK: 1020928, usedK: 906240, freeK: 72192, freeableK: 42496 },
      sessions: [1840, 1812, 1790], // 10 and 30 minute averages: lab value
      uptime: { days: 12, hours: 3, minutes: 11 },
      ramMb: 1024, // lab value
      conserve: { state: 'on', extremePct: 95, redPct: 88, greenPct: 82 },
      processes: [
        { name: 'wad', pid: 1822, state: 'S', cpu: 0.9, mem: 31.4 },
        { name: 'scanunitd', pid: 188, state: 'S <', cpu: 0.4, mem: 12.2 },
        { name: 'newcli', pid: 20195, state: 'R', cpu: 0.1, mem: 0.1 }, // from here: lab value
        { name: 'cmdbsvr', pid: 115, state: 'S', cpu: 0.0, mem: 0.8 }
      ],
      crashlog: [
        '2026-12-04 14:02:36 service=kernel conserve=on total="997 MB" used="882 MB" red="877 MB"',
        '2026-12-04 14:02:36 green="817 MB" msg="Kernel enters memory conserve mode"'
      ],
      global: { 'av-failopen': 'off' }
    }),
    'ha-out-of-sync': Object.assign({}, LAB_RESOURCES, { haMode: 'a-p, primary' }) // from the ticket's get.system.status
  };
  Object.keys(DEVICES).forEach((id) => {
    const d = DEVICES[id];
    d.resources = Object.assign({ buildDate: d.version.startsWith('7.') ? '240514' : '250930' }, RESOURCES[id] || LAB_RESOURCES); // 7.4.4 date from the ticket's status sample; 8.0 date: lab value
  });

  // ARP cache: one healthy entry per static next hop reachable over a physical interface (lab values: MAC, state, counters; no ticket states any ARP data).
  Object.keys(DEVICES).forEach((id) => {
    const d = DEVICES[id];
    const gws = [];
    d.routes.filter((r) => r.type === 'static' && r.via).forEach((r) => {
      const i = d.interfaces.find((x) => x.name === r.dev);
      if (i && i.type === 'physical' && !gws.some((g) => g.ip === r.via)) gws.push({ ip: r.via, ifname: r.dev });
    });
    if (gws.length) {
      d.arp = gws.map((g, n) => ({
        ifname: g.ifname, ip: g.ip, mac: `00:09:0f:aa:00:${(n + 1).toString(16).padStart(2, '0')}`, // lab value
        state: 2, use: 88, confirm: 86, update: 12000, ref: 2, age: 0 // lab value: REACHABLE
      }));
    }
  });

  root.FGT_DEVICES = DEVICES;
  if (typeof module !== 'undefined' && module.exports) module.exports = DEVICES;
})(typeof window !== 'undefined' ? window : globalThis);
