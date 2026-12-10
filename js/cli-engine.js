(function (root) {
  'use strict';

  const MAX_MARKED_LINES = 3;
  const MAX_ATTEMPTS = 3;
  const MIN_INTERVIEW_WORDS = 20;

  const PROVENANCE_LABELS = {
    docs: 'From Fortinet docs',
    kb: 'Fortinet KB',
    adapted: 'Adapted from docs',
    synthetic: 'Synthetic - verify on device'
  };

  const ROOT_CAUSE_CATEGORIES = [
    { id: 'routing', label: 'Routing (no route / wrong next hop)' },
    { id: 'rpf', label: 'RPF / Asymmetric routing' },
    { id: 'policy', label: 'Policy (implicit deny / deny rule)' },
    { id: 'nat', label: 'NAT (wrong or missing SNAT / VIP)' },
    { id: 'local-in', label: 'Local-in / Admin access refused' },
    { id: 'ipsec-p1', label: 'IPsec Phase 1 (IKE negotiation)' },
    { id: 'ipsec-p2', label: 'IPsec Phase 2 (selectors / proposal)' },
    { id: 'ha', label: 'HA cluster sync / heartbeat' },
    { id: 'auth', label: 'Authentication (LDAP / RADIUS)' },
    { id: 'resources', label: 'Resources (memory / CPU / conserve mode)' },
    { id: 'sdwan', label: 'SD-WAN (health check / rule)' },
    { id: 'ssl', label: 'SSL inspection / certificates' },
    { id: 'webfilter', label: 'Web filtering' },
    { id: 'fortiguard', label: 'FortiGuard / DNS resolution' }
  ];

  const CLEANUP_HINT_CMD = 'diagnose debug disable ; diagnose debug reset';

  function getCLITree() {
    if (root.FGTLab && root.FGTLab.CLITree) return root.FGTLab.CLITree;
    if (typeof require === 'function') return require('./cli-tree.js');
    throw new Error('FGTLab.CLITree must be loaded before cli-engine.js');
  }

  // Optional: renderers are absent in test builds that do not load device-render.js.
  function getDeviceRender() {
    if (root.FGTLab && root.FGTLab.DeviceRender) return root.FGTLab.DeviceRender;
    if (typeof require === 'function') { try { return require('./device-render.js'); } catch (e) { return null; } }
    return null;
  }

  // Optional: absent in test builds that do not load data/device-models.js.
  function getDevices() {
    if (root.FGT_DEVICES) return root.FGT_DEVICES;
    if (typeof require === 'function') { try { return require('../data/device-models.js'); } catch (e) { return null; } }
    return null;
  }

  function makeProvenance(tier, sourceUrl, note) {
    return {
      tier: tier || 'synthetic',
      label: PROVENANCE_LABELS[tier] || PROVENANCE_LABELS.synthetic,
      sourceUrl: sourceUrl || '',
      note: note || ''
    };
  }

  function nowClock() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  function countWords(text) {
    return (text || '').trim().split(/\s+/).filter(Boolean).length;
  }

  function formatFlowFilter(filter) {
    return [
      'vf: any',
      `proto: ${filter.proto ? `${filter.proto}-${filter.proto}` : 'any'}`,
      `host addr: ${filter.addr || 'any'}`,
      `Host saddr: ${filter.saddr || 'any'}`,
      `Host daddr: ${filter.daddr || 'any'}`,
      `port: ${filter.port || 'any'}`,
      `sport: ${filter.sport || 'any'}`,
      `dport: ${filter.dport || 'any'}`
    ];
  }

  function formatSessionFilter(filter) {
    const entries = Object.entries(filter).filter(([, v]) => v !== null && v !== '');
    if (!entries.length) {
      return ['session filter: (none - WARNING: unfiltered clear will drop ALL sessions)'];
    }
    return ['session filter:'].concat(entries.map(([k, v]) => `  ${k}: ${v}`));
  }

  function formatIkeFilter(filter) {
    const entries = Object.entries(filter).filter(([, v]) => v !== null && v !== '');
    if (!entries.length) return ['vd: any', 'rem-addr4: any', 'loc-addr4: any', 'name: any'];
    return [
      'vd: root',
      `rem-addr4: ${filter.remAddr4 || 'any'}`,
      `loc-addr4: ${filter.locAddr4 || 'any'}`,
      `name: ${filter.name || 'any'}`
    ];
  }

  function hasAnyFilterValue(filterObj) {
    return Object.values(filterObj).some((v) => v !== null && v !== '');
  }

  function flowFilterMatchesPacket(filter, packet) {
    if (filter.addr && filter.addr !== packet.src && filter.addr !== packet.dst) return false;
    if (filter.saddr && filter.saddr !== packet.src) return false;
    if (filter.daddr && filter.daddr !== packet.dst) return false;
    if (filter.proto && Number(filter.proto) !== Number(packet.proto)) return false;
    if (filter.port && Number(filter.port) !== Number(packet.sport) && Number(filter.port) !== Number(packet.dport)) return false;
    if (filter.sport && Number(filter.sport) !== Number(packet.sport)) return false;
    if (filter.dport && Number(filter.dport) !== Number(packet.dport)) return false;
    return true;
  }

  function sessionFilterMatches(filter, session) {
    if (filter.src && filter.src !== session.src) return false;
    if (filter.dst && filter.dst !== session.dst) return false;
    if (filter.sport && Number(filter.sport) !== Number(session.sport)) return false;
    if (filter.dport && Number(filter.dport) !== Number(session.dport)) return false;
    if (filter.proto && Number(filter.proto) !== Number(session.proto)) return false;
    if (filter.policy && Number(filter.policy) !== Number(session.policyId)) return false;
    return true;
  }

  function ikeFilterMatches(filter, tunnel) {
    if (filter.remAddr4 && filter.remAddr4 !== tunnel.remoteGw) return false;
    if (filter.locAddr4 && filter.locAddr4 !== tunnel.localGw) return false;
    if (filter.name && filter.name.toLowerCase() !== tunnel.name.toLowerCase()) return false;
    return true;
  }

  function applyPipeFilter(lines, pipe) {
    if (!pipe || !pipe.term) return lines;
    const needle = pipe.caseInsensitive ? pipe.term.toLowerCase() : pipe.term;
    const matchesLine = (text) => {
      const hay = pipe.caseInsensitive ? text.toLowerCase() : text;
      return hay.includes(needle);
    };
    if (!pipe.contextBlock) {
      return lines.filter((line) => matchesLine(line.text));
    }
    const hasMatch = lines.some((line) => matchesLine(line.text));
    return hasMatch ? lines : [];
  }

  function parseSnifferArgs(argsList) {
    const intf = (argsList[0] || 'any').toLowerCase();
    const rawFilter = argsList[1] || 'none';
    const verbose = Number(argsList[2]) || 4;
    const count = argsList[3] !== undefined ? Number(argsList[3]) : 4;
    const tsFormat = argsList[4] || '';
    return { intf, filter: rawFilter.toLowerCase(), verbose, count, tsFormat };
  }

  function extractIpsFromLines(lines) {
    const found = new Set();
    (lines || []).forEach((entry) => {
      const text = typeof entry === 'string' ? entry : (entry.text || '');
      const matches = text.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) || [];
      matches.forEach((ip) => found.add(ip));
    });
    return found;
  }

  function snifferMatches(sniffer, capture) {
    if (sniffer.intf !== 'any' && !capture.interfaces.includes(sniffer.intf)) return false;
    if (!sniffer.filter || sniffer.filter === 'none') return true;
    const f = sniffer.filter;
    const packetIps = extractIpsFromLines(capture.linesVerbose4 || capture.linesVerbose1);
    const ips = f.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) || [];
    for (const ip of ips) {
      if (!packetIps.has(ip)) return false;
    }
    if (f.includes('icmp') && !capture.protocols.includes('icmp')) return false;
    if (f.includes('tcp') && !capture.protocols.includes('tcp')) return false;
    if (f.includes('udp') && !capture.protocols.includes('udp')) return false;
    const portMatch = f.match(/port\s+(\d+)/);
    if (portMatch && !capture.ports.includes(Number(portMatch[1]))) return false;
    return true;
  }

  const DIAGNOSTIC_ACTIONS = new Set([
    'sys.session.list',
    'router.table.all',
    'router.table.database',
    'router.table.details',
    'router.table.static',
    'router.table.connected',
    'router.kernel',
    'show.firewall.policy',
    'show.firewall.vip',
    'show.firewall.ippool',
    'show.router.static',
    'show.vpn.phase1',
    'show.vpn.phase2',
    'vpn.ike.gateway.list',
    'vpn.tunnel.list',
    'vpn.ike.status',
    'get.system.perf',
    'get.system.ha',
    'hardware.conserve',
    'sys.top',
    'debug.crashlog.read',
    'sys.ha.checksum',
    'sys.sdwan.health',
    'sys.sdwan.member',
    'sys.sdwan.service',
    'show.system.global',
    'show.system.ha',
    'show.system.sdwan',
    'show.firewall.sslssh',
    'show.user.ldap',
    'show.user.group',
    'show.webfilter.profile',
    'show.webfilter.urlfilter',
    'test.authserver.ldap',
    'firewall.auth.list',
    'exec.log.display',
    'vpn.ipsec.status',
    'vpn.ipsec.summary',
    'firewall.iprope.list',
    'firewall.ippool.list',
    'firewall.proute.list'
  ]);

  const lineText = (l) => (typeof l === 'string' ? l : l.text);
  const escapeRx = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  // One top-level `edit` block of a `show` listing, or null when the listing has no such entry.
  function pickEdit(spec, id) {
    if (!spec) return null;
    const rx = new RegExp(`^ {4}edit "?${escapeRx(id)}"?$`);
    const start = spec.lines.findIndex((l) => rx.test(lineText(l)));
    if (start < 0) return null;
    const end = spec.lines.findIndex((l, i) => i > start && lineText(l) === '    next');
    return { ...spec, lines: [spec.lines[0], ...spec.lines.slice(start, end + 1), spec.lines[spec.lines.length - 1]] };
  }

  // Object names, hosts or credentials typed after a command.
  function namedArgs(action, args) {
    const rest = (args.rest || []).slice();
    if (rest.length && ['name', 'status'].includes(rest[0].toLowerCase())) rest.shift();
    const filter = args.filter && !'physical'.startsWith(args.filter.toLowerCase()) ? args.filter : null;
    const values = action === 'test.authserver.ldap' ? (args.rest || []) : rest;
    return [args.name, args.group, args.target, filter, ...values].filter(Boolean);
  }

  // Whether a ticket's output answers for exactly these values. `scenario.outputArgs` pins them in full.
  function outputCovers(scenario, action, values, spec) {
    const pinned = (scenario.outputArgs || {})[action];
    if (pinned) return pinned.length === values.length && pinned.every((v, i) => v === values[i]);
    const text = spec.lines.map(lineText).join('\n');
    return values.every((v) => new RegExp(`(^|[^\\w.-])${escapeRx(v)}($|[^\\w.-])`, 'm').test(text));
  }

  function simConfirmProv(sourceUrl) {
    return makeProvenance('synthetic', sourceUrl || '', 'Simulator confirmation (real FortiOS prints no output for this command)');
  }

  function createSession(scenario, mode, options) {
    const cliTree = getCLITree();
    const activeMode = ['guided', 'solo', 'interview'].includes(mode) ? mode : 'guided';
    const opts = options || {};
    const startedAt = Date.now();
    // scenario.device is shared by reference with FGT_DEVICES: treat it as read-only.
    if (!scenario.device) { // R3: device models live in data/device-models.js, not in the scenario files
      const devices = getDevices();
      if (devices && devices[scenario.id]) scenario.device = devices[scenario.id];
    }

    const state = {
      status: 'active',
      mode: activeMode,
      scenarioId: scenario.id,
      blockCounter: 0,
      commandCount: 0,
      validCommandCount: 0,
      isDebugEnabled: false,
      isIkeDebugEnabled: false,
      flowTraceRemaining: 0,
      activeSniffer: null,
      showFunctionName: true,
      showIprope: false,
      showTimestamp: false,
      flowFilter: { addr: null, saddr: null, daddr: null, proto: null, port: null, sport: null, dport: null },
      ikeLogFilter: { remAddr4: null, locAddr4: null, name: null },
      sessionFilter: { src: null, dst: null, sport: null, dport: null, proto: null, policy: null },
      hasSetFilterBeforeEnable: false,
      hadUnfilteredDebugEnable: false,
      hasUsedDebug: false,
      hasUsedSessionFilter: false,
      hasGeneratedTraffic: false,
      hasDiagnosticOutput: false,
      hadDisruptiveSessionClear: false,
      interviewAssistNoticed: false,
      usedHints: [],
      lastHintCommandCount: -1,
      attempts: 0,
      canReveal: false,
      markedLineIds: [],
      history: [],
      canonicalHistory: [],
      unsimulatedCommands: new Set(),
      configDepth: 0,
      outputBlocks: [],
      lineIndex: {},
      sequenceDone: {
        filter: false,
        trace: false,
        enable: false,
        traffic: false,
        read: false,
        cleanup: false
      },
      lastSubmission: null,
      finishedAt: null,
      pausedSeconds: 0,
      timerLimitSeconds: opts.timerSeconds || 600
    };

    function addBlock({ command, kind, provenance, rawLines, selectable }) {
      state.blockCounter += 1;
      const blockId = `blk-${state.blockCounter}`;
      const isSelectable = Boolean(selectable);
      const lines = (rawLines || []).map((entry, idx) => {
        const lineId = `${blockId}-${idx}`;
        const text = typeof entry === 'string' ? entry : entry.text;
        const semanticKey = typeof entry === 'string' ? null : (entry.semanticKey || null);
        state.lineIndex[lineId] = {
          lineId,
          blockId,
          text,
          semanticKey,
          provenance: provenance || makeProvenance('synthetic')
        };
        return { lineId, text };
      });

      const block = {
        blockId,
        command: command || '',
        kind: kind || 'output',
        provenance: provenance || makeProvenance('synthetic'),
        lines,
        selectable: isSelectable,
        timestamp: nowClock()
      };
      state.outputBlocks.push(block);
      return block;
    }

    function hasDebugLeftOn() {
      return state.isDebugEnabled || state.flowTraceRemaining > 0 || state.isIkeDebugEnabled;
    }

    function checkCleanupSequence() {
      if (state.hasUsedDebug && !hasDebugLeftOn()) {
        state.sequenceDone.cleanup = true;
      }
    }

    function getSequenceProgress() {
      const order = [
        { id: 'filter', label: 'Filter' },
        { id: 'trace', label: 'Trace' },
        { id: 'enable', label: 'Enable' },
        { id: 'traffic', label: 'Traffic' },
        { id: 'read', label: 'Read' },
        { id: 'cleanup', label: 'Clean up' }
      ];
      let foundCurrent = false;
      const steps = order.map((step) => {
        if (state.sequenceDone[step.id]) {
          return { id: step.id, label: step.label, status: 'done' };
        }
        if (!foundCurrent) {
          foundCurrent = true;
          return { id: step.id, label: step.label, status: 'current' };
        }
        return { id: step.id, label: step.label, status: 'pending' };
      });
      return {
        visible: state.mode === 'guided' && scenario.debugSequence !== false,
        steps
      };
    }

    function getHintState() {
      const rungs = (scenario.hints || []).map((hint, idx) => {
        const rungNumber = idx + 1;
        const used = state.usedHints.includes(rungNumber);
        let locked = false;
        let lockReason = '';
        if (rungNumber > 1 && !state.usedHints.includes(rungNumber - 1)) {
          locked = true;
          lockReason = `Use Hint ${rungNumber - 1} first`;
        } else if (!used && rungNumber > 1 && state.validCommandCount <= state.lastHintCommandCount) {
          locked = true;
          lockReason = 'Run at least 1 valid command first';
        }
        return {
          rung: rungNumber,
          title: hint.title,
          locked,
          lockReason,
          used,
          text: used ? hint.text : null,
          costPoints: state.mode === 'solo' ? 1 : 0
        };
      });

      return {
        visible: state.mode !== 'interview',
        usedCount: state.usedHints.length,
        maxHints: rungs.length,
        rungs
      };
    }

    function useHint(rungNumber) {
      if (state.mode === 'interview') {
        return { ok: false, message: 'Hints are disabled in Interview mode.' };
      }
      const hintState = getHintState();
      const target = hintState.rungs.find((r) => r.rung === rungNumber);
      if (!target) return { ok: false, message: 'Invalid hint rung.' };
      if (target.used) return { ok: true, hint: scenario.hints[rungNumber - 1], hintState };
      if (target.locked) return { ok: false, message: target.lockReason };

      state.usedHints.push(rungNumber);
      state.lastHintCommandCount = state.validCommandCount;
      return { ok: true, hint: scenario.hints[rungNumber - 1], hintState: getHintState() };
    }

    function requestHelp(rawInput) {
      if (state.mode === 'interview') {
        const emitted = [];
        if (!state.interviewAssistNoticed) {
          state.interviewAssistNoticed = true;
          emitted.push(addBlock({
            command: rawInput,
            kind: 'system',
            provenance: makeProvenance('synthetic', '', 'Simulator mode rule'),
            rawLines: ['% Help and Tab completion are unavailable in Interview mode.'],
            selectable: false
          }));
        }
        return { allowed: false, options: [], blocks: emitted };
      }

      const help = cliTree.getHelp(rawInput);
      const lines = help.options.length
        ? help.options.map((opt) => `  ${opt.token.padEnd(20, ' ')} ${opt.desc}`)
        : ['  No matching commands at this position.'];
      const block = addBlock({
        command: `${rawInput.replace(/\?+$/, '').trim()} ?`.trim(),
        kind: 'help',
        provenance: makeProvenance('synthetic', '', 'Simulator help text'),
        rawLines: lines,
        selectable: false
      });
      return { allowed: true, options: help.options, blocks: [block] };
    }

    function requestTabComplete(rawInput) {
      if (state.mode === 'interview') {
        const emitted = [];
        if (!state.interviewAssistNoticed) {
          state.interviewAssistNoticed = true;
          emitted.push(addBlock({
            command: rawInput,
            kind: 'system',
            provenance: makeProvenance('synthetic', '', 'Simulator mode rule'),
            rawLines: ['% Help and Tab completion are unavailable in Interview mode.'],
            selectable: false
          }));
        }
        return { allowed: false, status: 'disabled', completed: rawInput, candidates: [], blocks: emitted };
      }
      const res = cliTree.autocomplete(rawInput);
      return { allowed: true, ...res, blocks: [] };
    }

    function emitScenarioOutput(commandText, outputSpec, pipe, actionName) {
      if (!outputSpec) {
        return addBlock({
          command: commandText,
          kind: 'system',
          provenance: makeProvenance('synthetic', '', `Command valid in FortiOS ${scenario.fortiosVersion}, not populated for this ticket`),
          rawLines: ['(no output simulated for this command in this ticket)'],
          selectable: false
        });
      }
      const normalizedLines = outputSpec.lines.map((line) => (
        typeof line === 'string' ? { text: line, semanticKey: null } : line
      ));
      const filtered = applyPipeFilter(normalizedLines, pipe);
      const finalLines = filtered.length ? filtered : [{ text: '(no lines matched grep filter)', semanticKey: null }];
      if (filtered.length > 0 && (!actionName || DIAGNOSTIC_ACTIONS.has(actionName))) {
        state.hasDiagnosticOutput = true;
        if (actionName === 'sys.session.list' || state.hasGeneratedTraffic) {
          state.sequenceDone.read = true;
        }
      }
      return addBlock({
        command: commandText,
        kind: 'output',
        provenance: makeProvenance(outputSpec.provenance, outputSpec.sourceUrl, outputSpec.note),
        rawLines: finalLines,
        selectable: filtered.length > 0
      });
    }

    function formatFlowLines(flowOutput) {
      const prefixTs = state.showTimestamp ? '2026-12-01 09:14:22 ' : '';
      return flowOutput.lines.map((entry) => {
        let text = entry.text;
        if (!state.showFunctionName) {
          text = text.replace(/\sfunc=[^\s]+\sline=\d+/, '');
        }
        return { text: `${prefixTs}${text}`, semanticKey: entry.semanticKey || null };
      });
    }

    // Hand-written outputs win; callers use this only when the hand output is absent.
    function renderedSpec(a, args) {
      const dr = getDeviceRender();
      const r = dr && dr.render(a, scenario.device, args);
      return r ? { provenance: r.provenance, sourceUrl: r.sourceUrl, note: r.note, lines: r.lines } : null;
    }

    function executeAction(parsed, rawInput) {
      const blocks = [];
      const a = parsed.action;
      const args = parsed.args || {};

      if (parsed.versionTip) {
        blocks.push(addBlock({
          command: rawInput,
          kind: 'coach',
          provenance: makeProvenance('docs', 'https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet'),
          rawLines: [parsed.versionTip],
          selectable: false
        }));
      }

      if (a === 'util.clear') {
        return { blocks, cleared: true };
      }

      if (a === 'debug.enable') {
        if (hasAnyFilterValue(state.flowFilter) || hasAnyFilterValue(state.ikeLogFilter)) {
          state.hasSetFilterBeforeEnable = true;
        } else {
          state.hadUnfilteredDebugEnable = true;
        }
        state.isDebugEnabled = true;
        state.hasUsedDebug = true;
        state.sequenceDone.enable = true;
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'),
          rawLines: ['Debug output enabled.'],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.disable') {
        state.isDebugEnabled = false;
        checkCleanupSequence();
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet'),
          rawLines: ['Debug output disabled. (Background debug flags stay armed until diagnose debug reset.)'],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.reset') {
        state.isDebugEnabled = false;
        state.isIkeDebugEnabled = false;
        state.flowTraceRemaining = 0;
        checkCleanupSequence();
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet'),
          rawLines: ['All active debug flags stopped and reset.'],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.console.timestamp.enable' || a === 'debug.console.timestamp.disable') {
        state.showTimestamp = a.endsWith('.enable');
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'),
          rawLines: [`Console timestamps ${state.showTimestamp ? 'enabled' : 'disabled'}.`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.flow.show.fn.enable' || a === 'debug.flow.show.fn.disable') {
        state.showFunctionName = a.endsWith('.enable');
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'),
          rawLines: [`Show function-name ${state.showFunctionName ? 'enabled' : 'disabled'}.`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.flow.show.iprope.enable' || a === 'debug.flow.show.iprope.disable') {
        state.showIprope = a.endsWith('.enable');
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://community.fortinet.com/fortigate-3/common-drop-reasons-when-using-diagnose-debug-flow-commands-for-troubleshooting-and-possible-solutions-92826'),
          rawLines: [`Show iprope ${state.showIprope ? 'enabled' : 'disabled'}.`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.flow.filter.clear') {
        Object.keys(state.flowFilter).forEach((k) => { state.flowFilter[k] = null; });
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'),
          rawLines: ['Flow filter cleared.'],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.flow.filter.show') {
        blocks.push(addBlock({
          command: rawInput,
          kind: 'output',
          provenance: makeProvenance('adapted', 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'),
          rawLines: formatFlowFilter(state.flowFilter),
          selectable: false
        }));
        return { blocks };
      }

      if (a.startsWith('debug.flow.filter.')) {
        const field = a.split('.').pop();
        const value = args.ip || args.proto || args.port;
        state.flowFilter[field] = value;
        state.sequenceDone.filter = true;
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'),
          rawLines: [`Flow filter set: ${field} = ${value}`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.flow.trace.start') {
        const count = Number(args.count) > 0 ? Number(args.count) : 10;
        state.flowTraceRemaining = count;
        state.hasUsedDebug = true;
        state.sequenceDone.trace = true;
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'),
          rawLines: [`Flow trace armed for next ${count} matching packet(s).`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.flow.trace.stop') {
        state.flowTraceRemaining = 0;
        checkCleanupSequence();
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow'),
          rawLines: ['Flow trace stopped.'],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'vpn.ike.logfilter.clear') {
        state.ikeLogFilter = { remAddr4: null, locAddr4: null, name: null };
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517'),
          rawLines: ['IKE log filter cleared.'],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'vpn.ike.logfilter.list') {
        blocks.push(addBlock({
          command: rawInput,
          kind: 'output',
          provenance: makeProvenance('synthetic', 'https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517'),
          rawLines: formatIkeFilter(state.ikeLogFilter),
          selectable: false
        }));
        return { blocks };
      }

      if (a.startsWith('vpn.ike.logfilter.')) {
        const key = a.split('.').pop();
        state.ikeLogFilter[key] = args.ip || args.tunnel;
        state.sequenceDone.filter = true;
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517'),
          rawLines: [`IKE log filter set: ${key} = ${state.ikeLogFilter[key]}`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'debug.app.ike') {
        const level = String(args.level || '');
        if (level === '0') {
          state.isIkeDebugEnabled = false;
          checkCleanupSequence();
          blocks.push(addBlock({
            command: rawInput,
            kind: 'system',
            provenance: simConfirmProv('https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517'),
            rawLines: ['IKE daemon debug disabled (level 0).'],
            selectable: false
          }));
          return { blocks };
        }
        state.isIkeDebugEnabled = true;
        state.hasUsedDebug = true;
        state.sequenceDone.trace = true;
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://community.fortinet.com/fortigate-3/troubleshooting-ipsec-site-to-site-tunnel-connectivity-97517'),
          rawLines: [`IKE daemon debug armed (level ${level}). Run 'diagnose debug enable' and generate VPN traffic.`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'sys.session.filter.clear') {
        Object.keys(state.sessionFilter).forEach((k) => { state.sessionFilter[k] = null; });
        if (state.hasUsedSessionFilter && !hasDebugLeftOn()) {
          state.sequenceDone.cleanup = true;
        }
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621'),
          rawLines: ['Session filter cleared.'],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'sys.session.filter.show') {
        blocks.push(addBlock({
          command: rawInput,
          kind: 'output',
          provenance: makeProvenance('adapted', 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621'),
          rawLines: formatSessionFilter(state.sessionFilter),
          selectable: false
        }));
        return { blocks };
      }

      if (a.startsWith('sys.session.filter.')) {
        const field = a.split('.').pop();
        state.sessionFilter[field] = args.ip || args.port || args.proto || args.id;
        state.hasUsedSessionFilter = true;
        state.sequenceDone.filter = true;
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621'),
          rawLines: [`Session filter set: ${field} = ${state.sessionFilter[field]}`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'sys.session.list') {
        const sessions = scenario.sessions || [];
        const matched = sessions.filter((s) => sessionFilterMatches(state.sessionFilter, s));
        if (!matched.length) {
          blocks.push(addBlock({
            command: rawInput,
            kind: 'output',
            provenance: makeProvenance('adapted', 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621'),
            rawLines: ['total session 0'],
            selectable: false
          }));
          return { blocks };
        }
        const allLines = [];
        matched.forEach((s) => {
          s.lines.forEach((line) => allLines.push(line));
        });
        allLines.push({ text: `total session ${matched.length}`, semanticKey: null });
        const outputSpec = {
          provenance: matched[0].provenance || 'adapted',
          sourceUrl: matched[0].sourceUrl || 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621',
          lines: allLines
        };
        blocks.push(emitScenarioOutput(rawInput, outputSpec, parsed.pipe, 'sys.session.list'));
        return { blocks };
      }

      if (a === 'sys.session.clear') {
        if (!hasAnyFilterValue(state.sessionFilter)) {
          state.hadDisruptiveSessionClear = true;
          blocks.push(addBlock({
            command: rawInput,
            kind: 'warning',
            provenance: makeProvenance('synthetic', 'https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621', 'Simulator safety warning based on Fortinet KB 98621'),
            rawLines: ['WARNING (Production Safety): diagnose sys session clear was run with NO session filter. On a real FortiGate this drops ALL active sessions including your SSH session.'],
            selectable: false
          }));
          return { blocks };
        }
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://community.fortinet.com/fortigate-3/troubleshooting-tip-fortigate-session-table-information-98621'),
          rawLines: ['Filtered sessions cleared.'],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'sniffer.packet') {
        const sniffer = parseSnifferArgs(args.snifferArgs || []);
        const badHost = sniffer.filter.split(/\s+/).map((t, i, all) => (all[i - 1] === 'host' ? t : null))
          .find((t) => t !== null && (/^(undefined|null|nan|true|false)$/.test(t)
            || !/^(?:\d{1,3}(?:\.\d{1,3}){3}|[a-z][a-z0-9-]*(?:\.[a-z0-9-]+)*)$/.test(t)
            || (/^\d/.test(t) && t.split('.').some((o) => Number(o) > 255))));
        if (badHost !== undefined || /(?:^|\s)host$/.test(sniffer.filter)) {
          return {
            ok: false,
            blocks: [addBlock({
              command: rawInput,
              kind: 'error',
              provenance: makeProvenance('synthetic', '', 'Simulator error message'),
              rawLines: [`error: Invalid host ${badHost ? `'${badHost}'` : '(missing)'} in sniffer filter. Expected an IPv4 address or hostname.`],
              selectable: false
            })]
          };
        }
        state.activeSniffer = sniffer;
        const header = [
          { text: `interfaces=[${sniffer.intf}]`, semanticKey: null },
          { text: `filters=[${sniffer.filter}]`, semanticKey: null }
        ];
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: simConfirmProv('https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/680228/performing-a-sniffer-trace-or-packet-capture'),
          rawLines: header.concat([{ text: 'Sniffer armed. Click "Generate traffic" to capture packets, or press Ctrl+C to stop.', semanticKey: null }]),
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'show.firewall.policy' && args.id) {
        const specific = scenario.outputs[`show.firewall.policy.${args.id}`] || pickEdit(scenario.outputs[a], args.id) || renderedSpec(a, args);
        if (specific) {
          blocks.push(emitScenarioOutput(rawInput, specific, parsed.pipe, a));
          return { blocks };
        }
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: makeProvenance('synthetic', '', 'Target ID not configured in this ticket'),
          rawLines: [`(no firewall policy ${args.id} simulated in this ticket)`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'router.table.details' && args.ip) {
        const specific = scenario.outputs[`router.table.details.${args.ip}`] || renderedSpec(a, args);
        if (specific) {
          blocks.push(emitScenarioOutput(rawInput, specific, parsed.pipe, a));
          return { blocks };
        }
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: makeProvenance('synthetic', '', 'Target IP not simulated in this ticket'),
          rawLines: [`(no routing-table details simulated for ${args.ip} in this ticket)`],
          selectable: false
        }));
        return { blocks };
      }

      if (a === 'exec.ping' && args.target) {
        const specific = scenario.outputs[`exec.ping.${args.target}`] || renderedSpec(a, args);
        if (specific) {
          blocks.push(emitScenarioOutput(rawInput, specific, parsed.pipe, a));
          return { blocks };
        }
        blocks.push(addBlock({
          command: rawInput,
          kind: 'system',
          provenance: makeProvenance('synthetic', '', 'Target host not simulated in this ticket'),
          rawLines: [`(ping to ${args.target} is not simulated in this ticket)`],
          selectable: false
        }));
        return { blocks };
      }

      let spec = scenario.outputs[a];
      const values = namedArgs(a, args);
      if (spec && values.length) {
        if (a.startsWith('show.')) spec = pickEdit(spec, values[0]);
        else if (!outputCovers(scenario, a, values, spec)) spec = null;
        if (!spec) spec = renderedSpec(a, args);
        if (!spec) {
          blocks.push(addBlock({
            command: rawInput,
            kind: 'system',
            provenance: makeProvenance('synthetic', '', 'Target not simulated in this ticket'),
            rawLines: [`(no output simulated for '${values.join(' ')}' in this ticket)`],
            selectable: false
          }));
          return { blocks };
        }
      }
      blocks.push(emitScenarioOutput(rawInput, spec || renderedSpec(a, args), parsed.pipe, a));
      return { blocks };
    }

    function explainNoConfigMode(command, opensConfig) {
      if (opensConfig) state.configDepth += 1;
      else if (/^(end|abort)\b/i.test(command)) state.configDepth -= 1;
      const block = addBlock({
        command,
        kind: 'system',
        provenance: makeProvenance('synthetic', '', 'Simulator limit'),
        rawLines: ['(Config mode is not simulated in tickets yet. Use Labs to change settings.)'],
        selectable: false
      });
      return { ok: true, blocks: [block], status: 'ok' };
    }

    function runCommand(rawInput) {
      const trimmed = (rawInput || '').trim();
      if (!trimmed) return { ok: true, blocks: [], status: 'empty' };

      if (trimmed.endsWith('?')) {
        const helpResult = requestHelp(trimmed);
        return { ok: helpResult.allowed, blocks: helpResult.blocks, status: 'help' };
      }

      state.history.push(trimmed);
      state.commandCount += 1;

      const parsed = cliTree.parseCommand(trimmed);
      const opensConfig = parsed.action === 'doc' && parsed.canonical.startsWith('config ');
      if (opensConfig || (state.configDepth && /^(edit|set|unset|append|delete|purge|move|next|end|abort)\b/i.test(trimmed))) {
        return explainNoConfigMode(trimmed, opensConfig);
      }
      if (parsed.status === 'ambiguous') {
        const detail = state.mode === 'interview'
          ? 'error: Ambiguous command.'
          : `error: Ambiguous command '${parsed.token}' -> ${parsed.candidates.join(', ')}`;
        const block = addBlock({
          command: trimmed,
          kind: 'error',
          provenance: makeProvenance('synthetic', '', 'Simulator error message'),
          rawLines: [detail],
          selectable: false
        });
        return { ok: false, blocks: [block], status: 'ambiguous' };
      }

      if (parsed.status === 'version-error') {
        const block = addBlock({
          command: trimmed,
          kind: 'error',
          provenance: makeProvenance('docs', 'https://docs.fortinet.com/document/fortigate/7.4.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet'),
          rawLines: [`error: ${parsed.message}`],
          selectable: false
        });
        return { ok: false, blocks: [block], status: 'version-error' };
      }

      if (parsed.status === 'unknown' || parsed.status === 'invalid-arg') {
        const block = addBlock({
          command: trimmed,
          kind: 'error',
          provenance: makeProvenance('synthetic', '', 'Simulator error message'),
          rawLines: [`error: ${parsed.message}`],
          selectable: false
        });
        return { ok: false, blocks: [block], status: parsed.status };
      }

      if (parsed.status === 'incomplete') {
        const hint = state.mode === 'interview'
          ? 'error: Incomplete command.'
          : `error: Incomplete command after '${parsed.resolvedPrefix}'. Expected: ${parsed.expected}`;
        const block = addBlock({
          command: trimmed,
          kind: 'error',
          provenance: makeProvenance('synthetic', '', 'Simulator error message'),
          rawLines: [hint],
          selectable: false
        });
        return { ok: false, blocks: [block], status: 'incomplete' };
      }

      state.validCommandCount += 1;
      state.canonicalHistory.push(cliTree.normalizeCommand(trimmed));
      if (parsed.action === 'doc') state.unsimulatedCommands.add(cliTree.normalizeCommand(trimmed));
      const exec = executeAction(parsed, trimmed);
      return {
        ok: true,
        blocks: exec.blocks,
        cleared: Boolean(exec.cleared),
        status: 'ok',
        action: parsed.action
      };
    }

    function generateTraffic(trafficId) {
      const traffic = (scenario.traffic || []).find((t) => t.id === trafficId) || (scenario.traffic || [])[0];
      if (!traffic) return { ok: false, blocks: [], message: 'No traffic generator defined.' };

      state.hasGeneratedTraffic = true;
      state.sequenceDone.traffic = true;
      const blocks = [];

      let producedDebug = false;
      let emittedCoach = false;

      if (state.activeSniffer) {
        const sniffer = state.activeSniffer;
        const captures = scenario.snifferCaptures || [];
        const matched = captures.find((cap) => snifferMatches(sniffer, cap));
        if (matched) {
          const packetLines = sniffer.verbose >= 4 ? matched.linesVerbose4 : matched.linesVerbose1;
          const limit = sniffer.count > 0 ? sniffer.count : packetLines.length;
          producedDebug = true;
          state.hasDiagnosticOutput = true;
          state.sequenceDone.read = true;
          blocks.push(addBlock({
            command: `Sniffer capture: ${traffic.label}`,
            kind: 'output',
            provenance: makeProvenance(matched.provenance || 'adapted', matched.sourceUrl || 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/680228/performing-a-sniffer-trace-or-packet-capture'),
            rawLines: packetLines.slice(0, limit),
            selectable: true
          }));
        } else {
          blocks.push(addBlock({
            command: `Sniffer capture: ${traffic.label}`,
            kind: 'output',
            provenance: makeProvenance('synthetic', 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/680228/performing-a-sniffer-trace-or-packet-capture', 'No packets matched the active sniffer filter'),
            rawLines: ['0 packets received by filter'],
            selectable: false
          }));
          emittedCoach = true;
        }
      }

      if (state.isDebugEnabled && state.flowTraceRemaining > 0 && traffic.flowOutput) {
        if (flowFilterMatchesPacket(state.flowFilter, traffic.packet)) {
          if (!hasAnyFilterValue(state.flowFilter) && state.mode === 'guided') {
            blocks.push(addBlock({
              command: `Traffic generated: ${traffic.label}`,
              kind: 'warning',
              provenance: makeProvenance('synthetic', 'https://docs.fortinet.com/document/fortigate/7.4.0/administration-guide/54688/debugging-the-packet-flow', 'Guided production safety warning'),
              rawLines: ['Warning (Real FortiOS behavior): Flow trace printed with NO filter set. On a busy production FortiGate this floods the console — always set diagnose debug flow filter first.'],
              selectable: false
            }));
          }
          state.flowTraceRemaining = Math.max(0, state.flowTraceRemaining - 1);
          producedDebug = true;
          state.hasDiagnosticOutput = true;
          state.sequenceDone.read = true;
          blocks.push(addBlock({
            command: `Traffic generated: ${traffic.label}`,
            kind: 'output',
            provenance: makeProvenance(traffic.flowOutput.provenance, traffic.flowOutput.sourceUrl, traffic.flowOutput.note),
            rawLines: formatFlowLines(traffic.flowOutput),
            selectable: true
          }));
        } else if (state.mode === 'guided') {
          emittedCoach = true;
          blocks.push(addBlock({
            command: `Traffic generated: ${traffic.label}`,
            kind: 'coach',
            provenance: makeProvenance('synthetic', '', 'Guided mode coach note'),
            rawLines: [`Traffic sent (${traffic.packet.src} -> ${traffic.packet.dst}), but no flow trace printed because your active flow filter does not match this flow. Run 'diagnose debug flow filter' to check it.`],
            selectable: false
          }));
        }
      }

      if (state.isDebugEnabled && state.isIkeDebugEnabled && traffic.ikeOutput) {
        const tunnelMeta = scenario.ikeTunnelMeta || { remoteGw: '', localGw: '', name: '' };
        if (ikeFilterMatches(state.ikeLogFilter, tunnelMeta)) {
          producedDebug = true;
          state.hasDiagnosticOutput = true;
          state.sequenceDone.read = true;
          blocks.push(addBlock({
            command: `IKE negotiation triggered: ${traffic.label}`,
            kind: 'output',
            provenance: makeProvenance(traffic.ikeOutput.provenance, traffic.ikeOutput.sourceUrl, traffic.ikeOutput.note),
            rawLines: traffic.ikeOutput.lines,
            selectable: true
          }));
        } else if (state.mode === 'guided') {
          emittedCoach = true;
          blocks.push(addBlock({
            command: `Traffic generated: ${traffic.label}`,
            kind: 'coach',
            provenance: makeProvenance('synthetic', '', 'Guided mode coach note'),
            rawLines: ['IKE negotiation triggered, but your active IKE log filter did not match the peer gateway or tunnel name.'],
            selectable: false
          }));
        }
      }

      if (!producedDebug && !emittedCoach && state.mode === 'guided') {
        const reasons = [];
        if (!state.isDebugEnabled) reasons.push("'diagnose debug enable' has not been run");
        if (state.flowTraceRemaining <= 0 && !state.isIkeDebugEnabled && !state.activeSniffer) {
          reasons.push("no trace, sniffer, or daemon debug is armed ('diagnose debug flow trace start 10', 'diagnose sniffer packet ...', or 'diagnose debug application ike -1')");
        }
        if (!reasons.length) reasons.push('this ticket simulates no trace output for this traffic');
        blocks.push(addBlock({
          command: `Traffic generated: ${traffic.label}`,
          kind: 'coach',
          provenance: makeProvenance('synthetic', '', 'Guided mode coach note'),
          rawLines: [`Traffic sent (${traffic.label}), but terminal printed nothing because ${reasons.join(' and ')}.`],
          selectable: false
        }));
      }

      return { ok: true, blocks, trafficSent: true, producedDebug };
    }

    function stopStream() {
      state.flowTraceRemaining = 0;
      state.activeSniffer = null;
      const block = addBlock({
        command: '^C',
        kind: 'system',
        provenance: makeProvenance('synthetic', '', 'Interrupt signal'),
        rawLines: ['^C'],
        selectable: false
      });
      return { ok: true, blocks: [block] };
    }

    function toggleMarkLine(lineId) {
      if (!state.lineIndex[lineId]) return { ok: false, markedLineIds: [...state.markedLineIds], message: 'Unknown line.' };
      const idx = state.markedLineIds.indexOf(lineId);
      if (idx >= 0) {
        state.markedLineIds.splice(idx, 1);
        return { ok: true, markedLineIds: [...state.markedLineIds], message: '' };
      }
      if (state.markedLineIds.length >= MAX_MARKED_LINES) {
        return { ok: false, markedLineIds: [...state.markedLineIds], message: `Unmark a line first (max ${MAX_MARKED_LINES}).` };
      }
      state.markedLineIds.push(lineId);
      return { ok: true, markedLineIds: [...state.markedLineIds], message: '' };
    }

    function clearMarks() {
      state.markedLineIds = [];
      return { ok: true, markedLineIds: [] };
    }

    function getDecodeAccess() {
      if (state.mode === 'interview') {
        const unlocked = state.status !== 'active';
        return {
          visible: false,
          unlocked,
          reason: unlocked ? 'Available in Debrief.' : 'Decode is disabled during Interview mode.'
        };
      }
      if (state.mode === 'solo') {
        const unlocked = state.attempts > 0 || state.status !== 'active';
        return {
          visible: true,
          unlocked,
          reason: unlocked ? '' : 'Locked in Solo mode until your first Confirm attempt.'
        };
      }
      const unlocked = state.hasDiagnosticOutput || state.status !== 'active';
      return {
        visible: true,
        unlocked,
        reason: unlocked ? '' : 'Run a diagnostic command or generate traced traffic to unlock field decode.'
      };
    }

    function decodeLine(lineId) {
      const access = getDecodeAccess();
      if (!access.unlocked) {
        return { unlocked: false, reason: access.reason };
      }
      const meta = state.lineIndex[lineId];
      if (!meta) return { unlocked: true, found: false, text: '', explanation: 'Select an output line to decode its fields.' };

      const decodeEntry = meta.semanticKey ? (scenario.decodes || {})[meta.semanticKey] : null;
      const isSolvedOrDone = state.status !== 'active';
      if (!decodeEntry) {
        return {
          unlocked: true,
          found: false,
          lineId,
          text: meta.text,
          provenance: meta.provenance,
          explanation: 'Standard FortiOS output line. Look for route, policy, NAT, session state, or drop messages.'
        };
      }
      return {
        unlocked: true,
        found: true,
        lineId,
        text: meta.text,
        provenance: meta.provenance,
        explanation: isSolvedOrDone ? decodeEntry.postCommit : decodeEntry.preCommit,
        normalLooksLike: isSolvedOrDone ? (decodeEntry.normalLooksLike || '') : ''
      };
    }

    function canConfirm(category, explanation) {
      if (state.status !== 'active') return { allowed: false, reason: 'Run already finished.' };
      if (!state.markedLineIds.length) return { allowed: false, reason: 'Mark at least 1 output line first.' };
      if (!category) return { allowed: false, reason: 'Choose a root-cause category.' };
      if (state.mode === 'interview' && countWords(explanation) < MIN_INTERVIEW_WORDS) {
        return {
          allowed: false,
          reason: `Write at least ${MIN_INTERVIEW_WORDS} words explaining how you found the cause and how to fix it (${countWords(explanation)}/${MIN_INTERVIEW_WORDS}).`
        };
      }
      return { allowed: true, reason: '' };
    }

    function computeMissedCommands() {
      // A command with no simulated output must not satisfy a step by substring (start6 vs start).
      const ran = state.canonicalHistory.filter((cmd) => !state.unsimulatedCommands.has(cmd)).join('\n').toLowerCase();
      return (scenario.expectedSequence || [])
        .filter((step) => !step.optional)
        .filter((step) => {
          const matched = step.matchAll
            ? step.matchPatterns.every((pat) => ran.includes(pat.toLowerCase()))
            : step.matchPatterns.some((pat) => ran.includes(pat.toLowerCase()));
          return !matched;
        })
        .map((step) => ({ command: step.command, why: step.why, category: scenario.category }));
    }

    function buildDebrief() {
      const elapsedSeconds = Math.max(1, Math.round(((state.finishedAt || Date.now()) - startedAt) / 1000) - state.pausedSeconds);
      const isCleanupClean = !hasDebugLeftOn() && !state.hadDisruptiveSessionClear;
      const rootLineIds = [];
      const keyLineIds = [];
      const rootKeys = scenario.rootCause.semanticKeys || [];
      const keyKeys = scenario.keyLineSemanticKeys || [];

      Object.values(state.lineIndex).forEach((entry) => {
        if (entry.semanticKey && rootKeys.includes(entry.semanticKey)) rootLineIds.push(entry.lineId);
        else if (entry.semanticKey && keyKeys.includes(entry.semanticKey)) keyLineIds.push(entry.lineId);
      });

      const missedCommands = computeMissedCommands();
      const rubric = [
        {
          id: 'root-cause',
          label: 'Correct root-cause category & line',
          met: state.status === 'solved',
          reason: state.status === 'solved' ? 'Matched root cause.' : 'Did not confirm the exact root-cause line and category.'
        },
        {
          id: 'no-reveal',
          label: 'Diagnosed without reveal',
          met: state.status === 'solved',
          reason: state.status === 'revealed' ? 'Reveal was used.' : (state.status === 'solved' ? 'Solved independently.' : 'Incorrect submission.')
        },
        {
          id: 'filter-order',
          label: 'Set filter before enabling debug',
          // na is not a failure: met stays true so storage's filterBeforeEnable is unchanged.
          met: !state.hadUnfilteredDebugEnable && (!state.hasUsedDebug || state.hasSetFilterBeforeEnable),
          status: !state.hasUsedDebug && !state.hadUnfilteredDebugEnable ? 'na'
            : (!state.hadUnfilteredDebugEnable && state.hasSetFilterBeforeEnable ? 'met' : 'missed'),
          reason: !state.hasUsedDebug && !state.hadUnfilteredDebugEnable
            ? 'Debug was never enabled in this run.'
            : (!state.hadUnfilteredDebugEnable && state.hasSetFilterBeforeEnable
              ? 'Filtered traffic before enabling console debug.'
              : 'Enabled debug before applying a filter (risks console flood on a busy unit).')
        },
        {
          id: 'cleanup',
          label: 'Cleanup & production safety',
          met: isCleanupClean,
          reason: state.hadDisruptiveSessionClear
            ? 'Ran diagnose sys session clear without a filter (disruptive).'
            : (hasDebugLeftOn()
              ? 'Debug still enabled/armed at Confirm. Run diagnose debug disable & diagnose debug reset.'
              : 'Debug cleanly stopped and no unsafe commands run.')
        }
      ];

      if (state.mode !== 'interview') {
        rubric.push({
          id: 'hints',
          label: state.mode === 'solo' ? 'No hints used (Solo)' : 'Used <= 1 hint',
          met: state.mode === 'solo' ? state.usedHints.length === 0 : state.usedHints.length <= 1,
          reason: `${state.usedHints.length} of ${(scenario.hints || []).length} hints used.`
        });
      }

      rubric.forEach((r) => { if (!r.status) r.status = r.met ? 'met' : 'missed'; });

      const keyDecodes = Object.entries(scenario.decodes || {}).map(([semanticKey, info]) => ({
        semanticKey,
        sampleLine: info.sampleLine,
        meaning: info.postCommit,
        normalLooksLike: info.normalLooksLike || '',
        provenance: makeProvenance(info.provenance, info.sourceUrl)
      }));

      return {
        scenarioId: scenario.id,
        ticketCode: scenario.ticketCode,
        title: scenario.title,
        mode: state.mode,
        status: state.status,
        elapsedSeconds,
        pausedSeconds: state.pausedSeconds,
        attempts: state.attempts,
        hintsUsed: state.usedHints.length,
        hasDebugLeftOn: hasDebugLeftOn(),
        cleanupCommandHint: CLEANUP_HINT_CMD,
        rootCause: {
          category: scenario.rootCause.category,
          summary: scenario.rootCause.summary,
          fix: scenario.rootCause.fix,
          provenance: makeProvenance(scenario.rootCause.provenance, scenario.rootCause.sourceUrl)
        },
        pipeline: scenario.pipeline,
        rootLineIds,
        keyLineIds,
        userCommands: [...state.canonicalHistory],
        expectedSequence: scenario.expectedSequence,
        missedCommands,
        rubric,
        keyDecodes,
        interview: {
          userExplanation: state.lastSubmission ? state.lastSubmission.explanation : '',
          modelAnswer: scenario.interview.modelAnswer,
          selfCheckPoints: scenario.interview.selfCheckPoints,
          followUps: scenario.interview.followUps
        }
      };
    }

    function confirmDiagnosis({ category, explanation, isTimeoutSubmission }) {
      if (state.status !== 'active') {
        return { ok: false, outcome: state.status, message: 'Run already finished.' };
      }
      const check = isTimeoutSubmission
        ? { allowed: true, reason: '' }
        : canConfirm(category, explanation);
      if (!check.allowed) {
        return { ok: false, outcome: 'invalid', message: check.reason };
      }

      state.attempts += 1;
      state.lastSubmission = {
        category: category || '',
        explanation: (explanation || '').trim(),
        markedLineIds: [...state.markedLineIds]
      };

      const rootKeys = scenario.rootCause.semanticKeys || [];
      const markedEntries = state.markedLineIds.map((id) => state.lineIndex[id]).filter(Boolean);
      const hasCorrectLine = markedEntries.some((entry) => entry.semanticKey && rootKeys.includes(entry.semanticKey));
      const hasCorrectCategory = category === scenario.rootCause.category;

      if (hasCorrectLine && hasCorrectCategory) {
        state.status = 'solved';
        state.finishedAt = Date.now();
        return {
          ok: true,
          outcome: 'solved',
          message: 'Correct diagnosis.',
          debrief: buildDebrief()
        };
      }

      if (state.mode === 'interview') {
        state.status = isTimeoutSubmission ? 'time-expired' : 'incorrect';
        state.finishedAt = Date.now();
        return {
          ok: true,
          outcome: state.status,
          message: isTimeoutSubmission ? 'Time expired.' : 'Incorrect diagnosis. Review the model answer in Debrief.',
          debrief: buildDebrief()
        };
      }

      if (state.attempts >= MAX_ATTEMPTS) {
        state.canReveal = true;
      }

      let feedback = 'Not the root cause.';
      if (state.mode === 'guided' || (state.mode === 'solo' && state.attempts === 1)) {
        if (hasCorrectLine && !hasCorrectCategory) {
          feedback = 'You marked a revealing output line, but the root-cause category does not match what that line is reporting. Re-read the message carefully.';
        } else {
          const firstWrong = markedEntries[0];
          const wrongDecode = firstWrong && firstWrong.semanticKey ? (scenario.decodes || {})[firstWrong.semanticKey] : null;
          feedback = wrongDecode && wrongDecode.wrongSelectionHint
            ? wrongDecode.wrongSelectionHint
            : 'That line is not the smoking-gun failure line. Keep tracing until you see where the packet is dropped or mis-translated.';
        }
      }

      return {
        ok: true,
        outcome: 'wrong',
        attempts: state.attempts,
        maxAttempts: MAX_ATTEMPTS,
        canReveal: state.canReveal,
        message: feedback
      };
    }

    function revealAndDebrief() {
      if (state.mode === 'interview' || !state.canReveal) {
        return { ok: false, message: 'Reveal is only available after 3 wrong confirms in Guided or Solo mode.' };
      }
      state.status = 'revealed';
      state.finishedAt = Date.now();
      return { ok: true, outcome: 'revealed', debrief: buildDebrief() };
    }

    function abandonRun() {
      if (state.status !== 'active') {
        return { ok: false, outcome: state.status, message: 'Run already finished.', debrief: buildDebrief() };
      }
      state.status = 'abandoned';
      state.finishedAt = Date.now();
      return { ok: true, outcome: 'abandoned', debrief: buildDebrief() };
    }

    function addPausedSeconds(seconds) {
      if (Number(seconds) > 0) state.pausedSeconds += Number(seconds);
    }

    function getState() {
      return {
        status: state.status,
        mode: state.mode,
        scenarioId: state.scenarioId,
        prompt: scenario.prompt || 'FGT-LAB # ',
        attempts: state.attempts,
        maxAttempts: MAX_ATTEMPTS,
        canReveal: state.canReveal,
        markedLineIds: [...state.markedLineIds],
        maxMarkedLines: MAX_MARKED_LINES,
        hasDebugLeftOn: hasDebugLeftOn(),
        cleanupCommandHint: CLEANUP_HINT_CMD,
        isDebugEnabled: state.isDebugEnabled,
        flowTraceRemaining: state.flowTraceRemaining,
        isIkeDebugEnabled: state.isIkeDebugEnabled,
        decodeAccess: getDecodeAccess(),
        sequence: getSequenceProgress(),
        hints: getHintState(),
        history: [...state.history],
        outputBlocks: state.outputBlocks.map((b) => ({ ...b, lines: b.lines.map((l) => ({ ...l })) }))
      };
    }

    return {
      runCommand,
      generateTraffic,
      stopStream,
      requestHelp,
      requestTabComplete,
      toggleMarkLine,
      clearMarks,
      useHint,
      decodeLine,
      canConfirm,
      confirmDiagnosis,
      revealAndDebrief,
      abandonRun,
      addPausedSeconds,
      getDebrief: () => (state.status === 'active' ? null : buildDebrief()),
      getState
    };
  }

  const CLIEngine = {
    ROOT_CAUSE_CATEGORIES,
    PROVENANCE_LABELS,
    MAX_MARKED_LINES,
    MAX_ATTEMPTS,
    MIN_INTERVIEW_WORDS,
    createSession
  };

  root.FGTLab = root.FGTLab || {};
  root.FGTLab.CLIEngine = CLIEngine;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CLIEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
