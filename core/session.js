'use strict';

// One run of a scenario. Answers, faults and the solution stay in here until the
// diagnosis is confirmed or given up.

const { CATEGORIES, loadScenario, loadTopology } = require('./content.js');
const { createNetwork } = require('./net-sim.js');
const { createPersona } = require('./personas/index.js');

const MODES = ['guided', 'solo', 'exam'];
const MAX_WRONG = 3;

class SessionError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const normal = (value) => String(value ?? '').trim().toLowerCase();

// The expected subnet stays out of the text: it would answer questions about the VLAN.
const label = ({ type, device, to, name, subnet, expect }) => ({
  dhcp: `${device} ${expect ? 'gets' : 'does not get'} an address from DHCP${subnet ? ' on its own network' : ''}`,
  ping: `${device} ${expect ? 'can' : 'cannot'} reach ${to}`,
  dns: `${device} ${expect ? 'can' : 'cannot'} resolve ${name}`,
  service: `${name} ${expect ? 'is' : 'is not'} running on ${device}`,
}[type]);

function createSession(scenarioId, mode = 'guided') {
  if (!MODES.includes(mode)) throw new SessionError(`unknown mode "${mode}"`, 400);
  const scenario = loadScenario(scenarioId);
  const topology = loadTopology(scenario.topology);
  let network;
  let personas;
  let wrong = 0;
  let finished = null; // set by the first debrief; later answers do not change it

  function reset() {
    network = createNetwork(topology, scenario.faults);
    personas = new Map();
  }
  reset();

  function persona(device) {
    if (!Object.hasOwn(topology.devices, device)) throw new SessionError(`unknown device "${device}"`, 404);
    if (topology.devices[device].os === 'none') throw new SessionError(`"${device}" has no CLI`, 404);
    if (!personas.has(device)) personas.set(device, createPersona(network, device));
    return personas.get(device);
  }

  // Taken from the healthy topology, so a fault never shows on the map.
  function view() {
    const devices = Object.entries(topology.devices).map(([name, d]) => ({
      name,
      os: d.os,
      kind: d.kind,
      x: d.x,
      y: d.y,
      addresses: Object.entries(d.interfaces)
        .filter(([, i]) => i.ip || i.dhcp)
        .map(([iface, i]) => ({ iface, ip: i.dhcp ? 'DHCP' : i.ip })),
      prompt: d.os === 'none' ? null : persona(name).prompt(),
    }));
    const { id, title, symptom, level } = scenario;
    const questions = scenario.questions.map(({ id: qid, type, text }) => ({ id: qid, type, text }));
    const categories = Object.entries(CATEGORIES).map(([cid, name]) => ({ id: cid, label: name }));
    return { id, title, symptom, level, devices, links: topology.links, questions, categories };
  }

  function run(device, line) {
    const target = persona(device);
    return { ...target.run(line), prompt: target.prompt() };
  }

  function answer(questionId, value) {
    const question = scenario.questions.find((q) => q.id === questionId);
    if (!question) throw new SessionError(`unknown question "${questionId}"`, 404);
    return { correct: mode === 'guided' ? normal(value) === normal(question.answer) : null };
  }

  function check() {
    const results = scenario.checks.map((c) => ({ label: label(c), passed: network.check(c) }));
    return { results, passed: results.every((r) => r.passed) };
  }

  function diagnose({ device, category } = {}) {
    if (finished) return structuredClone(finished);
    const correct = device === scenario.diagnosis.device && category === scenario.diagnosis.category;
    if (!correct) wrong += 1;
    const attemptsLeft = Math.max(0, MAX_WRONG - wrong);
    const debrief = correct || !attemptsLeft
      ? { ...scenario.diagnosis, solution: scenario.solution, answers: scenario.questions.map((q) => ({ id: q.id, answer: q.answer })) }
      : null;
    const result = { correct, attemptsLeft, debrief };
    if (debrief) finished = result;
    return structuredClone(result);
  }

  return {
    view,
    run,
    help: (device, line) => persona(device).help(line),
    complete: (device, line) => persona(device).complete(line),
    answer,
    check,
    diagnose,
    reset,
  };
}

module.exports = { createSession };
