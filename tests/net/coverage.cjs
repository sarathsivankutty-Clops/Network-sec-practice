'use strict';

// Every curated troubleshooting command is either simulated or listed in
// known-gaps.json. "node tests/net/coverage.cjs" also prints the counts.

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { test, done } = require('../harness.cjs');
const { loadTopology } = require('../../core/content.js');
const { createNetwork } = require('../../core/net-sim.js');
const { createPersona } = require('../../core/personas/index.js');
const gaps = require('./known-gaps.json');

const ROOT = path.join(__dirname, '..', '..');
const PLATFORMS = [
  { os: 'ios', list: 'cisco-ios.md', device: 'CORE-SW1', golden: 'ios-' },
  { os: 'windows', list: 'windows.md', device: 'DC01', golden: 'win-' },
  { os: 'linux', list: 'linux.md', device: 'LOG01', golden: 'linux-' },
];

const curated = (file) => [...new Set([...fs.readFileSync(path.join(ROOT, 'docs', 'research', file), 'utf8')
  .matchAll(/^\| `([^`]+)`/gm)].map((m) => m[1]))];
const samples = fs.readdirSync(path.join(ROOT, 'tests', 'golden-net'));
const t1 = loadTopology('t1');

PLATFORMS.forEach(({ os, list, device, golden }) => {
  const commands = curated(list);
  const missing = commands.filter((command) => createPersona(createNetwork(t1, []), device).run(command).lines[0] === '(output not simulated)');
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'catalogs', `${os}.json`), 'utf8')).commands;
  console.log(`  ${os}: ${catalog.length} in catalog, ${commands.length - missing.length} of ${commands.length} curated simulated, ${samples.filter((f) => f.startsWith(golden)).length} golden samples`);

  test(`${os}: curated commands are simulated or listed as gaps`, () => {
    assert(commands.length > 20, 'the research list was not read');
    assert.deepStrictEqual(missing.filter((c) => !gaps[os].includes(c)), [], 'new gaps');
    assert.deepStrictEqual(gaps[os].filter((c) => !missing.includes(c)), [], 'listed as a gap but no longer one');
  });
});

done();
