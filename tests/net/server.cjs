'use strict';

const assert = require('assert');
const http = require('http');
const { test, done } = require('../harness.cjs');
const { createServer } = require('../../server/server.js');

function request(port, method, url, { body, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: url, headers: { 'content-type': 'application/json', ...headers } }, (res) => {
      let text = '';
      res.on('data', (chunk) => { text += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, text, json: () => JSON.parse(text) }));
    });
    req.on('error', reject);
    req.end(typeof body === 'string' || body === undefined ? body : JSON.stringify(body));
  });
}

async function main() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const get = (url, options) => request(port, 'GET', url, options);
  const post = (url, body, options) => request(port, 'POST', url, { body, ...options });

  const list = await get('/api/scenarios');
  const created = await post('/api/sessions', { scenarioId: 'e04' });
  const base = `/api/sessions/${created.json().sessionId}`;
  const ipconfig = await post(`${base}/command`, { device: 'PC-HR', line: 'ipconfig' });
  const help = await post(`${base}/help`, { device: 'CORE-SW1', line: 'show ip ?' });
  const complete = await post(`${base}/complete`, { device: 'CORE-SW1', line: 'show ip interface br' });
  const answer = await post(`${base}/answer`, { questionId: 'q2', value: '20' });
  const check = await post(`${base}/check`, {});
  const diagnosis = await post(`${base}/diagnosis`, { device: 'ACC-SW2', category: 'vlan' });
  const reset = await post(`${base}/reset`, {});
  const bad = {
    json: await post(`${base}/command`, '{'),
    session: await post('/api/sessions/nope/check', {}),
    action: await post(`${base}/constructor`, {}),
    device: await post(`${base}/command`, { device: '__proto__', line: 'ping' }),
    cloud: await post(`${base}/command`, { device: 'ISP', line: 'ping' }),
    line: await post(`${base}/command`, { device: 'PC-HR', line: 5 }),
    scenario: await post('/api/sessions', { scenarioId: '../../package' }),
    host: await get('/api/scenarios', { headers: { host: 'evil.example' } }),
    type: await post('/api/sessions', { scenarioId: 'e04' }, { headers: { 'content-type': 'text/plain' } }),
    large: await post(`${base}/command`, { device: 'PC-HR', line: 'a'.repeat(100000) }),
  };
  await post(`${base}/diagnosis`, { device: 'CORE-SW1', category: 'dhcp' });
  await post(`${base}/diagnosis`, { device: 'CORE-SW1', category: 'dhcp' });
  const runs = await get('/api/runs');
  const put = (data) => request(port, 'PUT', '/api/backup', { body: { data } });
  const saved = await put(JSON.stringify({ runs: [], pad: 'x'.repeat(200000) }));
  const rejected = await put('{');
  const loaded = await get('/api/backup');
  const files = {
    index: await get('/'),
    script: await get('/js/app.js'),
    outside: await get('/..%2f..%2fpackage.json'),
    sneaky: await get('/js/..%2fcore%2fsession.js'),
    backslash: await get('/js/..%5ccore%5csession.js'),
    content: await get('/content/scenarios/e04.json'),
    broken: await get('/%E0%A4%A'),
  };
  const after = await get('/api/scenarios');
  const fresh = (await post('/api/sessions', { scenarioId: 'e04' })).json().sessionId;
  const strict = {
    empty: await post(`/api/sessions/${fresh}/diagnosis`, {}),
    blank: await post(`/api/sessions/${fresh}/diagnosis`, { device: '', category: '' }),
    array: await post(`/api/sessions/${fresh}/diagnosis`, '[]'),
    posted: await post('/index.html', {}),
    removed: await request(port, 'DELETE', '/js/app.js'),
    elsewhere: await get('/api/scenarios', { headers: { host: `localhost:${port}` } }),
  };
  const moved = await new Promise((resolve) => http.get({ host: '127.0.0.1', port, path: '/index.html', headers: { host: `localhost:${port}` } }, (r) => { r.resume(); resolve(r); }));
  const wiped = await request(port, 'DELETE', '/api/runs');
  const left = await get('/api/runs');
  server.close();

  test('lists and creates sessions without the answer', () => {
    const [first] = list.json();
    assert.deepStrictEqual(Object.keys(first), ['id', 'title', 'symptom', 'level', 'topology', 'devices']);
    assert.deepStrictEqual(first.devices, ['PC-HR', 'PC-FIN', 'ACC-SW2', 'CORE-SW1', 'FGT-HQ', 'RTR-EDGE', 'ISP', 'DC01', 'LOG01']);
    assert.strictEqual(created.status, 200);
    assert(!created.text.includes('helpers'), 'view must not carry device configuration');
  });
  test('every action answers', () => {
    assert(ipconfig.json().lines.some((l) => l.includes('169.254.')));
    assert(help.json().words.includes('route'));
    assert.strictEqual(complete.json().line, 'show ip interface brief ');
    assert.deepStrictEqual(answer.json(), { correct: true });
    assert.strictEqual(check.json().passed, false);
    assert.strictEqual(diagnosis.json().attemptsLeft, 2);
    assert.strictEqual(reset.json().view.id, 'e04');
  });
  test('bad requests are 4xx', () => {
    const status = Object.fromEntries(Object.entries(bad).map(([k, r]) => [k, r.status]));
    assert.deepStrictEqual(status, { json: 400, session: 404, action: 404, device: 404, cloud: 404, line: 400, scenario: 404, host: 403, type: 415, large: 413 });
  });
  test('only the web folders are served', () => {
    assert.strictEqual(files.index.status, 200);
    assert.strictEqual(files.script.status, 200);
    ['outside', 'sneaky', 'backslash', 'content', 'broken'].forEach((k) => assert(files[k].status >= 400 && files[k].status < 500, `${k} ${files[k].status}`));
  });
  test('a finished diagnosis is recorded once', () => {
    assert.strictEqual(runs.json().length, 1);
    assert.deepStrictEqual([runs.json()[0].scenarioId, runs.json()[0].solved, runs.json()[0].attempts], ['e04', true, 2]);
  });
  test('the progress backup round-trips and rejects bad data', () => {
    assert.strictEqual(saved.status, 200);
    assert.strictEqual(rejected.status, 400);
    assert(loaded.json().data.length > 200000);
  });
  test('an incomplete diagnosis does not use an attempt', () => {
    assert.deepStrictEqual([strict.empty.status, strict.blank.status, strict.array.status], [400, 400, 400]);
  });
  test('files are read only', () => assert.deepStrictEqual([strict.posted.status, strict.removed.status], [405, 405]));
  test('localhost is sent to 127.0.0.1, so there is one browser storage', () => {
    assert.strictEqual(strict.elsewhere.status, 403);
    assert.deepStrictEqual([moved.statusCode, moved.headers.location], [302, `http://127.0.0.1:${port}/index.html`]);
  });
  test('runs can be deleted', () => assert.deepStrictEqual([wiped.status, left.json()], [200, []]));
  test('the server still answers', () => assert.strictEqual(after.status, 200));
  done();
}

main().catch((err) => { console.error(err); process.exit(1); });
