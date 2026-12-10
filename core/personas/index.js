'use strict';

const personas = { ios: require('./ios.js'), windows: require('./windows.js') };

function createPersona(network, device) {
  const { os } = network.config(device);
  if (!personas[os]) throw new Error(`no persona for os "${os}"`);
  return personas[os](network, device);
}

module.exports = { createPersona };
