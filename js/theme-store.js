(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const TH = isNode ? require('./theme.js') : window.Poster.theme;

  const MAX_THEMES = 30, MAX_NAME = 30;
  const FORMAT = 'sabah-poster-temalari';
  const KEY_LIST = 'poster.themes', KEY_CUR = 'poster.theme';
  let idCounter = 0;
  const newId = () => 'k-' + Date.now().toString(36) + (idCounter++).toString(36);

  function createStore(storage) {
    let mem = null;      // liste bellekte tutulur; depolama yalnızca kalıcılık içindir
    let memCur = null;

    function rawGet(k) { try { return storage ? storage.getItem(k) : null; } catch (e) { return null; } }
    function rawSet(k, v) { try { if (storage) storage.setItem(k, v); } catch (e) { /* bellekte kalır */ } }
    function parse(txt) { try { return JSON.parse(txt); } catch (e) { return undefined; } }

    function load() {
      if (mem) return mem;
      const v = parse(rawGet(KEY_LIST));
      mem = Array.isArray(v) ? v.map(TH.validateTheme) : [];
      return mem;
    }
    const persist = () => rawSet(KEY_LIST, JSON.stringify(mem));

    return {
      list() { return load().slice(); },
      save(theme) {
        const t = TH.validateTheme(theme);
        t.name = t.name.trim();
        if (!t.name) return { ok: false, error: 'Tema adı gerekli.' };
        const list = load();
        const i = t.id.startsWith('k-') ? list.findIndex((x) => x.id === t.id) : -1;
        if (i < 0 && list.length >= MAX_THEMES) return { ok: false, error: 'En fazla 30 tema kaydedebilirsiniz.' };
        if (i < 0) { t.id = newId(); list.push(t); } else list[i] = t;
        persist();
        return { ok: true, theme: t };
      },
      remove(id) { mem = load().filter((x) => x.id !== id); persist(); },
      current() {
        if (memCur) return memCur;
        const v = parse(rawGet(KEY_CUR));
        return v && typeof v === 'object' && !Array.isArray(v) ? TH.validateTheme(v) : null;
      },
      setCurrent(theme) { memCur = TH.validateTheme(theme); rawSet(KEY_CUR, JSON.stringify(memCur)); }
    };
  }

  function exportThemes(themes) {
    return JSON.stringify({ format: FORMAT, version: 1, themes }, null, 2);
  }

  function importThemes(text) {
    const bad = { themes: [], error: 'Dosya geçerli bir tema dosyası değil.' };
    let o;
    try { o = JSON.parse(text); } catch (e) { return bad; }
    if (!o || o.format !== FORMAT || !Array.isArray(o.themes) || !o.themes.length) return bad;
    const seen = new Set();
    const themes = o.themes.slice(0, MAX_THEMES).map((x) => {
      const t = TH.validateTheme(x);
      let id = t.id, n = 2;
      while (seen.has(id)) id = t.id + '-' + n++;
      seen.add(id); t.id = id;
      return t;
    });
    return { themes };
  }

  const api = { MAX_THEMES, MAX_NAME, createStore, exportThemes, importThemes };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).themeStore = api;
})();
