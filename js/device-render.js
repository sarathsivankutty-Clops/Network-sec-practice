(function (root) {
  'use strict';

  const TIERS = ['docs', 'kb', 'adapted'];
  let entries = {};

  // Contract: render() must return null for any target (id, IP, host, interface) the device does not define,
  // never another target's data. Test-only escape hatch: opts.skipGoldenCheck lets a unit test register a fake renderer without a golden file.
  function register(actionId, entry, opts) {
    if (!actionId || typeof actionId !== 'string') throw new Error('DeviceRender.register: actionId required');
    if (!entry || !entry.sourceUrl) throw new Error(`DeviceRender.register(${actionId}): sourceUrl required`);
    if (!TIERS.includes(entry.tier)) throw new Error(`DeviceRender.register(${actionId}): tier must be one of ${TIERS.join('|')}`);
    if (typeof entry.render !== 'function') throw new Error(`DeviceRender.register(${actionId}): render() required`);
    if (entries[actionId]) throw new Error(`DeviceRender.register(${actionId}): duplicate actionId`);
    if (!(opts && opts.skipGoldenCheck) && typeof require === 'function') {
      const fs = require('fs');
      const golden = require('path').join(__dirname, '..', 'tests', 'golden', `${actionId}.txt`);
      if (!fs.existsSync(golden)) throw new Error(`DeviceRender.register(${actionId}): missing golden file tests/golden/${actionId}.txt`);
    }
    entries[actionId] = entry;
  }

  function render(actionId, device, args) {
    const e = entries[actionId];
    if (!e || !device) return null;
    let out;
    try { out = e.render(device, args || {}); } catch (err) { return null; } // a broken renderer must not break the terminal
    if (!Array.isArray(out)) return null;
    return {
      lines: out.map((text) => ({ text, semanticKey: null })),
      provenance: 'synthetic',
      sourceUrl: e.sourceUrl,
      note: `Generated from device state; output format follows ${e.tier} source${e.version ? ` (FortiOS ${e.version})` : ''}${e.note ? `. ${e.note}` : ''}`
    };
  }

  // Registered metadata (no render function), for tests and tooling.
  const meta = (actionId) => {
    const e = entries[actionId];
    return e ? { sourceUrl: e.sourceUrl, tier: e.tier, version: e.version, checked80: !!e.checked80, note: e.note || '' } : null;
  };
  const ids = () => Object.keys(entries);
  // Test-only: clears the registry.
  const reset = () => { entries = {}; };

  const DeviceRender = { register, render, meta, ids, reset };
  root.FGTLab = root.FGTLab || {};
  root.FGTLab.DeviceRender = DeviceRender;
  if (typeof module !== 'undefined' && module.exports) module.exports = DeviceRender;
})(typeof window !== 'undefined' ? window : globalThis);
