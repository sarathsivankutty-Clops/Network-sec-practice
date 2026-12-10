(function (root) {
  'use strict';

  const STORAGE_KEY = 'fgt_lab_state_v1';
  const EXPORT_REMINDER_INTERVAL = 5;
  const LEITNER_DAYS = { 1: 0, 2: 2, 3: 4, 4: 7, 5: 14 };

  function defaultData() {
    return {
      version: 1,
      settings: {
        interviewTimerMinutes: 10,
        requireGuidedBeforeInterview: false,
        terminalFontSize: 13,
        terminalWrap: true,
        reducedMotion: false,
        orientationDismissed: false,
        examThreshold: 70,
        bottomPanelHeight: 220
      },
      runs: [],
      missedCommands: {},
      quizBoxes: {},
      labResults: {},
      examResults: [],
      lastExportedRunCount: 0
    };
  }

  function getBrowserLocalStorage() {
    try {
      return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
    } catch (_err) {
      return null;
    }
  }

  function createStorage(backingStore) {
    const store = backingStore !== undefined ? backingStore : getBrowserLocalStorage();

    let storageStatus = 'ok';
    let rawCorruptData = null;
    let hasPersisted = false;
    let data = defaultData();

    function load() {
      if (!store) {
        storageStatus = 'unavailable';
        return;
      }
      try {
        const testKey = '__fgt_lab_test__';
        store.setItem(testKey, '1');
        store.removeItem(testKey);
      } catch (_err) {
        storageStatus = 'unavailable';
        return;
      }

      const raw = store.getItem(STORAGE_KEY);
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.runs)) {
          throw new Error('Invalid schema');
        }
        data = {
          ...defaultData(),
          ...parsed,
          settings: { ...defaultData().settings, ...(parsed.settings || {}) },
          missedCommands: parsed.missedCommands || {},
          quizBoxes: parsed.quizBoxes || {}
        };
        hasPersisted = true;
      } catch (_err) {
        storageStatus = 'corrupt';
        rawCorruptData = raw;
      }
    }

    function persist() {
      if (storageStatus !== 'ok' || !store) return false;
      try {
        store.setItem(STORAGE_KEY, JSON.stringify(data));
        hasPersisted = true;
        return true;
      } catch (_err) {
        storageStatus = 'unavailable';
        return false;
      }
    }

    function getSettings() {
      return { ...data.settings };
    }

    function updateSettings(patch) {
      data.settings = { ...data.settings, ...(patch || {}) };
      persist();
      return getSettings();
    }

    // Rollup display only: group "show firewall policy 4" with "show firewall policy". Stored keys stay full.
    const missKey = (c) => c.replace(/\s+(\d+|\d{1,3}(\.\d{1,3}){3}(\/\d+)?)$/, '');

    function recordRun(debrief) {
      if (!debrief || !debrief.scenarioId) return null;
      const cleanupItem = (debrief.rubric || []).find((r) => r.id === 'cleanup');
      const filterItem = (debrief.rubric || []).find((r) => r.id === 'filter-order');

      const shouldTrackMisses = debrief.status !== 'abandoned'
        && !(debrief.status === 'time-expired' && !(debrief.userCommands && debrief.userCommands.length));

      const record = {
        runId: `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        scenarioId: debrief.scenarioId,
        ticketCode: debrief.ticketCode,
        mode: debrief.mode,
        status: debrief.status,
        elapsedSeconds: debrief.elapsedSeconds,
        hintsUsed: debrief.hintsUsed || 0,
        attempts: debrief.attempts || 0,
        cleanupClean: cleanupItem ? Boolean(cleanupItem.met) : !debrief.hasDebugLeftOn,
        filterBeforeEnable: filterItem ? Boolean(filterItem.met) : true,
        missedCommands: shouldTrackMisses ? (debrief.missedCommands || []).map((m) => m.command) : [],
        finishedAt: Date.now()
      };

      data.runs.push(record);
      if (shouldTrackMisses) {
        (debrief.missedCommands || []).forEach((item) => {
          const key = item.command;
          const prev = data.missedCommands[key] || { command: key, why: item.why, category: item.category, missCount: 0 };
          data.missedCommands[key] = {
            ...prev,
            missCount: prev.missCount + 1,
            lastMissedAt: Date.now()
          };
        });
      }

      persist();
      return record;
    }

    // Called on every "Check my work"; passed stays true once earned.
    function recordLab(labId, isPassed) {
      const prev = data.labResults[labId] || { passed: false, checks: 0 };
      data.labResults[labId] = { passed: prev.passed || Boolean(isPassed), checks: prev.checks + 1, lastCheckedAt: Date.now() };
      persist();
      return { ...data.labResults[labId] };
    }

    function getLabResult(labId) {
      return data.labResults[labId] ? { ...data.labResults[labId] } : null;
    }

    function recordExam(report) {
      const row = { mode: report.mode, score: report.score, total: report.total, pct: report.pct, passed: report.passed, byDomain: report.byDomain, finishedAt: Date.now() };
      data.examResults = data.examResults.concat(row).slice(-50);
      persist();
      return row;
    }

    function recordQuizResult(questionId, isCorrect) {
      const prev = data.quizBoxes[questionId] || { box: 1, correctCount: 0, missCount: 0, nextDueAt: 0 };
      const nextBox = isCorrect ? Math.min(5, prev.box + 1) : 1;
      const days = LEITNER_DAYS[nextBox] || 0;
      const nextDueAt = Date.now() + days * 24 * 60 * 60 * 1000;
      data.quizBoxes[questionId] = {
        box: nextBox,
        correctCount: prev.correctCount + (isCorrect ? 1 : 0),
        missCount: prev.missCount + (isCorrect ? 0 : 1),
        nextDueAt
      };
      persist();
      return { ...data.quizBoxes[questionId] };
    }

    function getQuizBox(questionId) {
      return data.quizBoxes[questionId]
        ? { ...data.quizBoxes[questionId] }
        : { box: 1, correctCount: 0, missCount: 0, nextDueAt: 0 };
    }

    function getScenarioSummary(scenarioId) {
      const runs = data.runs.filter((r) => r.scenarioId === scenarioId);
      if (!runs.length) {
        return {
          status: 'New',
          bestMode: null,
          attempts: 0,
          bestInterviewSeconds: null,
          hintsUsed: null,
          cleanupRate: null,
          hasSolvedOnce: false
        };
      }

      const solvedRuns = runs.filter((r) => r.status === 'solved');
      const cleanSolved = solvedRuns.filter((r) => r.cleanupClean && r.hintsUsed === 0);
      const interviewSolved = solvedRuns.filter((r) => r.mode === 'interview');
      const modeRank = { interview: 3, solo: 2, guided: 1 };
      let bestMode = null;
      solvedRuns.forEach((r) => {
        if (!bestMode || (modeRank[r.mode] || 0) > (modeRank[bestMode] || 0)) bestMode = r.mode;
      });

      const status = cleanSolved.length
        ? 'Solved clean'
        : (solvedRuns.length ? 'Solved' : 'Attempted');
      const cleanupCleanCount = runs.filter((r) => r.cleanupClean).length;
      const bestInterviewSeconds = interviewSolved.length
        ? Math.min(...interviewSolved.map((r) => r.elapsedSeconds))
        : null;

      return {
        status,
        bestMode,
        attempts: runs.length,
        bestInterviewSeconds,
        hintsUsed: runs[runs.length - 1].hintsUsed,
        cleanupRate: `${cleanupCleanCount}/${runs.length}`,
        hasSolvedOnce: solvedRuns.length > 0
      };
    }

    function getProgressRollup(scenarios) {
      const list = scenarios || [];
      const perScenario = list.map((sc) => ({
        scenarioId: sc.id,
        ticketCode: sc.ticketCode,
        title: sc.title,
        category: sc.category,
        difficulty: sc.difficulty,
        ...getScenarioSummary(sc.id)
      }));

      const categoryMap = {};
      perScenario.forEach((row) => {
        if (!categoryMap[row.category]) {
          categoryMap[row.category] = { category: row.category, total: 0, solved: 0, clean: 0 };
        }
        categoryMap[row.category].total += 1;
        if (row.status === 'Solved' || row.status === 'Solved clean') categoryMap[row.category].solved += 1;
        if (row.status === 'Solved clean') categoryMap[row.category].clean += 1;
      });

      const totalRuns = data.runs.length;
      const cleanupForgotten = data.runs.filter((r) => !r.cleanupClean).length;
      const filterOrderErrors = data.runs.filter((r) => !r.filterBeforeEnable).length;
      const grouped = {}; // also merges rows stored before keys were normalised
      Object.values(data.missedCommands).forEach((m) => {
        const key = missKey(m.command);
        const g = grouped[key] || (grouped[key] = { ...m, command: key, missCount: 0 });
        g.missCount += m.missCount;
      });
      const topMissedCommands = Object.values(grouped)
        .sort((a, b) => b.missCount - a.missCount)
        .slice(0, 8);

      return {
        totalRuns,
        perScenario,
        categories: Object.values(categoryMap),
        habits: {
          cleanupForgotten,
          totalRuns,
          filterOrderErrors,
          topMissedCommands
        },
        shouldShowExportReminder: totalRuns - (data.lastExportedRunCount || 0) >= EXPORT_REMINDER_INTERVAL
      };
    }

    function exportJSON() {
      data.lastExportedRunCount = data.runs.length;
      persist();
      return JSON.stringify(data, null, 2);
    }

    function importJSON(rawString) {
      try {
        const parsed = JSON.parse(rawString);
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.runs)) {
          return { ok: false, message: 'JSON does not match FortiGate Lab progress format.' };
        }
        data = {
          ...defaultData(),
          ...parsed,
          settings: { ...defaultData().settings, ...(parsed.settings || {}) },
          missedCommands: parsed.missedCommands || {},
          quizBoxes: parsed.quizBoxes || {}
        };
        if (storageStatus === 'corrupt') storageStatus = 'ok';
        persist();
        return { ok: true, message: `Imported ${data.runs.length} run(s).` };
      } catch (_err) {
        return { ok: false, message: 'Could not parse JSON file.' };
      }
    }

    function resetAll(confirmWord) {
      if (confirmWord !== 'RESET') {
        return { ok: false, message: 'Type RESET to confirm clearing all saved progress.' };
      }
      data = defaultData();
      rawCorruptData = null;
      if (storageStatus === 'corrupt') storageStatus = 'ok';
      if (store && storageStatus === 'ok') {
        try {
          store.removeItem(STORAGE_KEY);
        } catch (_err) {
          storageStatus = 'unavailable';
        }
      }
      return { ok: true, message: 'All progress reset.' };
    }

    load();

    return {
      getStatus: () => ({ status: storageStatus, hasPersisted, rawCorruptData }),
      getSettings,
      updateSettings,
      recordRun,
      recordQuizResult,
      recordLab,
      getLabResult,
      recordExam,
      getExamResults: () => data.examResults.map((r) => ({ ...r })),
      getQuizBox,
      getMissedCommands: () => Object.values(data.missedCommands),
      getRuns: () => [...data.runs],
      getScenarioSummary,
      getProgressRollup,
      exportJSON,
      importJSON,
      resetAll
    };
  }

  const defaultInstance = createStorage();

  root.FGTLab = root.FGTLab || {};
  root.FGTLab.Storage = defaultInstance;
  root.FGTLab.createStorage = createStorage;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Storage: defaultInstance, createStorage };
  }
})(typeof window !== 'undefined' ? window : globalThis);
