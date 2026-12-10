'use strict';

const { spawnSync } = require('child_process');
const path = require('path');

const FILES = ['verify-engine', 'verify-labs', 'verify-exam', 'verify-index', 'verify-coverage', 'verify-renderers', 'verify-renderers-system', 'verify-renderers-routing', 'verify-renderers-l2', 'verify-devices', 'verify-fortios-tree', 'net/catalog', 'net/content', 'net/net-sim', 'net/personas', 'net/cli', 'net/coverage', 'net/scenarios', 'net/store', 'net/server', 'net/review'];
let failed = false;
FILES.forEach((f) => {
  console.log(`\n== ${f}`);
  const r = spawnSync(process.execPath, [path.join(__dirname, `${f}.cjs`)], { stdio: 'inherit' });
  if (r.status !== 0) { failed = true; console.log(`  FAIL  ${f} exited with status ${r.status}`); }
});
process.exitCode = failed ? 1 : 0;
