(function (root) {
  'use strict';

  // L2 commands (ARP, interface addresses, netlink), rendered from device.arp and device.interfaces so they agree with the routing and interface commands.
  // Layouts follow tests/golden/<actionId>.txt; every `note` states what is borrowed or a lab value. Returns null for a target the device does not define.
  // Not rendered (docs/qa/unsourced-commands.md): bare `diagnose netlink interface list`, `diagnose netlink device list`, `diagnose netlink brctl`, `execute ping`, `execute traceroute`, `execute ping-options`.
  const DR = (root.FGTLab && root.FGTLab.DeviceRender) || (typeof require === 'function' ? require('../device-render.js') : null);
  if (!DR) return;

  const ARP_DOC = 'https://docs.fortinet.com/document/fortigate/8.0.3/administration-guide/473534/arp-table';
  const ifIndex = (d, name) => { const l = d.interfaces || []; const i = l.findIndex((x) => x.name === name); return i < 0 ? null : (l[i].index !== undefined ? l[i].index : i + 3); }; // lab value: index = position + 3 unless the device states it
  const hex8 = (n) => n.toString(16).padStart(8, '0');
  const arpOf = (d) => (d.arp || []).filter((e) => ifIndex(d, e.ifname) !== null); // an entry on an unknown interface is not printed
  const ARP_NOTE = 'Entries follow device.arp (neighbor IP, MAC, state and counters are lab values); the interface index comes from device.interfaces. A device without ARP entries is not rendered (empty-table layout unsourced).';

  DR.register('get.system.arp', {
    sourceUrl: ARP_DOC, tier: 'docs', version: '8.0.3', checked80: true,
    note: `${ARP_NOTE} Only entries with an \`age\` (minutes, lab value) are listed: the docs sample lists 3 of the 6 cache entries and does not state the rule.`,
    render(d) {
      const rows = arpOf(d).filter((e) => e.age !== undefined);
      if (!rows.length) return null;
      return ['Address           Age(min)   Hardware Addr      Interface', ...rows.map((e) => `${e.ip.padEnd(18)}${String(e.age).padEnd(11)}${e.mac} ${e.ifname}`)];
    }
  });

  DR.register('ip.arp.list', {
    sourceUrl: ARP_DOC, tier: 'docs', version: '8.0.3', checked80: true,
    note: `${ARP_NOTE} State prints as 8-digit hex; an entry without a MAC (FAILED) prints no MAC field, as in the sample.`,
    render(d) {
      const rows = arpOf(d);
      if (!rows.length) return null;
      return rows.map((e) => `index=${ifIndex(d, e.ifname)} ifname=${e.ifname} ${e.ip} ${e.mac ? `${e.mac} ` : ''}state=${hex8(e.state)} use=${e.use} confirm=${e.confirm} update=${e.update} ref=${e.ref}`);
    }
  });

  DR.register('ip.address.list', {
    sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.1/administration-guide/275719/cellular-interface-support-for-ipv6-new', tier: 'docs', version: '7.4.1', checked80: false,
    note: 'One line per addressed interface of device.interfaces, ordered by interface index (lab value: position + 3 unless stated). A real unit also lists its loopback entries (127.0.0.1 root, vsys_ha, vsys_fgfm); those are not generated. 7.4.1 sample, not checked against 8.0.',
    render(d) {
      const rows = (d.interfaces || []).filter((i) => i.ip && i.ip !== '0.0.0.0').map((i) => ({ i, idx: ifIndex(d, i.name) })).sort((a, b) => a.idx - b.idx);
      return rows.length ? rows.map(({ i, idx }) => `IP=${i.ip}->${i.ip}/${i.mask} index=${idx} devname=${i.name}`) : null;
    }
  });

  // Named form only: the bare form (all interfaces) has no cited sample. Ethernet (type=1) interfaces that are up; the down and tunnel layouts are unsourced.
  DR.register('netlink.interface.list', {
    sourceUrl: 'https://community.fortinet.com/fortigate-3/technical-tip-understanding-diagnose-netlink-interface-list-full-options-210867', tier: 'kb', version: 'unspecified', checked80: false,
    note: 'Name, index and MAC follow device.interfaces. MTU 1500, Qdisc=mq and every counter and the snapshot time are fixed lab values copied from the KB sample (the device model holds no traffic counters). The KB sample is from a VMware unit and has no ref/state/fw_flags line (other samples have one). Only the named form of an up physical interface is rendered; the bare form, down interfaces and tunnels are not.',
    render(d, args) {
      const i = args.name && (d.interfaces || []).find((x) => x.name === args.name);
      if (!i || i.type !== 'physical' || i.status !== 'up' || !i.mac) return null;
      return [`if=${i.name} family=00 type=1 index=${ifIndex(d, i.name)} mtu=1500 link=0 master=0`, 'flags=up broadcast run multicast',
        `Qdisc=mq hw_addr=${i.mac} broadcast_addr=ff:ff:ff:ff:ff:ff`,
        'stat: rxp=61149 txp=81109 rxb=5839308 txb=52396373 rxe=0 txe=0 rxd=0 txd=0 mc=95 collision=0 @ time=1678486883',
        're: rxl=0 rxo=0 rxc=0 rxf=0 rxfi=0 rxm=0', 'te: txa=0 txc=0 txfi=0 txh=0 txw=0', 'misc rxc=0 txc=0'];
    }
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = { registered: true };
})(typeof window !== 'undefined' ? window : globalThis);
