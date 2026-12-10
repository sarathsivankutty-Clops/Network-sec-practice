'use strict';

// One network model shared by every persona. State is configuration only;
// leases and reachability are derived each time they are asked for.

const MAX_HOPS = 8;
const ROUTERS = ['ios', 'fortios'];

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
  const update = (device, key, value) => { devices[device][key] = structuredClone(value); };
  const natLog = new Map(); // device -> translations seen
  const listeners = new Set();

  function set(device, iface, key, value) {
    const interfaces = devices[device].interfaces;
    interfaces[iface] = interfaces[iface] || {};
    interfaces[iface][key] = structuredClone(value);
  }

  // A fault changes one interface setting, or one device setting when it names no interface.
  faults.forEach((f) => (f.interface ? set(f.device, f.interface, f.key, f.value) : update(f.device, f.key, f.value)));

  // Floods one broadcast from the given frames and returns the layer 3 endpoints reached.
  // "first" is the port of the starting switch that leads to each one.
  function flood(start) {
    const members = [];
    const seen = new Set();
    const queue = [];

    function arrive(port, tag, first) {
      const [name, portName] = port.split(':');
      const target = devices[name].interfaces[portName];
      if (target.shutdown) return;
      if (!target.mode) {
        if (tag === null) members.push({ device: name, iface: portName, first });
      } else if (target.mode === 'access') {
        if (tag === null) queue.push([name, target.vlan, first]);
      } else if (tag !== null && target.allowed.includes(tag)) {
        queue.push([name, tag, first]);
      }
    }

    // The frame is tagged with the VLAN only when it leaves on a trunk.
    function leave(name, portName, vlan, first) {
      const peer = peers.get(`${name}:${portName}`);
      const port = devices[name].interfaces[portName];
      if (peer && !port.shutdown) arrive(peer, port.mode === 'trunk' ? vlan : null, first);
    }

    start(queue, leave);
    while (queue.length) {
      const [name, vlan, first] = queue.shift();
      if (seen.has(`${name}/${vlan}`)) continue;
      seen.add(`${name}/${vlan}`);
      Object.entries(devices[name].interfaces).forEach(([portName, port]) => {
        const out = first || portName;
        if (vlanOf(portName) === vlan) {
          if (!port.shutdown) members.push({ device: name, iface: portName, first: first || null });
        } else if (port.mode && carries(port, vlan)) {
          leave(name, portName, vlan, out);
        }
      });
    }
    return members;
  }

  // Every layer 3 endpoint that hears a broadcast sent from this interface.
  function domain(device, iface) {
    if (devices[device].interfaces[iface].shutdown) return [];
    const vlan = vlanOf(iface);
    const members = flood((queue, leave) => {
      if (vlan !== null) queue.push([device, vlan, null]);
      else leave(device, iface, null, null);
    });
    return members.filter((m) => m.device !== device || m.iface !== iface);
  }

  // What a switch has learned: one entry per endpoint and VLAN behind its own ports.
  function macTable(device) {
    const ports = Object.values(devices[device].interfaces).filter((p) => p.mode);
    const vlans = new Set(ports.flatMap((p) => (p.mode === 'access' ? [p.vlan] : p.allowed)));
    return [...vlans].sort((a, b) => a - b).flatMap((vlan) => flood((queue) => queue.push([device, vlan, null]))
      .filter((m) => m.first && m.device !== device)
      .map((m) => ({ vlan, device: m.device, port: m.first })));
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

  const inside = (prefix, ip) => {
    if (!prefix || prefix === 'any') return true;
    const { ip: network, bits } = cidr(prefix.includes('/') ? prefix : `${prefix}/32`);
    return sameSubnet(network, ip, bits);
  };

  // Connected networks first, then the longest matching static route or default gateway.
  function route(device, ip) {
    const local = addresses(device);
    const connected = local.find((a) => sameSubnet(a.ip, ip, a.bits));
    if (connected) return { iface: connected.iface, next: ip };
    const statics = [...(devices[device].routes || []), ...local.filter((a) => a.gateway).map((a) => ({ dst: '0.0.0.0/0', via: a.gateway }))]
      .filter((r) => inside(r.dst, ip))
      .sort((a, b) => cidr(b.dst).bits - cidr(a.dst).bits);
    for (const found of statics) {
      const out = local.find((a) => sameSubnet(a.ip, found.via, a.bits));
      if (out) return { iface: out.iface, next: found.via };
    }
    return null;
  }

  // Returns the name of the access list that drops the packet, or null.
  function blockedBy(device, iface, key, packet) {
    const name = devices[device].interfaces[iface][key];
    const acls = devices[device].acls || {};
    const rules = name && Object.hasOwn(acls, name) && acls[name];
    if (!rules) return null;
    const hit = rules.find((rule) => inside(rule.src, packet.src) && inside(rule.dst, packet.dst));
    return hit && hit.action === 'permit' ? null : name;
  }

  const policyFor = (device, inIface, outIface, packet) => (devices[device].policies || []).find((p) => p.status !== 'disable'
    && (p.srcintf.includes(inIface) || p.srcintf.includes('any'))
    && (p.dstintf.includes(outIface) || p.dstintf.includes('any'))
    && (p.srcaddr || ['any']).some((a) => inside(a, packet.src))
    && (p.dstaddr || ['any']).some((a) => inside(a, packet.dst)));

  function translate(device, packet, outIface, session) {
    const outside = addresses(device).find((a) => a.iface === outIface).ip;
    session.nat.push({ device, outside, inside: packet.src });
    const log = natLog.get(device) || [];
    if (!log.some((e) => e.inside === packet.src && e.to === packet.dst)) log.push({ inside: packet.src, outside, to: packet.dst });
    natLog.set(device, log);
    return { ...packet, src: outside };
  }

  /* Walks one packet hop by hop. session remembers the firewalls that accepted the
     request and the translations made, so the reply passes and is untranslated. */
  function walk(from, sent, session) {
    const hops = [];
    let packet = sent;
    let device = from;
    let inIface = null;
    const drop = (reason, extra) => ({ ok: false, hops, packet, drop: { device, reason, ...extra } });
    let arrived = sent;
    // src/dst as the packet arrived; egress as it leaves, after any translation.
    const see = (event) => listeners.forEach((fn) => fn({ device, inIface, reply: Boolean(session.reply), ...arrived, egress: packet, ...event }));

    for (let hop = 0; hop <= MAX_HOPS; hop += 1) {
      arrived = packet;
      if (inIface !== null) {
        const acl = devices[device].os === 'ios' && blockedBy(device, inIface, 'aclIn', packet);
        if (acl) return drop('acl', { acl });
        const back = session.nat.find((n) => n.device === device && n.outside === packet.dst);
        if (back) packet = { ...packet, dst: back.inside };
      }
      if (owns(device, packet.dst)) {
        see({ outIface: null, verdict: 'local' });
        return { ok: true, hops, packet, device };
      }
      const forwarding = inIface !== null;
      if (forwarding && !ROUTERS.includes(devices[device].os)) return drop('not a router');
      const found = route(device, packet.dst);
      if (!found) { if (forwarding) see({ outIface: null, verdict: 'no route' }); return drop('no route'); }
      if (forwarding && devices[device].os === 'fortios' && !session.firewalls.has(device)) {
        const policy = policyFor(device, inIface, found.iface, packet);
        if (!policy || policy.action !== 'accept') {
          see({ outIface: found.iface, next: found.next, verdict: 'deny', policy: policy ? policy.id : 0 });
          return drop('policy', { policy: policy ? policy.id : 0 });
        }
        session.firewalls.add(device);
        if (policy.nat) packet = translate(device, packet, found.iface, session);
        see({ outIface: found.iface, next: found.next, verdict: 'accept', policy: policy.id });
      } else if (forwarding) {
        see({ outIface: found.iface, next: found.next, verdict: 'forward' });
      }
      if (forwarding && devices[device].os === 'ios') {
        // IOS translates inside-to-outside traffic before it checks the outbound list.
        const interfaces = devices[device].interfaces;
        if (devices[device].natOverload && interfaces[inIface].nat === 'inside' && interfaces[found.iface].nat === 'outside') {
          packet = translate(device, packet, found.iface, session);
        }
        const acl = blockedBy(device, found.iface, 'aclOut', packet);
        if (acl) return drop('acl', { acl });
      }
      const next = domain(device, found.iface).find((m) => owns(m.device, found.next));
      if (!next) return drop('no answer from next hop');
      hops.push({ device: next.device, ip: found.next });
      device = next.device;
      inIface = next.iface;
    }
    return drop('too many hops');
  }

  const session = () => ({ firewalls: new Set(), nat: [] });
  const sourceFor = (device, ip) => {
    const found = route(device, ip);
    return found && addresses(device).find((a) => a.iface === found.iface).ip;
  };

  function ping(device, ip) {
    if (owns(device, ip)) return { ok: true, hops: [] };
    const src = sourceFor(device, ip);
    if (!ownerOf(ip) || !src) return { ok: false, hops: [], drop: { device, reason: src ? 'no answer' : 'no route' } };
    const flow = session();
    const request = walk(device, { src, dst: ip }, flow);
    const shown = request.hops.length && request.hops[request.hops.length - 1];
    if (shown && request.ok) shown.ip = ip;
    if (!request.ok) return { ok: false, hops: request.hops, drop: request.drop };
    flow.reply = true;
    const reply = walk(request.device, { src: ip, dst: request.packet.src }, flow);
    return reply.ok && reply.device === device ? { ok: true, hops: request.hops } : { ok: false, hops: request.hops, drop: reply.drop };
  }

  const delivers = (device, ip) => {
    const src = sourceFor(device, ip);
    return owns(device, ip) || Boolean(src && walk(device, { src, dst: ip }, session()).ok);
  };

  const translations = (device) => structuredClone(natLog.get(device) || []);
  const onPacket = (listener) => { listeners.add(listener); return () => listeners.delete(listener); };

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

  const offeredScope = (device) => {
    const iface = clientInterface(device);
    return iface && !devices[device].interfaces[iface].released ? findScope(device, iface) : null;
  };

  function dhcp(device) {
    const scope = offeredScope(device);
    if (!scope) return { ok: false, ip: linkLocal(device) };
    const { bits } = cidr(scope.subnet);
    // Clients of one scope take consecutive addresses in topology order.
    const before = Object.keys(devices).slice(0, Object.keys(devices).indexOf(device))
      .filter((other) => offeredScope(other) === scope).length;
    return { ok: true, ip: toDotted(toInt(scope.start) + before), mask: toDotted(maskInt(bits)), gateway: scope.gateway, ...(scope.dns ? { dns: scope.dns } : {}) };
  }

  // Asks a DNS server of the device for a name.
  function resolve(device, name, server) {
    const settings = devices[device];
    const lease = clientInterface(device) ? dhcp(device) : {};
    const address = server || (settings.dns || [])[0] || lease.dns;
    if (!address) return { server: null, answered: false, ip: null };
    const owner = devices[ownerOf(address)];
    const answered = Boolean(owner && owner.records && owner.services?.dns?.running && ping(device, address).ok);
    const key = name.toLowerCase().replace(/\.$/, '');
    return { server: address, answered, ip: answered && Object.hasOwn(owner.records, key) ? owner.records[key] : null };
  }

  function passes({ type, device, to, name, subnet }) {
    if (type === 'ping') return ping(device, to).ok;
    if (type === 'dns') return Boolean(resolve(device, name).ip);
    if (type === 'service') return Boolean(devices[device].services?.[name]?.running);
    const lease = dhcp(device);
    return lease.ok && (!subnet || inside(subnet, lease.ip));
  }

  const check = (wanted) => passes(wanted) === wanted.expect;

  const linked = (device, iface) => peers.has(`${device}:${iface}`);

  const peerOf = (device, iface) => peers.get(`${device}:${iface}`) || null;
  const deviceNames = () => Object.keys(devices);

  return { config, set, update, dhcp, ping, resolve, check, linked, peerOf, deviceNames, addresses, route, macTable, translations, onPacket };
}

module.exports = { createNetwork };
