(function (root) {
  'use strict';

  // Expands a compact ticket spec into the scenario shape in docs/ui-contract.md.
  const DOCS = 'https://docs.fortinet.com/document/fortigate/8.0.2/administration-guide/';
  const SHEET = 'https://docs.fortinet.com/document/fortigate/8.0.0/cli-troubleshooting-cheat-sheet/420966/cli-troubleshooting-cheat-sheet';

  const line = (l) => (Array.isArray(l) ? { text: l[0], semanticKey: l[1] } : l);
  const out = (provenance, sourceUrl, lines, note) => ({ provenance, sourceUrl, note, lines: lines.map(line) });

  function ticket(spec) {
    const outputs = spec.outputs;
    const decodes = {};
    Object.keys(spec.decodes).forEach((key) => {
      const [sampleLine, preCommit, postCommit, normalLooksLike, provenance, sourceUrl, wrongSelectionHint] = spec.decodes[key];
      decodes[key] = { sampleLine, preCommit, postCommit, normalLooksLike, provenance, sourceUrl: sourceUrl || '', wrongSelectionHint };
    });
    const nodes = spec.nodes.map(([id, label, role, ip, sublabel]) => ({ id, label, role, ip, sublabel }));
    const scenario = Object.assign({}, spec, {
      fortiosVersion: '8.0',
      outputs,
      decodes,
      topology: { nodes, links: spec.links.map((label, i) => ({ from: nodes[i].id, to: nodes[i + 1].id, label })) },
      sessions: spec.sessions || [],
      snifferCaptures: spec.snifferCaptures || [],
      debugSequence: Boolean(spec.debugSequence),
      pipeline: {
        type: spec.pipelineType,
        failingHopId: spec.failingHopId,
        dropStage: spec.stages.find((s) => s[2] === 'drop' || s[2] === 'fault')[0],
        stages: spec.stages.map(([id, label, status, detail]) => ({
          id, label, status, detail, statusLabel: status === 'drop' ? 'DROP' : (status === 'fault' ? 'WRONG RESULT' : undefined)
        }))
      },
      hints: ['Where to look', 'Which command', 'Which line'].map((title, i) => ({ title, text: spec.hints[i] })),
      expectedSequence: spec.steps.map(([command, why]) => ({ command, matchPatterns: [command], why }))
    });
    ['nodes', 'links', 'stages', 'steps', 'pipelineType', 'failingHopId'].forEach((k) => delete scenario[k]);
    root.FGT_SCENARIOS = root.FGT_SCENARIOS || [];
    root.FGT_SCENARIOS.push(scenario);
    return scenario;
  }

  const api = { ticket, out, DOCS, SHEET };
  root.FGT_TICKETS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
