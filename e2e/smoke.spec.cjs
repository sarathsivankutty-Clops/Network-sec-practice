const { test, expect } = require('@playwright/test');
const { pathToFileURL } = require('url');
const path = require('path');

const APP = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
const VIEWS = ['Home', 'Scenarios', 'Labs', 'Exam', 'Quiz', 'Progress', 'Reference'];

test.beforeEach(async ({ page }) => {
  const problems = [];
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.problems = problems;
  await page.goto(APP);
});

test.afterEach(async ({ page }) => {
  expect(page.problems, 'no console or page errors').toEqual([]);
});

const rail = (page, name) => page.locator('.rail-item', { hasText: name }).first();

test('every view in the rail renders content', async ({ page }) => {
  for (const name of VIEWS) {
    await rail(page, name).click();
    await expect(page.locator('#main h1, #main h2').first(), name).toBeVisible();
    await expect(rail(page, name)).toHaveAttribute('aria-current', 'page');
  }
});

test('a guided ticket runs a CLI command and shows its output', async ({ page }) => {
  await rail(page, 'Scenarios').click();
  await page.locator('#main button', { hasText: 'Open ticket in Guided' }).first().click();
  await expect(page.locator('#main')).toContainText('TKT-001');
  const input = page.locator('#term-input');
  await input.fill('get system status');
  await input.press('Enter');
  await expect(page.locator('.term')).toContainText('FGT-EDGE # get system status');
  await expect(page.locator('.term')).toContainText('Version: FortiGate');
});

test('a ticket accepts and completes a documented FortiOS command', async ({ page }) => {
  await rail(page, 'Scenarios').click();
  await page.locator('#main button', { hasText: 'Open ticket in Guided' }).first().click();
  const input = page.locator('#term-input');
  await input.fill('diagnose autoupdate versions');
  await input.press('Enter');
  await expect(page.locator('.term')).toContainText('no output simulated for this command');
  await input.fill('diagnose autoupd');
  await input.press('Tab');
  await expect(input).toHaveValue('diagnose autoupdate ');
});

test('the ticket workspace shows no root cause before a diagnosis', async ({ page }) => {
  await rail(page, 'Scenarios').click();
  await page.locator('#main button', { hasText: 'Open ticket in Guided' }).first().click();
  await expect(page.locator('#main')).toContainText(/Decode\s*\(locked\)/);
  await expect(page.locator('#main')).toContainText(/Debrief\s*\(locked\)/);
});

test('a lab opens with a CLI that echoes what is typed', async ({ page }) => {
  await rail(page, 'Labs').click();
  await page.locator('#main button', { hasText: 'Start lab' }).first().click();
  const input = page.locator('#main input').first();
  await expect(input).toBeVisible();
  await input.fill('get system status');
  await input.press('Enter');
  await expect(page.locator('#main')).toContainText('get system status');
});

test('the exam starts a 60-question mock', async ({ page }) => {
  await rail(page, 'Exam').click();
  await page.locator('#main button', { hasText: 'Start full mock' }).click();
  await expect(page.locator('#main')).toContainText('Question 1 of 60');
});

test('leaving a ticket and returning keeps the app usable', async ({ page }) => {
  await rail(page, 'Scenarios').click();
  await page.locator('#main button', { hasText: 'Open ticket in Guided' }).first().click();
  await rail(page, 'Reference').click();
  await expect(page.getByRole('heading', { name: 'Reference', exact: true })).toBeVisible();
  await rail(page, 'Ticket').click();
  await expect(page.locator('#term-input')).toBeVisible();
});

test('the quiz asks, checks an answer and moves to the next question', async ({ page }) => {
  await rail(page, 'Quiz').click();
  await page.locator('.set-card').first().click();
  await expect(page.locator('#main')).toContainText('Question 1 of');
  await page.locator('.q-option input').first().check();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.locator('#quiz-next').click();
  await expect(page.locator('#main')).toContainText('Question 2 of');
});

test('the quiz result lists each missed debug-flow message', async ({ page }) => {
  await rail(page, 'Quiz').click();
  await page.locator('.set-card', { hasText: 'Debug flow' }).click();
  for (let i = 0; i < 6; i++) {
    if (await page.locator('.q-option input').count()) await page.locator('.q-option input').first().check();
    else await page.locator('#q-typed').fill('get system status');
    await page.getByRole('button', { name: 'Check answer' }).click();
    await page.locator('#quiz-next').click();
  }
  await expect(page.locator('.q-detail')).toHaveCount(6);
  await expect(page.locator('#main')).toContainText('reverse path check fail, drop');
  await expect(page.locator('#main')).toContainText('No matching IPsec selector, drop');
});

test('the quiz keyboard shortcuts pick an answer', async ({ page }) => {
  await rail(page, 'Quiz').click();
  await page.locator('.set-card').first().click();
  await page.keyboard.press('1');
  await expect(page.locator('.q-option input').first()).toBeChecked();
});

test('reference search narrows the command list and keeps focus', async ({ page }) => {
  await rail(page, 'Reference').click();
  const search = page.locator('#ref-search');
  await search.fill('proute');
  await expect(page.locator('#main')).toContainText('diagnose ip proute');
  await expect(page.locator('#main h2 .muted').first()).toContainText(/^\d+ of \d+$/);
  await expect(page.locator('#main')).not.toContainText('diagnose ip arp list');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('proute');
});

test('progress exports a JSON copy', async ({ page }) => {
  await rail(page, 'Progress').click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export progress' }).click()
  ]);
  expect(download.suggestedFilename()).toMatch(/^fortigate-lab-progress-.*\.json$/);
});
