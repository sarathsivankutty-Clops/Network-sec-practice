const { defineConfig } = require('@playwright/test');

// The app is plain files opened from file://, so there is no web server to start.
module.exports = defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.cjs',
  fullyParallel: true,
  reporter: 'list',
  use: { viewport: { width: 1280, height: 800 } }
});
