'use strict';

const { applyPipe } = require('../pipe.js');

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
    const at = line.indexOf('|');
    if (at < 0) return persona.run(line);
    const result = persona.run(line.slice(0, at).trimEnd());
    if (result.lines[0] === NOT_SIMULATED) return result;
    const lines = applyPipe(os, result.lines, line.slice(at + 1));
    return lines ? { ...result, lines } : { lines: BAD_FILTER[os], approximate: false };
  }

  return { ...persona, run };
}

module.exports = { createPersona };
