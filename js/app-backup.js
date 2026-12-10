/* Mirrors the browser's progress to the local server and restores it into an
   empty browser. Does nothing from file://. A browser that has progress is
   never overwritten. */
(function () {
  'use strict';

  const KEY = 'fgt_lab_state_v1';
  const EMPTY = '{"version":1,"runs":[]}';
  const EVERY_MS = 3000;

  async function start(onRestored) {
    if (location.protocol === 'file:') return;
    const { Storage } = window.FGTLab;
    const api = window.FGTApi;
    let saved = null;

    const read = () => { try { return window.localStorage.getItem(KEY); } catch (_err) { return null; } };
    const push = (data) => {
      saved = data;
      api('PUT', '/api/backup', { data }).catch(() => { saved = null; });
    };
    const mirror = () => {
      const data = read();
      if (data && data !== saved && Storage.getStatus().status === 'ok') push(data);
    };

    // A reset must reach the server, or the next visit would restore what was deleted.
    // Installed before connecting, so a reset made while the server is away still counts.
    let connected = false;
    let wiped = false;
    const wipe = () => {
      push(EMPTY);
      api('DELETE', '/api/runs').catch(() => {});
    };
    const reset = Storage.resetAll;
    Storage.resetAll = (word) => {
      const result = reset(word);
      if (result.ok) {
        wiped = true;
        if (connected) wipe();
      }
      return result;
    };

    async function connect() {
      try {
        saved = (await api('GET', '/api/backup')).data;
      } catch (_err) {
        window.setTimeout(connect, EVERY_MS);
        return;
      }
      connected = true;
      if (wiped) wipe();
      else if (read() === null && saved && Storage.importJSON(saved).ok) onRestored();
      mirror();
      window.setInterval(mirror, EVERY_MS);
      document.addEventListener('visibilitychange', mirror);
    }
    await connect();
  }

  window.FGTBackup = { start };
})();
