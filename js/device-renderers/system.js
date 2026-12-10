(function (root) {
  'use strict';

  // System and resource commands, rendered from the device model (see data/device-models.js, `resources`).
  // Each renderer follows the layout of the sample in tests/golden/<actionId>.txt and returns null for a target the device does not define.
  // Every `note` states which fields follow the device and which are lab values or borrowed layout.
  const DR = (root.FGTLab && root.FGTLab.DeviceRender) || (typeof require === 'function' ? require('../device-render.js') : null);
  if (!DR) return;

  const KB_ = 'https://community.fortinet.com/fortigate-3';
  const res = (d) => d.resources || null;
  const physical = (i) => i.type === 'physical';
  const mb = (k) => Math.floor(k / 1024);
  const pct = (part, whole) => (part / whole) * 100;

  DR.register('get.system.status', {
    sourceUrl: `${KB_}/technical-tip-explaining-get-system-status-command-output-154964`, tier: 'kb', version: '7.2.6', checked80: false,
    note: 'Version, serial, hostname, mode, HA mode, VM resources and build follow the device; the signature/database lines, security level, VDOM limits, build date suffix (GA.F) and reboot reason are fixed lab values. Layout is the 7.2.6 virtual FortiGate sample.',
    render(d) {
      const r = res(d);
      if (!r) return null;
      const nat = d.mode === 'NAT';
      const out = [
        `Version: ${d.platform} v${d.version},build${d.build},${r.buildDate} (GA.F)`,
        'Security Level: 1', 'Firmware Signature: certified',
        'Virus-DB: 1.00000(2018-04-09 18:07)', 'Extended DB: 1.00000(2018-04-09 18:07)', 'Extreme DB: 1.00000(2018-04-09 18:07)',
        'AV AI/ML Model: 0.00000(2001-01-01 00:00)', 'IPS-DB: 6.00741(2015-12-01 02:30)', 'IPS-ETDB: 6.00741(2015-12-01 02:30)',
        'APP-DB: 6.00741(2015-12-01 02:30)', 'FMWP-DB: 0.00000(2001-01-01 00:00)', 'INDUSTRIAL-DB: 6.00741(2015-12-01 02:30)',
        'IPS Malicious URL Database: 1.00001(2015-01-01 01:01)', 'IoT-Detect: 0.00000(2022-08-17 17:31)',
        `Serial-Number: ${d.serial}`, 'License Status: Valid'
      ];
      if (/VM/.test(d.platform)) out.push(`VM Resources: ${r.vmCpus} CPU/${r.vmCpus} allowed, ${r.ramMb} MB RAM`);
      out.push('Log hard disk: Available', `Hostname: ${d.hostname}`, 'Private Encryption: Disable', `Operation Mode: ${d.mode}`,
        'Current virtual domain: root', 'Max number of virtual domains: 10',
        `Virtual domains status: ${nat ? 1 : 0} in NAT mode, ${nat ? 0 : 1} in TP mode`, 'Virtual domain configuration: disable',
        'FIPS-CC mode: disable', `Current HA mode: ${r.haMode}`, `Branch point: ${d.build}`, 'Release Version Information: GA',
        'FortiOS x86-64: Yes', `System time: ${r.systemTime}`, `Last reboot reason: ${r.lastReboot}`);
      return out;
    }
  });

  DR.register('get.system.perf', {
    sourceUrl: `${KB_}/initial-troubleshooting-of-high-memory-utilization-issues-conserve-mode-96838`, tier: 'kb', version: '7.x', checked80: false,
    note: 'CPU, memory, sessions and uptime follow the device; network usage, setup rate and the virus/IPS counters are lab values. Memory line: whole percentages as in the KB 96838 sample, or one-decimal percentages plus a freeable figure when the device has freeable memory (7.6 layout from KB 189073; the freeable percentage rounding is not verified).',
    render(d) {
      const r = res(d);
      if (!r) return null;
      const c = r.cpu;
      const cpu = `${c.user}% user ${c.system}% system ${c.nice}% nice ${c.idle}% idle ${c.iowait}% iowait ${c.irq}% irq ${c.softirq}% softirq`;
      const m = r.mem;
      const p = m.freeableK === undefined ? (x) => `${Math.round(pct(x, m.totalK))}%` : (x) => `${pct(x, m.totalK).toFixed(1)}%`;
      const mem = `Memory: ${m.totalK}k total, ${m.usedK}k used (${p(m.usedK)}), ${m.freeK}k free (${p(m.freeK)})${m.freeableK === undefined ? '' : `, ${m.freeableK}k freeable (${p(m.freeableK)})`}`;
      const [n1, n10, n30] = r.network;
      const [s1, s10, s30] = r.sessions;
      const [q1, q10, q30] = r.setupRate;
      const out = [`CPU states: ${cpu}`];
      for (let i = 0; i < (r.vmCpus || 1); i += 1) out.push(`CPU${i} states: ${cpu}`);
      out.push(mem,
        `Average network usage: ${n1[0]} / ${n1[1]} kbps in 1 minute, ${n10[0]} / ${n10[1]} kbps in 10 minutes, ${n30[0]} / ${n30[1]} kbps in 30 minutes`,
        `Average sessions: ${s1} sessions in 1 minute, ${s10} sessions in 10 minutes, ${s30} sessions in 30 minutes`,
        `Average session setup rate: ${q1} sessions per second in last 1 minute, ${q10} sessions per second in last 10 minutes, ${q30} sessions per second in last 30 minutes`,
        'Virus caught: 0 total in 1 minute', 'IPS attacks blocked: 0 total in 1 minute',
        `Uptime: ${r.uptime.days} days,  ${r.uptime.hours} hours,  ${r.uptime.minutes} minutes`);
      return out;
    }
  });

  // Linux /proc/meminfo layout: key padded to 16, value right-aligned in 8.
  DR.register('hardware.memory', {
    sourceUrl: `${KB_}/troubleshooting-tip-initial-commands-to-collect-for-memory-debugging-189073`, tier: 'kb', version: '7.6.0', checked80: false,
    note: 'Only MemTotal and MemFree follow the device. Every other kernel counter (Cached, Active, Slab, Shmem, ...) is a fixed lab value taken from the KB sample, so they do not reflect the device memory state.',
    render(d) {
      const r = res(d);
      if (!r) return null;
      const m = r.mem;
      const rows = [['MemTotal', m.totalK], ['MemFree', m.freeK], ['Buffers', 14444], ['Cached', 341552], ['SwapCached', 0], ['Active', 724644],
        ['Inactive', 54092], ['Active(anon)', 449044], ['Inactive(anon)', 8616], ['Active(file)', 275600], ['Inactive(file)', 45476], ['Unevictable', 0],
        ['Mlocked', 0], ['SwapTotal', 0], ['SwapFree', 0], ['Dirty', 0], ['Writeback', 0], ['AnonPages', 422820], ['Mapped', 76144], ['Shmem', 34880],
        ['Slab', 152464], ['SReclaimable', 9348], ['SUnreclaim', 143116], ['KernelStack', 3488], ['PageTables', 20992], ['NFS_Unstable', 0], ['Bounce', 0],
        ['WritebackTmp', 0], ['CommitLimit', 1850832], ['Committed_AS', 10386140], ['VmallocTotal', 260046784], ['VmallocUsed', 75272], ['VmallocChunk', 259873640]];
      return rows.map(([k, v]) => `${`${k}:`.padEnd(16)}${String(v).padStart(8)} kB`);
    }
  });

  DR.register('hardware.conserve', {
    sourceUrl: 'https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/194558/conserve-mode', tier: 'docs', version: '8.0.2', checked80: true,
    note: 'Memory figures and thresholds follow the device. The "off" state wording is assumed from the "on" sample.',
    render(d) {
      const r = res(d);
      if (!r) return null;
      const m = r.mem, c = r.conserve;
      const total = mb(m.totalK);
      const row = (label, value) => `${`${label}:`.padEnd(52)}${value}`;
      const cell = (v, p) => `${String(v).padStart(3)} MB ${`${p}%`.padStart(5)} of total RAM`; // numbers right-aligned as in the docs sample
      const used = (label, v) => row(label, cell(v, Math.floor(pct(v, total))));
      const thr = (label, p) => row(label, cell(Math.floor((p * total) / 100), p));
      return [`${'memory conserve mode:'.padEnd(45)}${c.state}`, row('total RAM', `${String(total).padStart(3)} MB`),
        used('memory used', mb(m.usedK)), used('memory freeable', mb(m.freeableK || 0)),
        thr('memory used + freeable threshold extreme', c.extremePct), thr('memory used threshold red', c.redPct), thr('memory used threshold green', c.greenPct)];
    }
  });

  DR.register('debug.crashlog.read', {
    sourceUrl: 'https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/194558/conserve-mode', tier: 'docs', version: '8.0.2', checked80: true,
    note: 'Entries follow the device; a clean device prints nothing, as on FortiOS.',
    render(d) {
      const r = res(d);
      return r ? r.crashlog.map((l, i) => `${i + 1}: ${l}`) : null;
    }
  });

  // Row layout matches the column-padded output used by the conserve-mode ticket (name 9, pid right-aligned 6, state 8, cpu 7).
  DR.register('sys.top', {
    sourceUrl: 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/232929/troubleshooting-high-cpu-usage', tier: 'docs', version: '7.4.0', checked80: false,
    note: 'CPU summary, memory totals, uptime and the process list follow the device (process names are lab values except where a ticket names them). The docs sample is whitespace-collapsed; column padding follows the ticket outputs.',
    render(d) {
      const r = res(d);
      if (!r) return null;
      const c = r.cpu, u = r.uptime;
      return [`Run Time:  ${u.days} days, ${u.hours} hours and ${u.minutes} minutes`,
        `${c.user}U, ${c.nice}N, ${c.system}S, ${c.idle}I, ${c.iowait}WA, ${c.irq}HI, ${c.softirq}SI, ${c.steal}ST; ${mb(r.mem.totalK)}T, ${mb(r.mem.freeK)}F`,
        ...r.processes.map((p) => `${p.name.padEnd(9)}${String(p.pid).padStart(6)}      ${p.state.padEnd(8)}${p.cpu.toFixed(1).padEnd(7)}${p.mem.toFixed(1)}`)];
    }
  });

  // Bare `get system interface`: one block per interface. The only FortiGate sample is a tunnel interface; physical interfaces use the same
  // field list with a `mode:` field after the name (not in the sample).
  DR.register('get.system.interface', {
    sourceUrl: `${KB_}/technical-tip-configuring-and-verifying-a-gre-tunnel-between-two-fortigates-static-routing-95134`, tier: 'kb', version: 'unspecified', checked80: false,
    note: 'Approximation: the sourced sample is a tunnel interface. Physical interfaces reuse its field list plus a mode field that the sample does not show; other per-interface fields are not reproduced.',
    render(d) {
      const list = d.interfaces || [];
      if (!list.length) return null;
      const out = [];
      list.forEach((i) => {
        const mode = physical(i) ? ` mode: ${i.mode || 'static'}` : '';
        out.push(`== [ ${i.name} ]`,
          `name: ${i.name}${mode} ip: ${i.ip} ${i.mask}   status: ${i.status}    netbios-forward: disable    type: ${i.type}   netflow-sampler: disable    sflow-sampler: disable    scan-botnet-connections: disable    explicit-web-proxy: disable    explicit-ftp-proxy: disable    wccp: disable`);
      });
      return out;
    }
  });

  // `get system interface physical [name]`. 6.0.2 prints up to `speed:`; the 7.x KB sample adds the FEC lines.
  DR.register('get.system.interface.physical', {
    sourceUrl: 'https://marcstech.blog/archives/fortigate-vagrant-box-vmware-fusion/', tier: 'adapted', version: '6.0.2', checked80: false,
    note: 'Layout from a FortiGate-VM 6.0.2 terminal paste. From 7.x the FEC lines are added (KB 183096); their values here are lab values. Only physical interfaces are listed.',
    render(d, args) {
      let list = (d.interfaces || []).filter(physical);
      if (args.name) list = list.filter((i) => i.name === args.name);
      if (!list.length) return null;
      const v7 = Number(String(d.version).split('.')[0]) >= 7;
      const out = ['== [onboard]'];
      list.forEach((i) => {
        out.push(`    ==[${i.name}]`, `        mode: ${i.mode || 'static'}`, `        ip: ${i.ip} ${i.mask}`, '        ipv6: ::/0', `        status: ${i.status}`,
          `        speed: ${i.speed}Mbps (Duplex: full)`);
        if (v7) out.push('        FEC: none', '        FEC_cap: none');
      });
      return out;
    }
  });

  DR.register('show.system.interface', {
    sourceUrl: `${KB_}/basic-fortigate-connectivity-diagnostics-94884`, tier: 'kb', version: '7.x', checked80: false,
    note: 'Interface, IP, type and alias follow the device; allowaccess is a lab value (ping https ssh). snmp-index and other defaults are not printed. Indentation normalised from the KB page.',
    render(d, args) {
      let list = d.interfaces || [];
      if (args.name) list = list.filter((i) => i.name === args.name);
      if (!list.length) return null;
      const out = ['config system interface'];
      list.forEach((i) => {
        out.push(`    edit "${i.name}"`, '        set vdom "root"');
        if (i.ip && i.ip !== '0.0.0.0') out.push(`        set ip ${i.ip} ${i.mask}`);
        if (i.allowaccess && i.allowaccess.length) out.push(`        set allowaccess ${i.allowaccess.join(' ')}`);
        out.push(`        set type ${i.type}`);
        if (i.alias) out.push(`        set alias "${i.alias}"`);
        out.push('    next');
      });
      out.push('end');
      return out;
    }
  });

  // Real output lists only non-default values; `hostname` follows `alias` when present, otherwise comes first (order within FortiOS is schema order, not verified).
  const QUOTED = ['alias', 'hostname'];
  DR.register('show.system.global', {
    sourceUrl: 'https://marcstech.blog/archives/fortigate-vagrant-box-vmware-fusion/', tier: 'adapted', version: '6.0.2', checked80: false,
    note: 'Sample is `show system global | grep -f admin` on a FortiGate-VM 6.0.2. Only the hostname and the ticket\'s own non-default settings are printed; setting order follows the sample, not the FortiOS schema.',
    render(d) {
      const r = res(d);
      if (!r) return null;
      const kv = Object.keys(r.global).map((k) => [k, r.global[k]]);
      const at = kv.findIndex(([k]) => k === 'alias');
      if (d.hostname) kv.splice(at < 0 ? 0 : at + 1, 0, ['hostname', d.hostname]);
      return ['config system global', ...kv.map(([k, v]) => `    set ${k} ${QUOTED.includes(k) ? `"${v}"` : v}`), 'end'];
    }
  });

  // `diagnose hardware deviceinfo nic` and `get hardware nic` print the same thing (CLI troubleshooting cheat sheet 8.0.0).
  // Only the KVM (virtio_net) layout is sourced; other hypervisor platforms return null.
  const nicLines = (d, args) => {
    if (!/KVM/.test(d.platform || '')) return null;
    const list = d.interfaces || [];
    const idx = list.findIndex((i) => i.name === args.name);
    const i = list[idx];
    if (!i || !physical(i)) return null;
    const k = i.counters || {};
    const up = i.status === 'up';
    return [`Name: ${i.name}`, 'Driver: virtio_net', 'Version: 1.0.0', 'FW version:', `Bus: ${i.bus || `0000:00:${(idx + 3).toString(16).padStart(2, '0')}.0`}`,
      `Hwaddr: ${i.mac}`, `Permanent Hwaddr:${i.mac}`, `State: ${up ? 'up' : 'down'}`, `Link: ${up ? 'up' : 'down'}`, 'Mtu: 1500',
      'Supported: 1000full 10000full', 'Advertised:', `Speed: ${i.speed}full`, 'Auto: disabled',
      `Rx packets: ${k.rxPkts || 0}`, `Rx bytes: ${k.rxBytes || 0}`, 'Rx compressed: 0', 'Rx dropped: 0', 'Rx errors: 0', 'Rx Length err: 0', 'Rx Buf overflow: 0',
      'Rx Crc err: 0', 'Rx Frame err: 0', 'Rx Fifo overrun: 0', 'Rx Missed packets: 0',
      `Tx packets: ${k.txPkts || 0}`, `Tx bytes: ${k.txBytes || 0}`, 'Tx compressed: 0', 'Tx dropped: 0', 'Tx errors: 0', 'Tx Aborted err: 0', 'Tx Carrier err: 0',
      'Tx Fifo overrun: 0', 'Tx Heartbeat err: 0', 'Tx Window err: 0', 'Multicasts: 0', 'Collisions: 0'];
  };
  const NIC = {
    sourceUrl: 'https://firewallmonk.wordpress.com/2020/04/05/fortigate-cli-information-collection/', tier: 'adapted', version: '6.0.3', checked80: false,
    note: 'FortiGate-VM64-KVM (virtio_net) layout only. MAC, link state and speed follow the device; bus address, driver version, error counters (0) and traffic counters (0 unless set) are lab values. Not sourced for other hypervisors.',
    render: nicLines
  };
  DR.register('hardware.deviceinfo.nic', NIC);
  DR.register('get.hardware.nic', Object.assign({}, NIC, { note: `${NIC.note} Output assumed identical to diagnose hardware deviceinfo nic (docs cheat sheet 8.0.0).` }));
  if (typeof module !== 'undefined' && module.exports) module.exports = { registered: true };
})(typeof window !== 'undefined' ? window : globalThis);
