'use strict';

const { applyPipe, splitPipes } = require('../pipe.js');

const personas = {
  ios: require('./ios.js'),
  windows: require('./windows.js'),
  linux: require('./linux.js'),
  fortios: require('./fortios.js'),
};

const BAD_FILTER = {
  ios: ["% Invalid input detected at '^' marker."],
  windows: ['The syntax of the command is incorrect.'],
  linux: ['bash: command not found'],
  fortios: ['Command fail. Return code -61'],
};

const NOT_SIMULATED = '(output not simulated)';

function createPersona(network, device) {
  const { os } = network.config(device);
  if (!personas[os]) throw new Error(`no persona for os "${os}"`);
  const persona = personas[os](network, device);

  // Filters are applied here, so no platform handles them command by command.
  function run(line) {
    const [command, ...filters] = splitPipes(os, line);
    if (!filters.length) return persona.run(line);
    // A bad filter is rejected before the command can change anything.
    if (filters.some((f) => !applyPipe(os, [], f))) return { lines: BAD_FILTER[os], approximate: false };
    const result = persona.run(command);
    if (result.lines[0] === NOT_SIMULATED) return result;
    return { ...result, lines: filters.reduce((lines, f) => applyPipe(os, lines, f), result.lines) };
  }

  return { ...persona, run };
}

module.exports = { createPersona };
