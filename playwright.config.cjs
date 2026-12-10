const { defineConfig } = require('@playwright/test');

// Most specs open index.html from file://. The Network Lab needs the server,
// started here on its own port so a lab already running is left alone.
module.exports = defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.cjs',
  fullyParallel: true,
  reporter: 'list',
  use: { viewport: { width: 1280, height: 800 } },
  webServer: {
    command: 'node server/server.js',
    env: { PORT: '4183', FGT_DB: ':memory:' },
    url: 'http://127.0.0.1:4183/',
    reuseExistingServer: false
  }
});
