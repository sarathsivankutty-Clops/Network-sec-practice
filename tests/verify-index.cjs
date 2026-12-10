'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { test, done } = require('./harness.cjs');

const ROOT = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const tags = [...read('index.html').matchAll(/<script\s+src="([^"]+)"/g)].map((m) => m[1]);
const idx = (src) => tags.indexOf(src);
const jsIn = (dir) => fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.js')).map((f) => `${dir}/${f}`);

test('every script tag points to an existing file, once', () => {
  tags.forEach((t) => assert(fs.existsSync(path.join(ROOT, t)), `missing file ${t}`));
  assert.strictEqual(new Set(tags).size, tags.length, 'duplicate script tag');
});

test('every js file in js/, data/, scenarios/, labs/ and exam/ has a script tag', () => {
  ['js', 'data', 'scenarios', 'labs', 'exam'].flatMap(jsIn).forEach((f) => assert(idx(f) >= 0, `no <script> for ${f}`));
});

test('script order: data, scenarios, engines, labs, exam, then app', () => {
  const before = (a, b) => assert(idx(a) >= 0 && idx(a) < idx(b), `${a} must load before ${b}`);
  jsIn('scenarios').filter((f) => !f.endsWith('helpers.js') && read(f).includes('FGT_TICKETS')).forEach((f) => before('scenarios/helpers.js', f));
  before('data/fortios-tree.js', 'js/cli-tree.js');
  before('js/cli-tree.js', 'js/cli-engine.js');
  before('js/cli-tree.js', 'js/device-render.js');
  // device-render.js and any renderer files (js/device-render-*.js, js/renderers/*) must load before the engine.
  tags.filter((t) => /^js\/(device-render|renderers\/)/.test(t)).forEach((f) => before(f, 'js/cli-engine.js'));
  before('data/config-schema.js', 'js/config-engine.js');
  before('js/config-engine.js', 'js/lab-sim.js');
  before('js/lab-sim.js', 'js/lab-engine.js');
  jsIn('labs').forEach((f) => before('js/lab-engine.js', f));
  before('data/lab-diagrams.js', 'js/app-labs.js');
  before('exam/helpers.js', 'exam/deployment.js');
  jsIn('exam').forEach((f) => before('js/exam-engine.js', f));
  before('js/app-exam.js', 'js/app.js');
  assert.strictEqual(tags[tags.length - 1], 'js/app.js', 'app.js must be last');
});

test('QUIZ_FOR_SCENARIO covers every scenario ticket', () => {
  const m = read('js/app.js').match(/const QUIZ_FOR_SCENARIO = \{([^}]*)\}/);
  assert(m, 'QUIZ_FOR_SCENARIO not found in js/app.js');
  const keys = [...m[1].matchAll(/'?([\w-]+)'?\s*:/g)].map((x) => x[1]).sort();
  const ids = jsIn('scenarios').filter((f) => !f.endsWith('helpers.js')).map((f) => require(path.join(ROOT, f)).id).sort();
  assert.deepStrictEqual(keys, ids);
});

test('the LABS list in verify-labs.cjs covers every labs/ file', () => {
  const m = read('tests/verify-labs.cjs').match(/const LABS = \[([\s\S]*?)\]\.map/);
  assert(m, 'LABS list not found');
  const listed = [...m[1].matchAll(/'([\w-]+)'/g)].map((x) => x[1]).sort();
  const files = jsIn('labs').map((f) => path.basename(f, '.js')).sort();
  assert.deepStrictEqual(listed, files);
});

done();
