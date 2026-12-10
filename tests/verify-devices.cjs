'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { test, done } = require('./harness.cjs');

const ROOT = path.join(__dirname, '..');
// Tickets with no hand get.system.status output, so serial/version are lab values and not checked.
const NO_HAND_STATUS = ['ipsec-phase2', 'wrong-nat', 'conserve-mode', 'sdwan-member', 'ipsec-phase1', 'vip-unreachable', 'ldap-group', 'https-warning', 'webfilter-block'];

const scenarios = fs.readdirSync(path.join(ROOT, 'scenarios')).filter((f) => f.endsWith('.js') && f !== 'helpers.js')
  .map((f) => require(path.join(ROOT, 'scenarios', f)));
const DEVICES = (() => { try { return require(path.join(ROOT, 'data', 'device-models.js')); } catch (e) { return {}; } })();
const covered = scenarios;
const lines = (s, key) => ((s.outputs[key] || {}).lines || []).map((l) => (typeof l === 'string' ? l : l.text));

test('all 12 scenarios are covered', () => {
  assert.strictEqual(covered.length, 12);
});

test('every ticket has a device block', () => {
  covered.forEach((s) => {
    const d = DEVICES[s.id];
    assert(d, `no device for ${s.id}`);
    ['hostname', 'version', 'build', 'serial', 'platform'].forEach((k) => assert(d[k], `${s.id}.${k}`));
    assert(['NAT', 'transparent'].includes(d.mode), `${s.id}.mode`);
    ['interfaces', 'routes', 'policies'].forEach((k) => assert(Array.isArray(d[k]) && d[k].length, `${s.id}.${k}`));
    d.interfaces.forEach((i) => ['name', 'ip', 'mask', 'status', 'speed', 'type', 'alias', 'mac'].forEach((k) => assert(k in i, `${s.id} iface ${i.name} lacks ${k}`)));
    d.routes.forEach((r) => ['type', 'prefix', 'via', 'dev', 'ad', 'metric'].forEach((k) => assert(k in r, `${s.id} route lacks ${k}`)));
    d.policies.forEach((p) => ['id', 'name', 'srcintf', 'dstintf', 'srcaddr', 'dstaddr', 'service', 'action', 'nat', 'status'].forEach((k) => assert(k in p, `${s.id} policy lacks ${k}`)));
  });
});

test('every device has consistent resources', () => {
  covered.forEach((s) => {
    const r = DEVICES[s.id].resources;
    assert(r, `${s.id}.resources`);
    ['cpu', 'mem', 'network', 'sessions', 'setupRate', 'uptime', 'conserve', 'processes', 'crashlog', 'global', 'buildDate', 'haMode'].forEach((k) => assert(k in r, `${s.id}.resources.${k}`));
    assert.strictEqual(r.mem.usedK + r.mem.freeK + (r.mem.freeableK || 0), r.mem.totalK, `${s.id} memory adds up`);
    assert.strictEqual(r.cpu.user + r.cpu.system + r.cpu.nice + r.cpu.idle + r.cpu.iowait + r.cpu.irq + r.cpu.softirq, 100, `${s.id} cpu adds to 100`);
    assert(['on', 'off'].includes(r.conserve.state) && r.conserve.greenPct < r.conserve.redPct && r.conserve.redPct < r.conserve.extremePct, `${s.id} conserve thresholds`);
  });
});

test('hostname matches the ticket prompt', () => {
  covered.forEach((s) => assert.strictEqual(DEVICES[s.id].hostname, s.prompt.replace(/\s*#\s*$/, '')));
});

test('serial and version match the ticket get.system.status output', () => {
  covered.forEach((s) => {
    const text = lines(s, 'get.system.status').join('\n');
    if (!text) { assert(NO_HAND_STATUS.includes(s.id), `${s.id} has no get.system.status: add it to NO_HAND_STATUS`); return; }
    assert(!NO_HAND_STATUS.includes(s.id), `${s.id} now has get.system.status: remove it from NO_HAND_STATUS`);
    const d = DEVICES[s.id];
    assert(text.includes(`Serial-Number: ${d.serial}`), `${s.id} serial`);
    assert(text.includes(`v${d.version}`), `${s.id} version`);
    if (text.includes(',build')) assert(text.includes(`v${d.version},build${d.build}`), `${s.id} build`);
    if (text.includes('Operation Mode:')) assert(text.includes(`Operation Mode: ${d.mode}`), `${s.id} mode`);
  });
});

test('every IPv4 in the topology firewall node is an interface IP', () => {
  covered.forEach((s) => {
    const fw = s.topology.nodes.find((n) => n.role === 'firewall');
    const ips = DEVICES[s.id].interfaces.map((i) => i.ip);
    (fw.ip.match(/\d+\.\d+\.\d+\.\d+/g) || []).forEach((ip) => assert(ips.includes(ip), `${s.id}: ${ip} not an interface IP`));
  });
});

test('every policy id referenced by a hand show.firewall.policy.<id> output exists', () => {
  covered.forEach((s) => {
    Object.keys(s.outputs).map((k) => k.match(/^show\.firewall\.policy\.(\d+)$/)).filter(Boolean).forEach((m) => {
      assert(DEVICES[s.id].policies.some((p) => String(p.id) === m[1]), `${s.id}: policy ${m[1]} missing`);
    });
  });
});

test('every policy interface and route dev exists in interfaces', () => {
  covered.forEach((s) => {
    const d = DEVICES[s.id];
    const names = d.interfaces.map((i) => i.name);
    d.policies.forEach((p) => p.srcintf.concat(p.dstintf).forEach((n) => assert(names.includes(n), `${s.id} policy ${p.id}: ${n} not in interfaces`)));
    d.routes.forEach((r) => assert(names.includes(r.dev), `${s.id} route ${r.prefix}: dev ${r.dev} not in interfaces`));
  });
});

test('ldap-group policy 8 keeps the Finance group; HA port4 speed matches hand output; 8.0 tickets are not 7.4', () => {
  assert.deepStrictEqual(DEVICES['ldap-group'].policies[0].groups, ['Finance']);
  assert.strictEqual(DEVICES['ha-out-of-sync'].interfaces.find((i) => i.name === 'port4').speed, '10000');
  covered.filter((s) => s.fortiosVersion === '8.0').forEach((s) => assert(DEVICES[s.id].version.startsWith('8.0'), `${s.id} version`));
});

test('device block holds no rootCause text', () => {
  covered.forEach((s) => {
    const blob = JSON.stringify(DEVICES[s.id]);
    const texts = [s.rootCause.fix, s.rootCause.summary];
    Object.values(s.decodes).forEach((d) => texts.push(d.preCommit, d.postCommit, d.wrongSelectionHint, d.normalLooksLike));
    texts.filter((t) => t && t.length > 8).forEach((t) => assert(!blob.includes(JSON.stringify(t).slice(1, -1)), `${s.id} device contains "${t.slice(0, 40)}"`));
  });
});

const TAIL = /^\[\d+\/\d+\]$/;
test('route tail validator accepts [1/0] and rejects a bad tail', () => {
  assert(TAIL.test('[1/0]') && !TAIL.test('x') && !TAIL.test('d+/d') && !TAIL.test('[1/0] '));
});

test('optional routing fields are well formed: interface index, route tail, policyRoutes', () => {
  covered.forEach((s) => {
    const d = DEVICES[s.id];
    d.interfaces.forEach((i) => assert(i.index === undefined || (Number.isInteger(i.index) && i.index > 0), `${s.id} ${i.name} index`));
    d.routes.forEach((r) => assert(r.tail === undefined || TAIL.test(r.tail), `${s.id} route tail`));
    (d.policyRoutes || []).forEach((p) => ['id', 'iif', 'oifIndex', 'oif', 'gwy', 'src', 'dst', 'hitCount', 'lastUsed'].forEach((k) => assert(k in p, `${s.id} policy route lacks ${k}`)));
  });
});

const ipInt = (ip) => ip.split('.').reduce((a, o) => a * 256 + Number(o), 0);
const MAC = /^[0-9a-f]{2}(:[0-9a-f]{2}){5}$/;
test('device.arp entries are well formed, sit on a known interface in its subnet, and every static gateway on a physical interface has one', () => {
  covered.forEach((s) => {
    const d = DEVICES[s.id];
    (d.arp || []).forEach((e) => {
      const i = d.interfaces.find((x) => x.name === e.ifname);
      assert(i, `${s.id} arp interface ${e.ifname}`);
      const bits = ipInt(i.mask).toString(2).replace(/0/g, '').length;
      assert(Math.floor(ipInt(e.ip) / 2 ** (32 - bits)) === Math.floor(ipInt(i.ip) / 2 ** (32 - bits)), `${s.id} ${e.ip} is outside ${e.ifname}`);
      assert(e.mac === null || MAC.test(e.mac), `${s.id} arp mac`);
      ['state', 'use', 'confirm', 'update', 'ref'].forEach((k) => assert(Number.isInteger(e[k]) && e[k] >= 0, `${s.id} arp ${k}`));
      assert(e.age === undefined || (Number.isInteger(e.age) && e.age >= 0), `${s.id} arp age`);
    });
    d.routes.filter((r) => r.type === 'static' && r.via && d.interfaces.some((i) => i.name === r.dev && i.type === 'physical')).forEach((r) => assert((d.arp || []).some((e) => e.ip === r.via && e.ifname === r.dev), `${s.id} gateway ${r.via} lacks an arp entry`));
  });
});
test('MAC validator rejects a malformed MAC', () => { assert(MAC.test('00:09:0f:aa:00:01') && !MAC.test('00:09:0f:aa:00') && !MAC.test('zz:09:0f:aa:00:01')); });

done();
