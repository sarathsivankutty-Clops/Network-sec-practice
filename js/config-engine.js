/* FortiOS-style configuration shell over a plain object state. Pure; see docs/adr/0001.
   Schema nodes: { key, fields, required, ordered, children } is a table; { single: true, fields, children }
   is a single object. Nested edits live in a draft until the outermost entry or object is saved. */
(function (root) {
  'use strict';

  const SINGLE_CMDS = ['set', 'unset', 'append', 'config', 'show', 'get', 'end', 'abort'];
  const TABLE_CMDS = ['edit', 'delete', 'move', 'show', 'end', 'abort'];
  const ENTRY_CMDS = ['set', 'unset', 'append', 'config', 'show', 'get', 'next', 'end', 'abort'];
  const ROOT_CMDS = ['config', 'show'];

  function tokenize(line) {
    return (String(line).match(/"[^"]*"|'[^']*'|\S+/g) || []).map((t) => (/^(".*"|'.*')$/.test(t) ? t.slice(1, -1) : t));
  }

  // Exact match wins, otherwise a unique prefix.
  function resolve(token, options) {
    if (token === undefined) return null;
    if (options.includes(token)) return token;
    const hits = options.filter((o) => o.startsWith(token));
    return hits.length === 1 ? hits[0] : null;
  }

  function parseIp(s) {
    const p = String(s).split('.');
    if (p.length !== 4 || !p.every((x) => /^\d{1,3}$/.test(x) && Number(x) <= 255)) return null;
    return p.reduce((n, x) => n * 256 + Number(x), 0);
  }

  function formatIp(n) {
    return [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
  }

  function maskFromBits(bits) {
    return formatIp(bits === 0 ? 0 : 2 ** 32 - 2 ** (32 - bits));
  }

  function bitsFromMask(mask) {
    const n = parseIp(mask);
    if (n === null) return null;
    for (let b = 0; b <= 32; b += 1) if (parseIp(maskFromBits(b)) === n) return b;
    return null;
  }

  function parseIpMask(values) {
    let ip;
    let bits = null;
    if (values.length === 1 && values[0].includes('/')) {
      const [a, b] = values[0].split('/');
      ip = a;
      if (/^\d+$/.test(b) && Number(b) <= 32) bits = Number(b);
    } else if (values.length === 2) {
      ip = values[0];
      bits = bitsFromMask(values[1]);
    }
    if (parseIp(ip) === null || bits === null) return null;
    return `${ip} ${maskFromBits(bits)}`;
  }

  const clone = (v) => JSON.parse(JSON.stringify(v));
  const quote = (v) => `"${v}"`;
  const pad = (depth) => '    '.repeat(depth);
  const unique = (a) => [...new Set(a)];

  function fail(summary, code) {
    return { ok: false, lines: [summary, `Command fail. Return code ${code}`] };
  }
  const parseError = (token) => fail(`Command parse error before '${token}'`, -61);
  const done = (lines) => ({ ok: true, lines: lines || [] });

  // A fresh object: field defaults plus empty children.
  function blank(node) {
    const out = {};
    Object.entries(node.fields || {}).forEach(([name, f]) => { if (f.default !== undefined) out[name] = clone(f.default); });
    Object.entries(node.children || {}).forEach(([name, child]) => { out[name] = child.single ? blank(child) : []; });
    return out;
  }

  function showFields(node, obj, depth) {
    const lines = [];
    Object.entries(node.fields || {}).forEach(([name, f]) => {
      const v = obj[name];
      if (v === undefined || JSON.stringify(v) === JSON.stringify(f.default)) return;
      let text = v;
      if (Array.isArray(v)) text = v.map(f.type === 'ints' ? String : quote).join(' ');
      else if (f.type === 'string') text = quote(v);
      lines.push(`${pad(depth)}set ${name} ${text}`);
    });
    Object.entries(node.children || {}).forEach(([name, child]) => {
      const value = obj[name];
      const body = child.single ? showFields(child, value, depth + 1) : showRows(child, value, depth + 1);
      if (body.length) lines.push(`${pad(depth)}config ${name}`, ...body, `${pad(depth)}end`);
    });
    return lines;
  }

  function showRows(node, rows, depth) {
    return [].concat(...rows.map((e) => [
      `${pad(depth)}edit ${node.key === 'int' ? e.id : quote(e.id)}`,
      ...showFields(node, e, depth + 1),
      `${pad(depth)}next`
    ]));
  }

  function createConfig(schema, initialScript) {
    const paths = Object.keys(schema);
    const data = {};
    paths.forEach((p) => { data[p] = schema[p].single ? blank(schema[p]) : []; });
    let stack = []; // frames: { type: 'table'|'entry'|'single', node, name, target }
    let rootPath = null;
    let draft = null; // pending copy of the outermost single object or entry
    const builtIn = new Map(); // table node -> ids of the hardware entries the unit started with

    const top = () => stack[stack.length - 1] || null;
    const rowsFor = (path) => (schema[path] && !schema[path].single ? data[path] : []);
    const refExists = (ref, value) => [].concat(ref).some((path) => rowsFor(path).some((e) => e.id === value || e.name === value));
    const words = (candidates, i) => unique(candidates.map((p) => p.split(' ')[i]).filter(Boolean));

    // Name of a table or object with a reference to this entry, or null.
    function referrer(path, entry) {
      const search = (node, value) => {
        const rows = node.single ? [value] : value;
        return rows.some((row) => Object.entries(node.fields || {}).some(([name, f]) => f.ref && [].concat(f.ref).includes(path)
          && [].concat(row[name] === undefined ? [] : row[name]).some((v) => v === entry.id || v === entry.name))
          || Object.entries(node.children || {}).some(([name, child]) => search(child, row[name])));
      };
      return paths.find((p) => search(schema[p], data[p])) || null;
    }

    // Longest config path the tokens name.
    function matchPath(tokens) {
      let candidates = paths;
      const used = [];
      for (let i = 0; ; i += 1) {
        const exact = candidates.find((p) => p.split(' ').length === i);
        const word = resolve(tokens[i], words(candidates, i));
        if (!word) {
          if (exact) return { path: exact, rest: tokens.slice(i) };
          return { path: null, bad: tokens[i] || used[used.length - 1] || 'config' };
        }
        used.push(word);
        candidates = candidates.filter((p) => p.split(' ')[i] === word);
      }
    }

    function showPath(path, id) {
      const node = schema[path];
      if (node.single) return done([`config ${path}`, ...showFields(node, data[path], 1), 'end']);
      const rows = id === undefined ? data[path] : data[path].filter((e) => e.id === id);
      if (id !== undefined && !rows.length) return fail('entry is not found in table', -3);
      return done([`config ${path}`, ...showRows(node, rows, 1), 'end']);
    }

    function parseValue(f, name, values) {
      if (!values.length) return fail(`incomplete command: set ${name}`, -56);
      if (f.type === 'ipmask') {
        const v = parseIpMask(values);
        return v ? { value: v } : fail(`invalid IP address/netmask: ${values.join(' ')}`, -8);
      }
      const many = f.type === 'list' || f.type === 'ints';
      if (!many && values.length > 1) return parseError(values[1]);
      if (f.type === 'ip') return parseIp(values[0]) === null ? fail(`invalid IP address: ${values[0]}`, -8) : { value: values[0] };
      if (f.type === 'int' || f.type === 'ints') {
        const min = f.min === undefined ? 0 : f.min;
        const max = f.max === undefined ? 4294967295 : f.max;
        const nums = values.map(Number);
        if (!nums.every((n) => Number.isInteger(n) && n >= min && n <= max && (!f.values || f.values.includes(n)))) {
          return fail(`value parse error before '${values[0]}'`, -651);
        }
        return { value: f.type === 'int' ? nums[0] : nums };
      }
      const bad = values.find((v) => {
        if (f.values) return !f.values.includes(v);
        if (f.ref) return !(f.also || []).includes(v) && !refExists(f.ref, v);
        return false;
      });
      if (bad !== undefined) return fail(`entry not found or value not allowed: '${bad}'`, -651);
      return { value: many ? values.slice() : values[0] };
    }

    const empty = (obj, n) => obj[n] === undefined || obj[n] === '';
    const missingRequired = (node, obj) => (node.required || []).find((n) => empty(obj, n))
      || (node.oneOf && node.oneOf.every((n) => empty(obj, n)) ? node.oneOf[0] : null);
    const mustSet = (name) => fail(`attribute '${name}' MUST be set.`, -56);

    function upsert(rows, entry) {
      const i = rows.findIndex((e) => e.id === entry.id);
      if (i >= 0) rows[i] = entry;
      else rows.push(entry);
    }

    function reset() { stack = []; rootPath = null; draft = null; }

    function closeEntry() {
      const frame = top();
      const missing = missingRequired(frame.node, frame.target);
      if (missing) return mustSet(missing);
      stack.pop();
      upsert(stack.length === 1 && !schema[rootPath].single ? data[rootPath] : top().target, frame.target);
      return done();
    }

    // Leave the current table or single object.
    function closeObject() {
      const frame = top();
      if (frame.type === 'single') {
        const missing = missingRequired(frame.node, frame.target);
        if (missing) return mustSet(missing);
      }
      stack.pop();
      if (!stack.length) {
        if (schema[rootPath].single) data[rootPath] = draft;
        reset();
      }
      return done();
    }

    function objectCommand(cmd, args) {
      const frame = top();
      const { node, target } = frame;
      const fields = node.fields || {};
      if (cmd === 'next') return closeEntry();
      if (cmd === 'end') {
        if (frame.type === 'single') return closeObject();
        const r = closeEntry();
        return r.ok ? closeObject() : r;
      }
      if (cmd === 'show') return done(showFields(node, target, 1));
      if (cmd === 'get') return done(Object.keys(fields).map((n) => `${n.padEnd(28)}: ${[].concat(target[n] === undefined ? '' : target[n]).join(' ')}`));
      if (cmd === 'config') {
        const name = resolve(args[0], Object.keys(node.children || {}));
        if (!name || args.length > 1) return { ...parseError(args[1] || args[0] || cmd), unknown: !name };
        const child = node.children[name];
        stack.push({ type: child.single ? 'single' : 'table', node: child, name, target: target[name] });
        return done();
      }
      const name = resolve(args[0], Object.keys(fields));
      if (!name) return { ...parseError(args[0] || cmd), unknown: Boolean(args[0]) };
      const f = fields[name];
      if (cmd === 'unset') {
        if (f.default === undefined) delete target[name];
        else target[name] = clone(f.default);
        return done();
      }
      if (cmd === 'append' && f.type !== 'list' && f.type !== 'ints') return parseError(args[0]);
      const parsed = parseValue(f, name, args.slice(1));
      if (parsed.value === undefined) return parsed;
      target[name] = cmd === 'append' ? unique([...(target[name] || []), ...parsed.value]) : parsed.value;
      return done();
    }

    function tableCommand(cmd, args) {
      const { node, target: rows } = top();
      if (cmd === 'end') return closeObject();
      if (cmd === 'show') return done(showRows(node, rows, 1));
      if (cmd === 'edit') {
        let id = args[0];
        if (id === undefined || args.length > 1) return parseError(args[1] || cmd);
        if (node.key === 'int') {
          if (!/^\d+$/.test(id)) return parseError(id);
          if (id === '0') id = String(Math.max(0, ...rows.map((e) => Number(e.id))) + 1);
        }
        const old = rows.find((e) => e.id === id);
        stack.push({ type: 'entry', node, name: id, target: old ? clone(old) : { id, ...blank(node) } });
        return done(old ? [] : [`new entry '${id}' added`]);
      }
      const item = rows.find((e) => e.id === args[0]);
      if (!item) return fail('entry is not found in table', -3);
      if (cmd === 'delete') {
        if ((builtIn.get(node) || []).includes(item.id)) return fail(`'${item.id}' is a physical interface and cannot be deleted`, -61);
        const path = paths.find((p) => schema[p] === node);
        const user = path && referrer(path, item);
        if (user) return fail(`'${item.id}' is used by ${user} and cannot be deleted`, -23);
        rows.splice(rows.indexOf(item), 1);
        return done();
      }
      // move <id> before|after <id>
      const where = resolve(args[1], ['before', 'after']);
      const anchor = rows.find((e) => e.id === args[2]);
      if (!node.ordered || !where || !anchor || anchor === item) return parseError(args[1] || cmd);
      rows.splice(rows.indexOf(item), 1);
      rows.splice(rows.indexOf(anchor) + (where === 'after' ? 1 : 0), 0, item);
      return done();
    }

    const commandsHere = () => (top() ? { table: TABLE_CMDS, entry: ENTRY_CMDS, single: SINGLE_CMDS }[top().type] : ROOT_CMDS);

    function run(line) {
      const tokens = tokenize(line);
      if (!tokens.length || tokens[0].startsWith('#')) return done();
      const cmd = resolve(tokens[0], commandsHere());
      if (!cmd) return { ...parseError(tokens[0]), unknown: true };
      const args = tokens.slice(1);
      if (cmd === 'abort') { reset(); return done(); }
      if (top()) return top().type === 'table' ? tableCommand(cmd, args) : objectCommand(cmd, args);
      if (!args.length) return fail(`Command parse error: '${cmd}' needs a table path, for example '${cmd} firewall policy'`, -61);
      const m = matchPath(args);
      if (!m.path) return { ...parseError(m.bad), unknown: true };
      if (cmd === 'show') return showPath(m.path, m.rest[0]);
      if (m.rest.length) return parseError(m.rest[0]);
      rootPath = m.path;
      const node = schema[m.path];
      const name = m.path.split(' ').pop();
      if (node.single) {
        draft = clone(data[m.path]);
        stack = [{ type: 'single', node, name, target: draft }];
      } else {
        stack = [{ type: 'table', node, name, target: data[m.path] }];
      }
      return done();
    }

    // Candidates for the token being typed.
    function options(line) {
      // An unclosed quote keeps its spaces in the token being typed.
      const found = [...String(line).matchAll(/"[^"]*"?|'[^']*'?|\S+/g)];
      const last = found[found.length - 1];
      const typing = Boolean(last) && last.index + last[0].length === line.length;
      const unquote = (t) => t.replace(/^["']|["']$/g, '');
      const before = (typing ? found.slice(0, -1) : found).map((m) => unquote(m[0]));
      const raw = typing ? last[0] : '';
      const partial = unquote(raw);
      const start = typing ? last.index : line.length;
      const frame = top();
      let list = [];
      if (!before.length) list = commandsHere();
      else {
        const cmd = resolve(before[0], commandsHere());
        if (!frame && (cmd === 'config' || cmd === 'show')) {
          let candidates = paths;
          before.slice(1).forEach((t, i) => {
            const word = resolve(t, words(candidates, i));
            candidates = candidates.filter((p) => p.split(' ')[i] === word);
          });
          list = words(candidates, before.length - 1);
        } else if (frame && frame.type !== 'table') {
          const fields = frame.node.fields || {};
          if (cmd === 'config' && before.length === 1) list = Object.keys(frame.node.children || {});
          else if (['set', 'unset', 'append'].includes(cmd) && before.length === 1) list = Object.keys(fields);
          else if (cmd === 'set' || cmd === 'append') {
            const f = fields[resolve(before[1], Object.keys(fields))];
            if (f && f.values) list = f.values.map(String);
            else if (f && f.ref) list = [...(f.also || []), ...[].concat(...[].concat(f.ref).map((p) => rowsFor(p).map((e) => e.name || e.id)))];
          }
        } else if (frame && ['edit', 'delete', 'move'].includes(cmd) && before.length === 1) {
          list = frame.target.map((e) => e.id);
        }
      }
      return { raw, start, partial, list: unique(list).filter((o) => o.startsWith(partial)) };
    }

    function complete(line) {
      const { raw, start, partial, list } = options(line);
      if (!list.length) return { completed: line, candidates: [] };
      let common = list[0];
      list.forEach((o) => { while (!o.startsWith(common)) common = common.slice(0, -1); });
      if (common.length < partial.length) common = partial;
      // Only the token being typed is replaced; names with spaces stay quoted.
      const single = list.length === 1;
      let word = common;
      if (/^["']/.test(raw) || /\s/.test(common)) word = `"${common}${single ? '"' : ''}`;
      const completed = line.slice(0, start) + word + (single ? ' ' : '');
      return { completed, candidates: list.length > 1 ? list : [] };
    }

    const config = {
      run,
      help: (line) => options(line.replace(/\?+\s*$/, '')).list.map((token) => ({ token })),
      complete,
      atRoot: () => !top(),
      prompt: (host) => (top() ? `${data['system global'] && data['system global'].hostname ? data['system global'].hostname : host} (${top().name}) # `
        : `${data['system global'] && data['system global'].hostname ? data['system global'].hostname : host} # `),
      entries: (path) => clone(data[path] || []),
      object: (path) => clone(data[path] || {})
    };

    String(initialScript || '').split('\n').forEach((line) => {
      const r = run(line);
      if (!r.ok) throw new Error(`Initial config line failed: ${line.trim()} (${r.lines.join(' ')})`);
    });
    if (schema['system interface']) builtIn.set(schema['system interface'], data['system interface'].map((e) => e.id));
    return config;
  }

  const api = { createConfig, tokenize, resolve, parseIp, formatIp, bitsFromMask };
  root.FGTLab = root.FGTLab || {};
  root.FGTLab.ConfigEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
