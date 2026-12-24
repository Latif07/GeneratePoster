(function () {
  // The photos and logos the user picked, kept in this browser only (IndexedDB); nothing is ever uploaded.
  // localStorage is not used: a few photos would fill it and the typed texts could no longer be saved.
  const DB = 'poster-photos', STORE = 'photos';
  const MAX_CHARS = 6000000;   // per picture (data URL, about 4.5 MB); anything bigger stays in memory only
  const isPicture = (v) => typeof v === 'string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v);

  // Every call resolves, also when storage is missing or blocked: the page then works as it did before.
  function createStore(idb) {
    let opened;
    const open = () => opened || (opened = new Promise((done, fail) => {
      const req = idb.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => done(req.result);
      req.onerror = () => fail(req.error);
    }));
    async function run(mode, work) {
      const db = await open();
      return new Promise((done, fail) => {
        const tx = db.transaction(STORE, mode), result = work(tx.objectStore(STORE));
        tx.oncomplete = () => done(result);
        tx.onerror = tx.onabort = () => fail(tx.error);
      });
    }
    const remove = (key) => run('readwrite', (s) => { s.delete(key); }).catch(() => {});
    return {
      remove,
      // false = not saved; an older picture under the same key is dropped so it cannot come back after a reload
      async put(key, value) {
        try {
          if (!isPicture(value) || value.length > MAX_CHARS) throw new Error('not storable');
          await run('readwrite', (s) => { s.put(value, key); });
          return true;
        } catch (e) { await remove(key); return false; }
      },
      async all() {
        try {
          const found = await run('readonly', (s) => {
            const out = {};
            s.openCursor().onsuccess = (e) => { const c = e.target.result; if (c) { if (isPicture(c.value)) out[c.key] = c.value; c.continue(); } };
            return out;
          });
          return found;
        } catch (e) { return {}; }
      }
    };
  }

  const api = { createStore, MAX_CHARS };
  if (typeof module !== 'undefined') module.exports = api;
  else (window.Poster = window.Poster || {}).photoStore = api;
})();
