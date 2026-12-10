'use strict';

// Local server for the Network Lab: the JSON API and the static app.
// Listens on 127.0.0.1 only.

const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { listScenarios, loadScenario, loadTopology } = require('../core/content.js');
const { createSession } = require('../core/session.js');

const ROOT = path.join(__dirname, '..');
const SERVED_FILES = ['index.html', 'styles.css'];
const SERVED_FOLDERS = ['js/', 'data/', 'scenarios/', 'labs/', 'exam/', 'docs/mockups/'];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
const MAX_BODY = 64 * 1024;
const MAX_SESSIONS = 50;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const text = (body, key) => {
  if (typeof body[key] !== 'string') throw new HttpError(400, `"${key}" must be a string`);
  return body[key];
};

const ACTIONS = {
  command: (s, b) => s.run(text(b, 'device'), text(b, 'line')),
  help: (s, b) => ({ words: s.help(text(b, 'device'), text(b, 'line')) }),
  complete: (s, b) => ({ line: s.complete(text(b, 'device'), text(b, 'line')) }),
  answer: (s, b) => s.answer(text(b, 'questionId'), text(b, 'value')),
  check: (s) => s.check(),
  diagnosis: (s, b) => s.diagnose(b),
  reset: (s) => { s.reset(); return { view: s.view() }; },
};

function readBody(req) {
  if (!/^application\/json\b/.test(req.headers['content-type'] || '')) {
    return Promise.reject(new HttpError(415, 'send application/json'));
  }
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size <= MAX_BODY) chunks.push(chunk);
    });
    req.on('end', () => {
      if (size > MAX_BODY) return reject(new HttpError(413, 'request too large'));
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
        if (!body || typeof body !== 'object') throw new Error('not an object');
        return resolve(body);
      } catch {
        return reject(new HttpError(400, 'bad JSON'));
      }
    });
    req.on('error', reject);
  });
}

function api(sessions) {
  return async function route(req, pathname) {
    if (pathname === '/api/scenarios' && req.method === 'GET') {
      return listScenarios().map((id) => {
        const { title, symptom, level, topology } = loadScenario(id);
        return { id, title, symptom, level, topology, devices: Object.keys(loadTopology(topology).devices) };
      });
    }
    if (req.method !== 'POST') throw new HttpError(404, 'not found');

    if (pathname === '/api/sessions') {
      const body = await readBody(req);
      const scenarioId = text(body, 'scenarioId');
      if (!listScenarios().includes(scenarioId)) throw new HttpError(404, 'unknown scenario');
      const session = createSession(scenarioId, body.mode);
      const sessionId = crypto.randomUUID();
      if (sessions.size >= MAX_SESSIONS) sessions.delete(sessions.keys().next().value);
      sessions.set(sessionId, session);
      return { sessionId, view: session.view() };
    }

    const match = /^\/api\/sessions\/([^/]+)\/([^/]+)$/.exec(pathname);
    const session = match && sessions.get(match[1]);
    if (!session || !Object.hasOwn(ACTIONS, match[2])) throw new HttpError(404, 'not found');
    return ACTIONS[match[2]](session, await readBody(req));
  };
}

function serveFile(res, pathname) {
  const name = pathname === '/' ? 'index.html' : pathname.slice(1);
  const allowed = SERVED_FILES.includes(name) || SERVED_FOLDERS.some((f) => name.startsWith(f));
  if (!allowed || /\\|\0|(^|\/)\.\.(\/|$)/.test(name)) throw new HttpError(404, 'not found');
  let data;
  try {
    data = fs.readFileSync(path.join(ROOT, name));
  } catch {
    throw new HttpError(404, 'not found');
  }
  res.writeHead(200, { 'content-type': `${TYPES[path.extname(name)] || 'text/plain'}; charset=utf-8` });
  res.end(data);
}

function createServer() {
  const route = api(new Map());

  return http.createServer(async (req, res) => {
    const send = (status, value) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(value));
    };
    try {
      // Rejecting other host names stops a web page from reaching the lab through DNS rebinding.
      if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || '')) throw new HttpError(403, 'forbidden');
      let pathname;
      try {
        pathname = decodeURIComponent(req.url.split('?')[0]);
      } catch {
        throw new HttpError(400, 'bad path');
      }
      if (pathname.startsWith('/api/')) send(200, await route(req, pathname));
      else serveFile(res, pathname);
    } catch (err) {
      if (!err.status) console.error(err);
      send(err.status || 500, { error: err.status ? err.message : 'server error' });
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 4173;
  createServer().listen(port, '127.0.0.1', () => console.log(`FortiGate lab: http://127.0.0.1:${port}/`));
}

module.exports = { createServer };
