'use strict';

// Loads topologies and scenarios from content/ and rejects anything the
// simulator would silently ignore.

const fs = require('fs');
const path = require('path');

const CONTENT = path.join(__dirname, '..', 'content');
const OSES = ['windows', 'ios', 'linux', 'fortios', 'none']; // none: no CLI, such as a provider cloud
const KINDS = ['pc', 'server', 'switch', 'router', 'firewall', 'cloud'];
const CHECK_TYPES = ['dhcp', 'ping', 'dns', 'service'];
const QUESTION_TYPES = ['device', 'text'];
const CATEGORIES = {
  vlan: 'VLAN / trunk', dhcp: 'DHCP', dns: 'DNS', routing: 'Routing', policy: 'Firewall policy', interface: 'Interface / cabling',
};
const INTERFACE_KEYS = ['dhcp', 'ip', 'gateway', 'mode', 'vlan', 'allowed', 'helpers', 'shutdown', 'nat', 'aclIn', 'aclOut'];
const DEVICE_KEYS = ['dhcpScopes', 'routes', 'policies', 'acls', 'natOverload', 'dns', 'records', 'services'];

function fail(file, at, problem) {
  throw new Error(`${file}: ${at}: ${problem}`);
}

function keys(file, at, object, required, optional = []) {
  const prefix = at ? `${at}.` : '';
  if (!object || typeof object !== 'object' || Array.isArray(object)) fail(file, at, 'not an object');
  Object.keys(object).forEach((k) => {
    if (!required.includes(k) && !optional.includes(k)) fail(file, prefix + k, 'unknown key');
  });
  required.forEach((k) => { if (object[k] === undefined) fail(file, prefix + k, 'missing'); });
}

function list(file, at, value) {
  if (!Array.isArray(value) || !value.length) fail(file, at, 'not a non-empty list');
  return value;
}

function oneOf(file, at, value, allowed, what = 'value') {
  if (!allowed.includes(value)) fail(file, at, `unknown ${what} "${value}"`);
}

function validateDevice(file, at, device) {
  keys(file, at, device, ['os', 'kind', 'x', 'y', 'interfaces'], DEVICE_KEYS);
  (device.routes || []).forEach((r, i) => keys(file, `${at}.routes[${i}]`, r, ['dst', 'via']));
  (device.policies || []).forEach((p, i) => keys(file, `${at}.policies[${i}]`, p, ['id', 'srcintf', 'dstintf', 'action'], ['name', 'nat', 'srcaddr', 'dstaddr']));
  Object.entries(device.services || {}).forEach(([name, svc]) => keys(file, `${at}.services.${name}`, svc, ['proto', 'port', 'running']));
  oneOf(file, `${at}.os`, device.os, OSES);
  oneOf(file, `${at}.kind`, device.kind, KINDS);
  [['x', 900], ['y', 270]].forEach(([k, max]) => {
    if (!(device[k] >= 0 && device[k] <= max)) fail(file, `${at}.${k}`, `not between 0 and ${max}`);
  });
  Object.entries(device.interfaces).forEach(([name, iface]) => keys(file, `${at}.interfaces.${name}`, iface, [], INTERFACE_KEYS));
  (device.dhcpScopes || []).forEach((scope, i) => keys(file, `${at}.dhcpScopes[${i}]`, scope, ['subnet', 'start', 'gateway'], ['dns']));
}

function validateTopology(topology) {
  const file = topology.id || 'topology';
  keys(file, '', topology, ['id', 'devices', 'links']);
  Object.entries(topology.devices).forEach(([name, device]) => validateDevice(file, `devices.${name}`, device));
  list(file, 'links', topology.links).forEach((link, i) => {
    if (!Array.isArray(link) || link.length !== 2) fail(file, `links[${i}]`, 'not a pair of ports');
    link.forEach((port, side) => {
      const [device, iface] = String(port).split(':');
      if (!topology.devices[device] || !topology.devices[device].interfaces[iface]) {
        fail(file, `links[${i}][${side}]`, `unknown port "${port}"`);
      }
    });
  });
  return topology;
}

function validateScenario(scenario, topology) {
  const file = scenario.id || 'scenario';
  keys(file, '', scenario, ['id', 'topology', 'level', 'title', 'symptom', 'faults', 'questions', 'diagnosis', 'solution', 'checks']);
  const devices = Object.keys(topology.devices);
  const device = (at, name) => oneOf(file, at, name, devices, 'device');

  list(file, 'faults', scenario.faults).forEach((fault, i) => {
    const at = `faults[${i}]`;
    keys(file, at, fault, ['device', 'key', 'value'], ['interface']);
    device(`${at}.device`, fault.device);
    const target = topology.devices[fault.device];
    if (fault.interface) {
      oneOf(file, `${at}.interface`, fault.interface, Object.keys(target.interfaces), 'interface');
      oneOf(file, `${at}.key`, fault.key, INTERFACE_KEYS, 'key');
    } else {
      oneOf(file, `${at}.key`, fault.key, DEVICE_KEYS, 'key');
      validateDevice(file, at, { ...target, [fault.key]: fault.value });
    }
  });
  list(file, 'questions', scenario.questions).forEach((question, i) => {
    const at = `questions[${i}]`;
    keys(file, at, question, ['id', 'type', 'text', 'answer']);
    oneOf(file, `${at}.type`, question.type, QUESTION_TYPES);
    if (question.type === 'device') device(`${at}.answer`, question.answer);
  });
  keys(file, 'diagnosis', scenario.diagnosis, ['device', 'category']);
  device('diagnosis.device', scenario.diagnosis.device);
  oneOf(file, 'diagnosis.category', scenario.diagnosis.category, Object.keys(CATEGORIES));
  list(file, 'solution', scenario.solution).forEach((step, i) => {
    keys(file, `solution[${i}]`, step, ['device', 'commands']);
    device(`solution[${i}].device`, step.device);
    list(file, `solution[${i}].commands`, step.commands);
  });
  list(file, 'checks', scenario.checks).forEach((check, i) => {
    const at = `checks[${i}]`;
    keys(file, at, check, ['type', 'device', 'expect'], ['to', 'name', 'subnet']);
    oneOf(file, `${at}.type`, check.type, CHECK_TYPES);
    device(`${at}.device`, check.device);
    if (check.type === 'ping' && !check.to) fail(file, `${at}.to`, 'missing');
    if (['dns', 'service'].includes(check.type) && !check.name) fail(file, `${at}.name`, 'missing');
  });
  return scenario;
}

function read(folder, id) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`bad id "${id}"`);
  const file = path.join(CONTENT, folder, `${id}.json`);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (data.id !== id) fail(id, 'id', `does not match the file name (${data.id})`);
  return data;
}

const loadTopology = (id) => validateTopology(read('topologies', id));

function loadScenario(id) {
  const scenario = read('scenarios', id);
  return validateScenario(scenario, loadTopology(scenario.topology));
}

const listScenarios = () => fs.readdirSync(path.join(CONTENT, 'scenarios'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.slice(0, -5))
  .sort();

module.exports = { CATEGORIES, loadTopology, loadScenario, listScenarios, validateTopology, validateScenario };
