'use strict';

// QA explorer (not part of `playwright test`): drives every ticket through the real UI in a browser
// and writes findings to docs/qa/. Run: node e2e/explore-tickets.cjs [ticket-id ...]
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('@playwright/test');
const CLITree = require('../js/cli-tree.js');
const CLIEngine = require('../js/cli-engine.js');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'qa');
const APP = pathToFileURL(path.join(ROOT, 'index.html')).href;
const scenarios = fs.readdirSync(path.join(ROOT, 'scenarios')).filter((f) => f !== 'helpers.js')
  .map((f) => require(path.join(ROOT, 'scenarios', f))).sort((a, b) => a.ticketCode.localeCompare(b.ticketCode));
const only = process.argv.slice(2);

// action id -> a real FortiOS command that should reach it
const CMD_FOR_ACTION = {
  'hardware.conserve': 'diagnose hardware sysinfo conserve', 'debug.crashlog.read': 'diagnose debug crashlog read',
  'show.system.global': 'show system global', 'get.system.perf': 'get system performance status', 'sys.top': 'diagnose sys top',
  'show.firewall.policy': 'show firewall policy', 'get.system.ha': 'get system ha status', 'sys.ha.checksum': 'diagnose sys ha checksum show',
  'get.system.status': 'get system status', 'show.system.ha': 'show system ha', 'show.firewall.sslssh': 'show firewall ssl-ssh-profile',
  'exec.log.display': 'execute log display', 'router.table.all': 'get router info routing-table all', 'get.system.interface': 'get system interface',
  'router.table.details': 'get router info routing-table details {a}', 'show.firewall.policy.n': 'show firewall policy {a}', 'exec.ping': 'execute ping {a}',
  'vpn.ike.gateway.list': 'diagnose vpn ike gateway list', 'vpn.ipsec.summary': 'get vpn ipsec tunnel summary', 'show.vpn.phase1': 'show vpn ipsec phase1-interface',
  'vpn.tunnel.list': 'diagnose vpn tunnel list', 'vpn.ike.status': 'get vpn ike gateway', 'show.vpn.phase2': 'show vpn ipsec phase2-interface',
  'test.authserver.ldap': 'diagnose test authserver ldap LDAP-SERVER jdoe Passw0rd', 'show.user.group': 'show user group', 'show.user.ldap': 'show user ldap',
  'firewall.auth.list': 'diagnose firewall auth list', 'router.table.database': 'get router info routing-table database', 'show.router.static': 'show router static',
  'sys.sdwan.health': 'diagnose sys sdwan health-check', 'sys.sdwan.member': 'diagnose sys sdwan member', 'sys.sdwan.service': 'diagnose sys sdwan service',
  'show.system.sdwan': 'show system sdwan', 'show.firewall.vip': 'show firewall vip', 'show.webfilter.profile': 'show webfilter profile',
  'show.webfilter.urlfilter': 'show webfilter urlfilter', 'debug.rating': 'diagnose debug rating', 'show.firewall.ippool': 'show firewall ippool',
  'firewall.ippool.list': 'diagnose firewall ippool list'
};

const BATTERY = [
  '?', 'get system status', 'get sys stat', 'get system performance status', 'get system interface', 'get system ha status',
  'show firewall policy', 'show firewall policy | grep name', 'show firewall vip', 'show system interface', 'show router static', 'show system global',
  'get router info routing-table all', 'get router info routing-table database', 'get router info routing-table details 8.8.8.8',
  'diagnose ip arp list', 'diagnose ip proute match 8.8.8.8', 'diagnose ip address list', 'diagnose ip rtcache list',
  'diagnose sys session list', 'diagnose sys session stat', 'diagnose sys session filter src 1.1.1.1', 'diagnose sys session clear',
  'diagnose firewall iprope lookup 1.1.1.1 1000 2.2.2.2 80 tcp port1', 'diagnose firewall proute list', 'diagnose firewall ippool list',
  'diagnose hardware sysinfo memory', 'diagnose hardware sysinfo conserve', 'diagnose sys top', 'diagnose sys ha status', 'diagnose sys ha checksum show',
  'diagnose netlink interface list', 'diagnose netlink device list', 'get hardware nic port1', 'get system arp', 'get router info ospf status', 'get router info bgp summary',
  'diagnose vpn ike gateway list', 'diagnose vpn tunnel list', 'get vpn ipsec tunnel summary', 'diagnose test application ike 1',
  'execute ping 8.8.8.8', 'execute traceroute 8.8.8.8', 'execute log display', 'execute tac report', 'execute ha manage 0',
  'diagnose sniffer packet any "icmp" 4 3', 'diagnose debug application ike -1', 'diagnose debug console timestamp enable',
  'diagnose debug flow show iprope enable', 'diagnose debug flow filter clear', 'diagnose debug flow filter proto 6', 'diagnose debug flow filter dport 443',
  'diagnose debug info', 'diagnose debug reset', 'config system interface', 'exit', 'clear', 'history', 'foobar', 'get', 'show', 'diagnose', 'execute',
  'get system status | grep Version', 'get system status | grep nomatchxyz', 'show firewall policy 999', 'get router info routing-table details notanip',
  'diagnose sys session list 9.9.9.9', 'execute ping', 'execute ping 999.1.1.1', 'diagnose debug flow trace start 0', 'diagnose sniffer packet nosuchif "icmp" 4 3'
];

const norm = (x) => String(x).replace(/\s+/g, ' ').trim();
const clip = (s, n = 500) => (s.length > n ? s.slice(0, n) + ' …[clipped]' : s);
const md = (s) => String(s).replace(/\|/g, '\\|');

async function openTicket(page, sc) {
  await page.locator('.rail-item', { hasText: 'Scenarios' }).click();
  await page.locator('#main').getByText(sc.ticketCode, { exact: false }).first().click();
  await page.locator('#main button', { hasText: 'Open ticket in Guided' }).first().click();
  await page.locator('#term-input').waitFor();
}

async function explore(browser, sc) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  const problems = [];
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  const R = { sc, flags: [], meta: {}, battery: [], outputs: [], flow: {}, sniff: {}, spoilers: [], diagnosis: {} };
  const flag = (kind, text) => R.flags.push({ kind, text });
  await page.goto(APP);
  await openTicket(page, sc);

  const term = page.locator('.term');
  const inp = page.locator('#term-input');
  const run = async (cmd) => {
    const before = (await term.innerText()).length;
    await inp.fill(cmd);
    await inp.press('Enter');
    await page.waitForTimeout(40);
    const t = await term.innerText();
    const at = t.lastIndexOf(sc.prompt + cmd);
    run.lastEchoFound = at >= 0;
    return (at >= 0 ? t.slice(at) : t.slice(before)).trim();
  };

  // A. meta
  const main = await page.locator('#main').innerText();
  R.meta.title = (await page.locator('#main h1').first().innerText().catch(() => '')).trim();
  R.meta.promptSeen = true;
  R.meta.hintButtons = await page.locator('#main button', { hasText: /^Hint \d/ }).count();
  if (R.meta.hintButtons !== sc.hints.length) flag('bug', `hint buttons ${R.meta.hintButtons} != scenario hints ${sc.hints.length}`);
  R.meta.trafficButtons = await page.locator('.traffic-btn').count();
  if (R.meta.trafficButtons !== sc.traffic.length) flag('bug', `traffic buttons ${R.meta.trafficButtons} != scenario traffic ${sc.traffic.length}`);
  R.meta.topologyText = (await page.locator('#ws-topo').innerText().catch(() => '')).replace(/\n+/g, ' | ');
  sc.topology.nodes.forEach((n) => { if (!R.meta.topologyText.includes(n.label)) flag('gap', `topology node label "${n.label}" missing in diagram text`); });

  // B. spoiler scan before any commit
  const body = (await page.locator('body').innerText()).toLowerCase();
  const probes = [sc.rootCause.summary, sc.rootCause.fix, ...(Object.values(sc.decodes || {}).map((d) => (typeof d === 'string' ? d : d.text || d.explanation || '')))]
    .filter(Boolean).map((s) => s.toLowerCase().slice(0, 45)).filter((s) => s.length > 20);
  probes.forEach((s) => { if (body.includes(s)) { R.spoilers.push(s); flag('bug', `SPOILER: rootCause/decode text visible before commit: "${s}"`); } });

  const firstEcho = await run('get system status');
  if (!run.lastEchoFound) flag('bug', `command echo "${sc.prompt}get system status" not found in the terminal`);

  // C. ticket-specific outputs: command must parse to the action and print the scenario's first line
  for (const key of Object.keys(sc.outputs)) {
    const m = key.match(/^(.*?)(?:\.([0-9][0-9a-f:.]*))?$/);
    let base = m[1]; const arg = m[2];
    if (base === 'show.firewall.policy' && arg) base = 'show.firewall.policy.n';
    const tpl = CMD_FOR_ACTION[base];
    const rec = { key, cmd: null, parsed: null, ok: false, note: '' };
    if (!tpl) { rec.note = 'no command mapping in explorer'; R.outputs.push(rec); flag('gap', `explorer has no command for output "${key}"`); continue; }
    rec.cmd = tpl.replace('{a}', arg || '');
    const parsed = CLITree.parseCommand(rec.cmd);
    rec.parsed = parsed.status === 'ok' ? parsed.action : `${parsed.status}`;
    const expectLine = (Array.isArray(sc.outputs[key].lines) ? sc.outputs[key].lines : []).map((l) => (typeof l === 'string' ? l : l.text)).find((l) => l && l.trim());
    const out = await run(rec.cmd);
    rec.out = out;
    const hit = expectLine ? norm(out).includes(norm(expectLine).slice(0, 60)) : out.length > 0;
    rec.ok = hit;
    if (parsed.status !== 'ok') flag('bug', `ticket output "${key}" unreachable: \`${rec.cmd}\` -> ${clip(out, 90).replace(/\n/g, ' ')}`);
    else if (!hit) flag('bug', `\`${rec.cmd}\` printed no ticket output for "${key}" (parsed ${parsed.action})`);
    R.outputs.push(rec);
  }

  // D. common battery
  for (const c of BATTERY) {
    const out = await run(c);
    const parsed = CLITree.parseCommand(c);
    R.battery.push({ c, status: parsed.status, action: parsed.action || '', out: clip(out, 300) });
    if (/undefined|\[object|NaN|TypeError|Cannot read/.test(out)) flag('bug', `\`${c}\` leaks JS junk: ${clip(out, 120)}`);
  }
  await inp.press('Control+c');
  await run('diagnose debug flow filter clear');
  await run('diagnose debug reset');

  // E. debug flow workflow with each traffic item, once with saddr+daddr and once with addr
  const flowTry = async (t, filters) => {
    const pk = t.packet;
    const steps = ['diagnose debug reset', ...filters(pk), 'diagnose debug flow show function-name enable', 'diagnose debug flow trace start 20', 'diagnose debug enable'];
    const log = [];
    for (const st of steps) log.push([st, clip(await run(st), 160)]);
    const before = (await term.innerText()).length;
    await page.locator('.traffic-btn', { hasText: t.label.slice(0, 20) }).first().click().catch(() => flag('bug', `traffic button for "${t.label}" not clickable`));
    await page.waitForTimeout(250);
    const tail = (await term.innerText()).slice(before);
    const lines = (t.flowOutput && t.flowOutput.lines ? t.flowOutput.lines : []).map((l) => (typeof l === 'string' ? l : l.text));
    const missing = lines.filter((l) => !norm(tail).includes(norm(l).slice(0, 70)));
    return { steps: log, lines: lines.length, missing: missing.length, tail: clip(tail.trim(), 900) };
  };
  for (const t of sc.traffic) {
    const sd = await flowTry(t, (pk) => [`diagnose debug flow filter saddr ${pk.src}`, `diagnose debug flow filter daddr ${pk.dst}`]);
    await run('diagnose debug disable'); await run('diagnose debug reset');
    const ad = await flowTry(t, (pk) => [`diagnose debug flow filter addr ${pk.dst}`]);
    await run('diagnose debug disable'); await run('diagnose debug reset');
    R.flow[t.id] = { label: t.label, saddrdaddr: sd, addr: ad };
    if (!sd.lines) flag('gap', `traffic "${t.id}" has no flowOutput lines`);
    if (sd.lines && sd.missing) flag('bug', `traffic "${t.id}": saddr+daddr filters set to the packet's own addresses, but ${sd.missing}/${sd.lines} flow lines were not printed`);
    if (ad.lines && ad.missing) flag('bug', `traffic "${t.id}": \`filter addr ${t.packet.dst}\` did not print ${ad.missing}/${ad.lines} flow lines`);
    // wrong filter must print nothing
    await run('diagnose debug flow filter clear');
    await run('diagnose debug flow filter saddr 203.0.113.250');
    await run('diagnose debug flow trace start 5'); await run('diagnose debug enable');
    const b2 = (await term.innerText()).length;
    await page.locator('.traffic-btn').first().click().catch(() => {});
    await page.waitForTimeout(200);
    const tail2 = (await term.innerText()).slice(b2);
    R.flow[t.id].wrongFilterOutput = clip(tail2.trim(), 300);
    const lines = (t.flowOutput && t.flowOutput.lines ? t.flowOutput.lines : []).map((l) => (typeof l === 'string' ? l : l.text));
    if (lines.some((l) => norm(tail2).includes(norm(l).slice(0, 70)))) flag('bug', `traffic "${t.id}": flow lines printed even though the filter does not match`);
    await run('diagnose debug disable'); await run('diagnose debug reset');
    // leave the matching flow output in history so the diagnosis stage can mark a key line
    await run('diagnose debug flow filter clear');
    await run(`diagnose debug flow filter addr ${t.packet.dst}`);
    await run('diagnose debug flow trace start 5'); await run('diagnose debug enable');
    await page.locator('.traffic-btn', { hasText: t.label.slice(0, 20) }).first().click().catch(() => {});
    await page.waitForTimeout(200);
    await run('diagnose debug disable'); await run('diagnose debug reset');
  }

  // F. sniffer
  for (const cap of sc.snifferCaptures || []) {
    const cmd = `diagnose sniffer packet ${cap.interfaces[0]} "host ${cap.hosts[0]}" 4 5`;
    const o1 = await run(cmd);
    const before = (await term.innerText()).length;
    await page.locator('.traffic-btn').first().click().catch(() => {});
    await page.waitForTimeout(300);
    const tail = (await term.innerText()).slice(before);
    R.sniff[cmd] = { armed: clip(o1, 200), afterTraffic: clip(tail.trim(), 600) };
    if (!tail.trim()) flag('bug', `sniffer \`${cmd}\` printed nothing after Generate traffic`);
    await inp.press('Control+c');
    await page.waitForTimeout(150);
  }

  // G. unknown-target isolation (invariant: unknown IP must not return another target's data)
  const ghost = await run('get router info routing-table details 198.51.100.77');
  R.isolation = clip(ghost, 300);
  if (sc.outputs['router.table.details.' + '198.51.100.77']) flag('bug', 'isolation: unexpected');
  const known = Object.keys(sc.outputs).find((k) => k.startsWith('router.table.details.'));
  if (known && ghost && sc.outputs[known].lines.some((l) => ghost.includes((typeof l === 'string' ? l : l.text).slice(0, 50)))) flag('bug', 'isolation: unknown IP returned another IP\'s routing detail');
  const ghostPol = await run('show firewall policy 4242');
  R.isolationPolicy = clip(ghostPol, 300);

  // H. diagnosis flow: wrong category then right category
  await page.locator('#tab-diagnosis').click();
  const cats = CLIEngine.ROOT_CAUSE_CATEGORIES;
  const radios = page.locator('#panel-diagnosis input[name="rc"]');
  R.diagnosis.radioCount = await radios.count();
  if (R.diagnosis.radioCount !== cats.length) flag('bug', `diagnosis radios ${R.diagnosis.radioCount} != categories ${cats.length}`);
  const confirmBtn = page.getByRole('button', { name: 'Confirm diagnosis' });
  R.diagnosis.confirmEnabledEmpty = await confirmBtn.isEnabled().catch(() => null);
  const rightIdx = cats.findIndex((c) => c.id === sc.rootCause.category);
  if (rightIdx < 0) flag('bug', `rootCause.category "${sc.rootCause.category}" not in ROOT_CAUSE_CATEGORIES`);
  const wrongIdx = cats.findIndex((c) => c.id !== sc.rootCause.category);
  const keyTexts = [];
  const rcKeys = new Set(sc.rootCause.semanticKeys || []);
  Object.values(sc.outputs).forEach((o) => (o.lines || []).forEach((l) => { if (l && l.semanticKey && rcKeys.has(l.semanticKey)) keyTexts.push(l.text); }));
  sc.traffic.forEach((t) => ((t.flowOutput && t.flowOutput.lines) || []).forEach((l) => { if (l && l.semanticKey && rcKeys.has(l.semanticKey)) keyTexts.push(l.text); }));
  async function mark(wanted) {
    await page.locator('.tl.sel[aria-selected="true"]').evaluateAll((els) => els.forEach((e) => e.click())).catch(() => {});
    const lines = page.locator('.tl.sel');
    const n = await lines.count();
    let target = null;
    if (wanted) for (let i = 0; i < n && target === null; i += 1) { const t = await lines.nth(i).innerText(); if (wanted.some((w) => t.includes(w.slice(0, 50)))) target = i; }
    if (target === null) { R.diagnosis.markNote = wanted ? `key line not found among ${n} selectable lines` : ''; if (wanted) flag('gap', R.diagnosis.markNote); target = 0; }
    if (n) await lines.nth(target).click();
    return n;
  }
  async function submit(idx, expl, wanted) {
    await mark(wanted);
    await page.locator('#tab-diagnosis').click();
    await radios.nth(idx).check().catch(() => {});
    await page.locator('#diag-expl').fill(expl).catch(() => {});
    if ((await confirmBtn.getAttribute('aria-disabled')) === 'true') {
      const why = await page.locator('#confirm-reason').innerText().catch(() => '');
      flag('gap', `Confirm diagnosis stayed disabled after selecting a line: "${why}" (selectable lines in terminal: ${await page.locator('.tl.sel').count()})`);
      await run('get system status');
      await page.locator('.tl.sel').last().click().catch(() => {});
      if ((await confirmBtn.getAttribute('aria-disabled')) === 'true') { flag('bug', 'cannot enable Confirm diagnosis even after a fresh command output'); return ''; }
    }
    await confirmBtn.click();
    await page.waitForTimeout(300);
    const dlg = await page.locator('dialog[open]').innerText().catch(() => '');
    return dlg;
  }
  const dlgWrong = await submit(wrongIdx, 'QA wrong-category probe', null);
  R.diagnosis.wrongDialog = clip(dlgWrong, 300);
  if (dlgWrong) { await page.locator('dialog[open] button').first().click().catch(() => {}); }
  R.diagnosis.afterWrong = clip((await page.locator('#main').innerText()).replace(/\n+/g, ' | '), 500);
  if (rightIdx >= 0) {
    const dlg2 = await submit(rightIdx, `QA probe: ${sc.rootCause.summary.slice(0, 60)}`, keyTexts);
    R.diagnosis.rightDialog = clip(dlg2, 300);
    if (dlg2) await page.locator('dialog[open] button').last().click().catch(() => {});
    await page.waitForTimeout(300);
    await page.locator('#tab-debrief').click().catch(() => {});
    const deb = await page.locator('#panel-debrief').innerText().catch(() => '');
    R.diagnosis.debrief = clip(deb.replace(/\n+/g, ' | '), 900);
    if (!deb.trim()) flag('bug', 'debrief panel empty after confirming a diagnosis');
    if (deb && !/correct|solved|right|match/i.test(deb)) flag('gap', 'debrief does not say plainly whether the diagnosis was correct (check wording)');
  }
  R.problems = problems;
  problems.forEach((p) => flag('bug', `browser: ${p}`));
  await ctx.close();
  return R;
}

function render(R) {
  const sc = R.sc;
  const bugs = R.flags.filter((f) => f.kind === 'bug');
  const gaps = R.flags.filter((f) => f.kind === 'gap');
  const L = [];
  L.push(`# ${sc.ticketCode} ${sc.id}: ${sc.title}`, '', `Explored with Playwright (Guided mode) on ${new Date().toISOString().slice(0, 10)}. Category: ${sc.category}, difficulty ${sc.difficulty}, prompt \`${sc.prompt.trim()}\`.`, '');
  L.push('## Summary', '', `- Auto-detected bugs: ${bugs.length}`, `- Auto-detected gaps: ${gaps.length}`, `- Ticket outputs reachable and correct: ${R.outputs.filter((o) => o.ok).length}/${R.outputs.length}`,
    `- Battery commands unsupported (parse error): ${R.battery.filter((b) => b.status !== 'ok').length}/${R.battery.length}`, '');
  L.push('## Findings', '');
  if (!R.flags.length) L.push('None detected automatically.');
  R.flags.forEach((f) => L.push(`- [${f.kind}] ${f.text}`));
  L.push('', '## Ticket outputs', '', '| action key | command | parsed as | printed expected line |', '|---|---|---|---|');
  R.outputs.forEach((o) => L.push(`| ${md(o.key)} | \`${md(o.cmd || '-')}\` | ${md(o.parsed || '-')} | ${o.ok ? 'yes' : 'NO'} |`));
  L.push('', '## Debug flow and traffic', '');
  Object.entries(R.flow).forEach(([id, f]) => {
    L.push(`### ${id}: ${f.label}`, '');
    [['saddr + daddr filters', f.saddrdaddr], ['addr filter', f.addr]].forEach(([name, x]) => {
      const steps = x.steps.map(([c, o]) => c + '\n  ' + o.split('\n').join('\n  '));
      L.push('**' + name + '**: flow lines expected ' + x.lines + ', missing ' + x.missing + '.', '', '```', ...steps, '--- after Generate traffic ---', x.tail, '```', '');
    });
    L.push('With a non-matching filter the terminal showed: ' + md((f.wrongFilterOutput || '(nothing)').split('\n').join(' | ')), '');
  });
  L.push('## Sniffer', '');
  if (!Object.keys(R.sniff).length) L.push('No sniffer capture defined for this ticket.', '');
  Object.entries(R.sniff).forEach(([c, s]) => L.push(`\`${c}\``, '', '```', s.armed, '--- after Generate traffic ---', s.afterTraffic, '```', ''));
  L.push('## Unknown-target isolation', '', '```', 'get router info routing-table details 198.51.100.77', R.isolation || '(no output)', '', 'show firewall policy 4242', R.isolationPolicy || '(no output)', '```', '');
  L.push('## Diagnosis and debrief', '', `- Category radios: ${R.diagnosis.radioCount}`, `- Confirm enabled with nothing selected: ${R.diagnosis.confirmEnabledEmpty}`,
    `- Wrong category dialog: ${md(R.diagnosis.wrongDialog || '(none)')}`, `- Right category dialog: ${md(R.diagnosis.rightDialog || '(none)')}`, '', '```', R.diagnosis.debrief || '(no debrief captured)', '```', '');
  L.push('## Command battery', '', 'Status is the parser result. `ok` commands still need a human read of the output.', '', '| command | parser | action | output (first 300 chars) |', '|---|---|---|---|');
  R.battery.forEach((b) => L.push(`| \`${md(b.c)}\` | ${b.status} | ${md(b.action)} | ${md(b.out.replace(/\n/g, ' ⏎ '))} |`));
  L.push('');
  return L.join('\n');
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const results = [];
  for (const sc of scenarios) {
    if (only.length && !only.includes(sc.id)) continue;
    process.stdout.write(`${sc.ticketCode} ${sc.id} ... `);
    try {
      const R = await explore(browser, sc);
      fs.writeFileSync(path.join(OUT, `${sc.ticketCode}-${sc.id}.md`), render(R));
      results.push(R);
      console.log(`${R.flags.filter((f) => f.kind === 'bug').length} bugs, ${R.flags.filter((f) => f.kind === 'gap').length} gaps`);
    } catch (e) {
      console.log('EXPLORER FAILED: ' + e.stack.split('\n').filter((l) => /locator|explore-tickets/.test(l)).slice(0, 4).join(' / '));
      results.push({ sc, failed: e.message, flags: [{ kind: 'bug', text: `explorer crashed: ${e.message.split('\n')[0]}` }], outputs: [], battery: [] });
    }
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, '_raw.json'), JSON.stringify(results.map((r) => ({ id: r.sc.id, code: r.sc.ticketCode, flags: r.flags, battery: r.battery })), null, 1));
})();
