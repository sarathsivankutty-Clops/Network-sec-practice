const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('url');
const path = require('path');

const SERVER = 'http://127.0.0.1:4183/';
const FILE = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

test.beforeEach(async ({ page }) => {
  const problems = [];
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.problems = problems;
});

test.afterEach(async ({ page }) => {
  expect(page.problems, 'no console or page errors').toEqual([]);
});

const rail = (page, name) => page.locator('.rail-item', { hasText: name }).first();
const tab = (page, name) => page.getByRole('tab', { name });
const node = (page, name) => page.getByRole('button', { name: `Open CLI of ${name}` });
const output = (page) => page.locator('.nl-out');
const cli = (page) => page.getByLabel('CLI command');
const dialog = (page) => page.locator('#dlg');

async function start(page, mode = 'Guided') {
  await page.goto(SERVER);
  await rail(page, 'Network Lab').click();
  await page.getByRole('button', { name: mode, exact: true }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.locator('.nl-head h1')).toContainText('E04');
}

async function type(page, line) {
  await cli(page).fill(line);
  await cli(page).press('Enter');
}

test('over file:// the Network Lab asks for the server', async ({ page }) => {
  await page.goto(FILE);
  await rail(page, 'Network Lab').click();
  await expect(page.locator('#main')).toContainText('npm start');
});

test('the picker lists the scenario without its cause', async ({ page }) => {
  await page.goto(SERVER);
  await rail(page, 'Network Lab').click();
  await expect(page.locator('#main')).toContainText('E04');
  await expect(page.locator('#main')).toContainText('HR PCs get no address');
  await expect(page.locator('#main')).toContainText('Level 2');
  await expect(page.locator('#main')).not.toContainText('helper');
});

test('map and tabs open devices by mouse and keyboard', async ({ page }) => {
  await start(page);
  await expect(page.locator('.nl')).toContainText('Select a device');
  await node(page, 'PC-HR').click();
  await node(page, 'CORE-SW1').focus();
  await page.keyboard.press('Enter');
  await expect(tab(page, 'CORE-SW1')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.nl-tip')).toContainText('Vlan20 10.1.20.1/24');
  await page.keyboard.press('Alt+1');
  await expect(tab(page, 'PC-HR')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Alt+t');
  await expect(page.locator('.nl-topo')).toBeHidden();
});

test('at 1024px the map starts hidden', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await start(page);
  await expect(page.locator('.nl-topo')).toBeHidden();
  await page.keyboard.press('Alt+t');
  await expect(page.locator('.nl-topo')).toBeVisible();
  await node(page, 'CORE-SW1').click();
  await expect(page.locator('.nl-topo')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Show topology (Alt+T)' })).toBeInViewport();
});

test('the console behaves like each platform', async ({ page }) => {
  await start(page);
  await node(page, 'PC-HR').click();
  await expect(page.locator('.nl-console')).toHaveAttribute('data-os', 'windows');
  await type(page, 'ipconfig');
  await expect(output(page)).toContainText('169.254.');
  await expect(output(page)).toContainText('approximate');
  await cli(page).press('ArrowUp');
  await expect(cli(page)).toHaveValue('ipconfig');
  await type(page, 'cls');
  await expect(output(page)).not.toContainText('169.254.');

  await node(page, 'CORE-SW1').click();
  await expect(page.locator('.nl-console')).toHaveAttribute('data-os', 'ios');
  await type(page, 'sh ip int br');
  await expect(output(page)).toContainText('Vlan20');
  await cli(page).fill('show ip ');
  await cli(page).press('?');
  await expect(output(page)).toContainText('--More--');
  // IOS lists this help a screen at a time; Space shows the next one.
  while ((await output(page).textContent()).includes('--More--')) await cli(page).press('Space');
  await expect(output(page)).toContainText('route');
  await expect(cli(page)).toHaveValue('show ip ');
  await cli(page).fill('show ip interface br');
  await cli(page).press('Tab');
  await expect(cli(page)).toHaveValue('show ip interface brief ');
  await cli(page).press('Control+c');
  await expect(output(page)).toContainText('show ip interface brief ^C');
  await expect(cli(page)).toHaveValue('');
  await type(page, 'conf t');
  await expect(page.locator('.nl-ps')).toHaveText('CORE-SW1(config)#');
  await expect(tab(page, 'CORE-SW1')).toContainText('*');
});

test('typed ahead commands run in order and stay with their device', async ({ page }) => {
  await start(page);
  await node(page, 'CORE-SW1').click();
  await page.route('**/command', async (route) => { await new Promise((r) => setTimeout(r, 300)); await route.continue(); });
  await type(page, 'configure terminal');
  await type(page, 'interface vlan 20');
  await node(page, 'PC-HR').click();
  await expect(tab(page, 'CORE-SW1')).toContainText('•');
  await expect(output(page)).not.toContainText('configure terminal');
  await tab(page, 'CORE-SW1').click();
  await expect(page.locator('.nl-ps')).toHaveText('CORE-SW1(config-if)#');
  await expect(output(page)).toContainText('CORE-SW1(config)#interface vlan 20');
});

test('a full run: answer, keep evidence, diagnose, fix, check and reset', async ({ page }) => {
  await start(page);
  await page.getByRole('radio', { name: 'CORE-SW1' }).check();
  await expect(page.locator('.nl-q').first()).toContainText('Correct');
  const second = page.locator('.nl-q').nth(1);
  await second.getByRole('textbox').fill('10');
  await second.getByRole('button', { name: 'Answer' }).click();
  await expect(second).toContainText('Not correct');
  await expect(second).not.toContainText('20');

  await page.getByRole('button', { name: 'Confirm diagnosis' }).click();
  await expect(dialog(page)).toContainText('evidence');
  await dialog(page).getByRole('button', { name: 'OK' }).click();

  await node(page, 'PC-HR').click();
  await type(page, 'ipconfig');
  await output(page).getByText('169.254.').click();
  await expect(page.locator('.nl-evidence li')).toHaveCount(1);

  await page.getByLabel('Faulty device').selectOption('ACC-SW2');
  await page.getByLabel('Category').selectOption('vlan');
  await page.getByRole('button', { name: 'Confirm diagnosis' }).click();
  await expect(dialog(page)).toContainText('2 attempts left');
  await dialog(page).getByRole('button', { name: 'OK' }).click();
  await page.getByLabel('Faulty device').selectOption('CORE-SW1');
  await page.getByLabel('Category').selectOption('dhcp');
  await page.getByRole('button', { name: 'Confirm diagnosis' }).click();
  await expect(dialog(page)).toContainText('ip helper-address 10.1.50.10');
  await dialog(page).getByRole('button', { name: 'OK' }).click();

  await node(page, 'CORE-SW1').click();
  for (const line of ['configure terminal', 'interface vlan 20', 'ip helper-address 10.1.50.10', 'end']) await type(page, line);
  await expect(page.locator('.nl-ps')).toHaveText('CORE-SW1#');
  await page.getByRole('button', { name: 'Check fix' }).click();
  await expect(dialog(page).locator('.nl-bad')).toHaveCount(0);
  await expect(dialog(page).locator('.nl-ok')).toHaveCount(4);
  await dialog(page).getByRole('button', { name: 'OK' }).click();

  await page.getByRole('button', { name: 'Reset network' }).click();
  await dialog(page).getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(output(page)).toContainText('Network reset');
  await page.getByRole('button', { name: 'Check fix' }).click();
  await expect(dialog(page).locator('.nl-bad').first()).toBeVisible();
});

test('a solved run appears on the Progress page', async ({ page }) => {
  await start(page, 'Solo');
  await node(page, 'PC-HR').click();
  await type(page, 'ipconfig');
  await output(page).getByText('169.254.').click();
  await page.getByLabel('Faulty device').selectOption('CORE-SW1');
  await page.getByLabel('Category').selectOption('dhcp');
  await page.getByRole('button', { name: 'Confirm diagnosis' }).click();
  await dialog(page).getByRole('button', { name: 'OK' }).click();
  await rail(page, 'Progress').click();
  await expect(page.locator('.nl-runs')).toContainText('E04');
  await expect(page.locator('.nl-runs')).toContainText('Solved');
});

test('progress is mirrored to the server and an empty browser restores it', async ({ browser }) => {
  const first = await browser.newPage();
  await first.goto(SERVER);
  await first.evaluate(() => window.FGTLab.Storage.updateSettings({ examThreshold: 83 }));
  await expect.poll(async () => (await (await first.request.get(`${SERVER}api/backup`)).json()).data, { timeout: 10000 })
    .toContain('83');
  await first.close();
  const second = await browser.newPage();
  await second.goto(SERVER);
  await expect.poll(() => second.evaluate(() => window.FGTLab.Storage.getSettings().examThreshold)).toBe(83);
  await second.close();
});

test('leaving mid-run asks first', async ({ page }) => {
  await start(page);
  await rail(page, 'Home').click();
  await dialog(page).getByRole('button', { name: 'Stay' }).click();
  await expect(page.locator('.nl')).toBeVisible();
  await rail(page, 'Home').click();
  await dialog(page).getByRole('button', { name: 'Leave' }).click();
  await expect(page.locator('.nl')).toHaveCount(0);
});

test('a lost run offers to start again', async ({ page }) => {
  await start(page);
  await node(page, 'PC-HR').click();
  await page.route('**/command', (route) => route.fulfill({ status: 404, contentType: 'application/json', body: '{"error":"not found"}' }));
  await type(page, 'ipconfig');
  await expect(page.locator('.nl')).toContainText('no longer has this run');
  await page.unroute('**/command');
  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.nl')).toContainText('Select a device');
  page.problems.length = 0; // the browser logs the 404 itself
});

test('FortiGate pages long output and its sniffer ends with Ctrl+C', async ({ page }) => {
  await start(page);
  await node(page, 'FGT-HQ').click();
  await type(page, 'get system status');
  await expect(output(page)).toContainText('--More--');
  await expect(output(page)).not.toContainText('System time');
  await cli(page).press('Space');
  await expect(output(page)).toContainText('System time');
  await expect(output(page)).not.toContainText('--More--');
  await type(page, 'get system status');
  await expect(output(page)).toContainText('--More--');
  await cli(page).press('q');
  await expect(output(page)).not.toContainText('--More--');
  await expect(cli(page)).toHaveValue('');
  await type(page, "diagnose sniffer packet any 'icmp' 4");
  await cli(page).press('Control+c');
  await expect(output(page)).toContainText('packets received by filter');
});

test('the Linux host has a terminal and the provider cloud does not', async ({ page }) => {
  await start(page);
  await node(page, 'LOG01').click();
  await type(page, 'ip a | grep inet');
  await expect(output(page)).toContainText('10.1.50.20/24');
  await expect(page.locator('.nl-console')).toHaveAttribute('data-os', 'linux');
  await expect(node(page, 'ISP')).toHaveCount(0);
  await expect(page.locator('.nl-node[data-name="ISP"]')).toBeVisible();
});

test('Ctrl+C copies a selection while the pager waits', async ({ page }) => {
  await start(page);
  await node(page, 'FGT-HQ').click();
  await type(page, 'get system status');
  await expect(output(page)).toContainText('--More--');
  await output(page).locator('.nl-pick').first().selectText();
  const allowed = await cli(page).evaluate((i) => i.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', ctrlKey: true, bubbles: true, cancelable: true })));
  expect(allowed).toBe(true);
  await expect(output(page)).toContainText('--More--');
});

test('a failed "Start again" can be retried', async ({ page }) => {
  await start(page);
  await node(page, 'PC-HR').click();
  await page.route('**/api/sessions**', (route) => route.abort());
  await type(page, 'ipconfig');
  await page.getByRole('button', { name: 'Start again' }).click();
  await page.unroute('**/api/sessions**');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('button', { name: 'Start', exact: true })).toBeVisible();
  page.problems.length = 0; // the aborted requests are the point of the test
});

test('the debrief can be reopened, and Reset progress deletes Network Lab runs', async ({ page }) => {
  // The tests share one server, so the wipe is caught here; tests/net/server.cjs covers the deletion.
  const deleted = [];
  await page.route('**/api/runs', (route) => {
    if (route.request().method() !== 'DELETE') return route.continue();
    deleted.push(true);
    return route.fulfill({ json: {} });
  });
  await page.route('**/api/backup', (route) => route.fulfill({ json: { data: null } }));
  await start(page);
  await node(page, 'PC-HR').click();
  await type(page, 'ipconfig');
  await output(page).getByText('169.254.').click();
  await page.getByLabel('Faulty device').selectOption('CORE-SW1');
  await page.getByLabel('Category').selectOption('dhcp');
  await page.getByRole('button', { name: 'Confirm diagnosis' }).click();
  await dialog(page).getByRole('button', { name: 'OK' }).click();
  await expect(page.getByRole('button', { name: 'Confirm diagnosis' })).toBeHidden();
  await page.getByRole('button', { name: 'View debrief' }).click();
  await expect(dialog(page)).toContainText('ip helper-address 10.1.50.10');
  await dialog(page).getByRole('button', { name: 'OK' }).click();

  await rail(page, 'Progress').click();
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.locator('#reset-word').fill('RESET');
  await dialog(page).getByRole('button', { name: 'Reset progress' }).click();
  await expect.poll(() => deleted.length).toBe(1);
});

test('device tabs move with the arrow keys and own their panel', async ({ page }) => {
  await start(page);
  await node(page, 'PC-HR').click();
  await node(page, 'CORE-SW1').click();
  await tab(page, 'CORE-SW1').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(tab(page, 'PC-HR')).toBeFocused();
  await expect(tab(page, 'PC-HR')).toHaveAttribute('aria-selected', 'true');
  const panel = await tab(page, 'PC-HR').getAttribute('aria-controls');
  await expect(page.locator(`#${panel}`)).toHaveAttribute('role', 'tabpanel');
});
