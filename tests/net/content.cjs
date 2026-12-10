'use strict';

const assert = require('assert');
const { test, done } = require('../harness.cjs');
const content = require('../../core/content.js');

const { loadScenario, loadTopology, listScenarios, validateScenario, validateTopology } = content;

function broken(change) {
  const scenario = loadScenario('e04');
  change(scenario);
  return () => validateScenario(scenario, loadTopology(scenario.topology));
}

test('e04 loads and every listed scenario is valid', () => {
  assert.strictEqual(loadScenario('e04').topology, 't1');
  assert(listScenarios().includes('e04'));
  listScenarios().forEach((id) => loadTopology(loadScenario(id).topology));
});

test('a typo names the file, field and value', () => {
  assert.throws(broken((s) => { s.faults[0].device = 'CORE-SW9'; }), /e04: faults\[0\]\.device: unknown device "CORE-SW9"/);
  assert.throws(broken((s) => { s.faults[0].interface = 'Vlan99'; }), /faults\[0\]\.interface: unknown interface "Vlan99"/);
  assert.throws(broken((s) => { s.faults[0].key = 'helper'; }), /faults\[0\]\.key: unknown key "helper"/);
  assert.throws(broken((s) => { s.symptoms = 'x'; }), /e04: symptoms: unknown key/);
  assert.throws(broken((s) => { delete s.checks; }), /e04: checks: missing/);
  assert.throws(broken((s) => { s.checks[0].type = 'arp'; }), /checks\[0\]\.type: unknown value "arp"/);
  assert.throws(broken((s) => { s.diagnosis.category = 'dchp'; }), /diagnosis\.category: unknown value "dchp"/);
  assert.throws(broken((s) => { s.solution[0].device = 'R9'; }), /solution\[0\]\.device: unknown device "R9"/);
});

test('a link to a missing port is rejected', () => {
  const topology = loadTopology('t1');
  topology.links.push(['PC-HR:eth0', 'ACC-SW2:Gi0/99']);
  assert.throws(() => validateTopology(topology), /t1: links\[8\]\[1\]: unknown port "ACC-SW2:Gi0\/99"/);
});

test('a device needs a kind and a map position', () => {
  const topology = loadTopology('t1');
  delete topology.devices['PC-HR'].x;
  assert.throws(() => validateTopology(topology), /t1: devices\.PC-HR\.x: missing/);
});

test('an id cannot leave the content folder', () => {
  assert.throws(() => loadScenario('../../package'), /bad id/);
});

done();
