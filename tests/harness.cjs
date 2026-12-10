'use strict';

// ONLY=<substring> runs just the tests whose name contains it.
const only = process.env.ONLY;
let passed = 0;
let ran = 0;

function test(name, fn) {
  if (only && !name.includes(only)) return;
  ran += 1;
  try {
    fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}\n        ${(err && err.stack) || err}`);
    process.exitCode = 1;
  }
}

function done() {
  if (only && ran === 0) {
    console.error(`No test matched ONLY=${only}`);
    process.exitCode = 1;
  }
  console.log(`\nCompleted: ${passed} tests passed${ran > passed ? `, ${ran - passed} failed` : ''}.`);
}

module.exports = { test, done };
