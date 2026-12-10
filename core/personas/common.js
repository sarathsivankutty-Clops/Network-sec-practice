'use strict';

const real = (lines = []) => ({ lines, approximate: false });
const approximate = (lines = []) => ({ lines, approximate: true });
const notSimulated = () => approximate(['(output not simulated)']);

const isAddress = (text) => /^(\d{1,3}\.){3}\d{1,3}$/.test(text || '') && text.split('.').every((n) => Number(n) <= 255);

const toInt = (ip) => ip.split('.').reduce((n, part) => n * 256 + Number(part), 0);
const toDotted = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const maskOf = (bits) => toDotted(bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0);
const bitsOf = (mask) => toInt(mask).toString(2).split('1').length - 1;
const networkOf = (ip, bits) => toDotted((toInt(ip) & toInt(maskOf(bits))) >>> 0);

// A stable made-up address per device (VMware prefix).
const macOf = (name) => {
  let seed = [...name].reduce((n, c) => (n * 33 + c.charCodeAt(0)) >>> 0, 5381);
  const parts = ['00', '0c', '29'];
  for (let i = 0; i < 3; i += 1) {
    parts.push((seed & 255).toString(16).padStart(2, '0'));
    seed >>>= 8;
  }
  return parts.join(':');
};

// Asks a DNS server of the device for a name or lists why it could not.
function lookup(network, device, name, server) {
  const config = network.config(device);
  const lease = Object.values(config.interfaces).some((i) => i.dhcp) ? network.dhcp(device) : {};
  const address = server || (config.dns || [])[0] || lease.dns;
  if (!address) return { server: null, answered: false, ip: null };
  const owner = network.deviceNames().find((n) => network.addresses(n).some((a) => a.ip === address));
  const target = owner && network.config(owner);
  const answered = Boolean(target && target.records && target.services.dns.running && network.ping(device, address).ok);
  const key = name.toLowerCase().replace(/\.$/, '');
  return { server: address, answered, ip: answered && Object.hasOwn(target.records, key) ? target.records[key] : null };
}

module.exports = { real, approximate, notSimulated, isAddress, maskOf, bitsOf, networkOf, macOf, lookup };
