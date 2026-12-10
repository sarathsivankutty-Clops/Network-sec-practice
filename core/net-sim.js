'use strict';

// One network model shared by every persona. State is configuration only;
// leases and reachability are derived each time they are asked for.

const MAX_HOPS = 8;

const toInt = (ip) => ip.split('.').reduce((n, part) => n * 256 + Number(part), 0);
const maskInt = (bits) => (bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0);
const bitsOf = (mask) => toInt(mask).toString(2).split('1').length - 1;
const toDotted = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const sameSubnet = (a, b, bits) => ((toInt(a) ^ toInt(b)) & maskInt(bits)) === 0;

function cidr(text) {
  const [ip, bits] = text.split('/');
  return { ip, bits: Number(bits) };
}

const vlanOf = (name) => {
  const match = /^Vlan(\d+)$/.exec(name);
  return match ? Number(match[1]) : null;
};

// Whether a switched port carries the VLAN.
const carries = (port, vlan) => !port.shutdown
  && (port.mode === 'access' ? port.vlan === vlan : port.mode === 'trunk' && port.allowed.includes(vlan));

function createNetwork(topology, faults) {
  const devices = structuredClone(topology.devices);
  const peers = new Map();
  topology.links.forEach(([a, b]) => { peers.set(a, b); peers.set(b, a); });

  const config = (device) => devices[device];

  function set(device, iface, key, value) {
    const interfaces = devices[device].interfaces;
    interfaces[iface] = interfaces[iface] || {};
    interfaces[iface][key] = structuredClone(value);
  }

  faults.forEach((f) => set(f.device, f.interface, f.key, f.value));

  // Every layer 3 endpoint that hears a broadcast sent from this interface.
  function domain(device, iface) {
    const members = [];
    const seen = new Set();
    const queue = [];

    function arrive(port, tag) {
      const [name, portName] = port.split(':');
      const target = devices[name].interfaces[portName];
      if (target.shutdown) return;
      if (!target.mode) {
        if (tag === null) members.push({ device: name, iface: portName });
      } else if (target.mode === 'access') {
        if (tag === null) queue.push([name, target.vlan]);
      } else if (tag !== null && target.allowed.includes(tag)) {
        queue.push([name, tag]);
      }
    }

    // The frame is tagged with the VLAN only when it leaves on a trunk.
    function leave(name, portName, vlan) {
      const peer = peers.get(`${name}:${portName}`);
      const port = devices[name].interfaces[portName];
      if (peer && !port.shutdown) arrive(peer, port.mode === 'trunk' ? vlan : null);
    }

    const own = devices[device].interfaces[iface];
    if (own.shutdown) return members;
    if (vlanOf(iface) !== null) queue.push([device, vlanOf(iface)]);
    else leave(device, iface, null);

    while (queue.length) {
      const [name, vlan] = queue.shift();
      if (seen.has(`${name}/${vlan}`)) continue;
      seen.add(`${name}/${vlan}`);
      Object.entries(devices[name].interfaces).forEach(([portName, port]) => {
        if (vlanOf(portName) === vlan) {
          if (!port.shutdown) members.push({ device: name, iface: portName });
        } else if (port.mode && carries(port, vlan)) {
          leave(name, portName, vlan);
        }
      });
    }
    return members.filter((m) => m.device !== device || m.iface !== iface);
  }

  const staticAddress = (device, iface) => {
    const port = devices[device].interfaces[iface];
    return port.ip && !port.shutdown ? { iface, gateway: port.gateway, ...cidr(port.ip) } : null;
  };

  function clientInterface(device) {
    const hit = Object.entries(devices[device].interfaces).find(([, port]) => port.dhcp);
    return hit ? hit[0] : null;
  }

  function addresses(device) {
    return Object.keys(devices[device].interfaces).map((iface) => {
      if (!devices[device].interfaces[iface].dhcp) return staticAddress(device, iface);
      const lease = dhcp(device);
      return lease.ok ? { iface, ip: lease.ip, bits: bitsOf(lease.mask), gateway: lease.gateway } : null;
    }).filter(Boolean);
  }

  const owns = (device, ip) => addresses(device).some((a) => a.ip === ip);
  const ownerOf = (ip) => Object.keys(devices).find((name) => owns(name, ip));

  // Whether a packet from this device arrives at the address.
  function delivers(device, ip, hops = 0) {
    if (hops > MAX_HOPS) return false;
    const local = addresses(device);
    if (local.some((a) => a.ip === ip)) return true;
    const connected = local.find((a) => sameSubnet(a.ip, ip, a.bits));
    if (connected) return domain(device, connected.iface).some((m) => owns(m.device, ip));
    const out = local.find((a) => a.gateway);
    if (!out) return false;
    const next = domain(device, out.iface).find((m) => owns(m.device, out.gateway));
    return Boolean(next) && delivers(next.device, ip, hops + 1);
  }

  function ping(device, ip) {
    const target = ownerOf(ip);
    if (!target || !delivers(device, ip)) return { ok: false };
    if (target === device) return { ok: true };
    return { ok: addresses(device).some((a) => delivers(target, a.ip)) };
  }

  // The scope a server device offers for the subnet of the given address.
  function scopeFor(device, ip) {
    return (devices[device].dhcpScopes || []).find((scope) => {
      const { ip: network, bits } = cidr(scope.subnet);
      return sameSubnet(network, ip, bits);
    });
  }

  // A server on the segment, or one reached through a relay on the segment.
  function findScope(device, iface) {
    for (const member of domain(device, iface)) {
      const address = staticAddress(member.device, member.iface);
      if (!address) continue;
      const direct = scopeFor(member.device, address.ip);
      if (direct) return direct;
      for (const helper of devices[member.device].interfaces[member.iface].helpers || []) {
        const server = ownerOfStatic(helper);
        const scope = server && scopeFor(server, address.ip);
        if (scope && delivers(member.device, helper) && delivers(server, address.ip)) return scope;
      }
    }
    return null;
  }

  // Servers have fixed addresses; looking them up this way never re-enters dhcp().
  const ownerOfStatic = (ip) => Object.keys(devices).find((name) => Object.keys(devices[name].interfaces)
    .some((iface) => (staticAddress(name, iface) || {}).ip === ip));

  // A link-local address that stays the same for one device.
  function linkLocal(device) {
    const sum = [...device].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 64516, 7);
    return `169.254.${Math.floor(sum / 254) + 1}.${(sum % 254) + 1}`;
  }

  function dhcp(device) {
    const iface = clientInterface(device);
    const scope = iface && !devices[device].interfaces[iface].released && findScope(device, iface);
    if (!scope) return { ok: false, ip: linkLocal(device) };
    const { bits } = cidr(scope.subnet);
    // shortcut: every client of a scope gets its first address, add offsets when a topology has two PCs in one VLAN.
    return { ok: true, ip: scope.start, mask: toDotted(maskInt(bits)), gateway: scope.gateway };
  }

  function check({ type, device, to, expect }) {
    const result = type === 'dhcp' ? dhcp(device) : ping(device, to);
    return result.ok === expect;
  }

  const linked = (device, iface) => peers.has(`${device}:${iface}`);

  return { config, set, dhcp, ping, check, linked };
}

module.exports = { createNetwork };
