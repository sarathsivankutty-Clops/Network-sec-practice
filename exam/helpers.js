/* Compact authoring helpers for the question bank. Each group shares a blueprint task and a source page.
   For single and multiple choice the correct options are listed apart; the engine shuffles them. */
(function (root) {
  'use strict';

  const DOCS = 'https://docs.fortinet.com/document/';
  const url = (path) => (path.startsWith('http') ? path : DOCS + path);
  const S = (prompt, correct, wrong, explanation) => ({ type: 'single', prompt, answer: [correct], wrong, explanation });
  const M = (prompt, correct, wrong, explanation) => ({ type: 'multiple', prompt, answer: correct, wrong, explanation });
  const X = (prompt, pairs, explanation) => ({ type: 'matching', prompt, pairs, explanation });
  const O = (prompt, items, explanation) => ({ type: 'ordering', prompt, items, explanation });

  // Ids come from the prompt so saved results stay attached when questions are added or moved.
  const hash = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7).toString(36);

  function addGroup(domain, prefix, task, source, questions) {
    questions.forEach((q) => root.FGT_EXAM.push({ id: `${prefix}-${hash(q.prompt)}`, domain, task, sourceUrl: url(source), ...q }));
  }

  root.FGT_EXAM = root.FGT_EXAM || [];
  const api = { S, M, X, O, addGroup, bank: root.FGT_EXAM };
  root.FGT_EXAM_TOOLS = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
