(function () {
  const P = window.Poster, F = P.format, TH = P.theme, G = P.themeGen;
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* tarayıcı izin vermiyorsa bellekte kalır */ } }
  };

  let selected = [];
  let customItems = store.get('poster.custom', []);
  let photoUrl = null;
  let tplId = store.get('poster.tpl', 'sade');
  if (!P.getTemplate(tplId)) tplId = 'sade';
  let lastState = null;
  let themeStore;
  try { themeStore = P.themeStore.createStore(window.localStorage); } catch (e) { themeStore = P.themeStore.createStore(null); }
  let theme = themeStore.current() || TH.DEFAULT_THEME;
  let bgPhotoUrl = null, bgDim = 0.5;   // arka plan fotoğrafı oturumluktur, temaya kaydedilmez

  const allContent = () => P.content.mergeCustom(P.content.CONTENT, customItems);
  const formValues = () => ({
    date: $('#date').value, time: $('#time').value, itemIds: selected,
    guestName: $('#guestName').value, guestPhotoUrl: photoUrl, address: $('#address').value, content: allContent(),
    theme, bgPhotoUrl: P.getTemplate(tplId).bgPhoto ? bgPhotoUrl : null, bgDim
  });
  const esc = F.escapeHtml;
  const maxN = () => P.getTemplate(tplId).maxItems || 2;

  function renderItems() {
    const list = P.content.filterContent(allContent(), { query: $('#search').value, type: $('#typeFilter').value });
    const full = selected.length >= maxN();
    $('#items').innerHTML = list.length ? list.map((x) => {
      const on = selected.includes(x.id);
      const dis = !on && full;
      return '<label class="item' + (dis ? ' disabled' : '') + '"><input type="checkbox" data-id="' + esc(x.id) + '"' + (on ? ' checked' : '') + (dis ? ' disabled' : '') + '>' +
        '<div><div class="t"><span class="badge ' + x.type + '">' + (x.type === 'ayet' ? 'Ayet' : 'Hadis') + '</span>' + esc(x.tr) + '</div><div class="s">' + esc(x.source) + '</div></div>' +
        (String(x.id).startsWith('custom-') ? '<button type="button" class="del" data-del="' + esc(x.id) + '" aria-label="Bu metni sil" title="Sil">✕</button>' : '') + '</label>';
    }).join('') : '<p class="note" style="padding:12px">Eşleşen metin yok.</p>';
    $('#selCount').textContent = selected.length + '/' + maxN();
    $('#selHint').textContent = maxN() === 1 ? 'Bu tasarımda yalnızca 1 metin gösterilir.' : 'Bu tasarımda 2 metin gösterilir (ör. bir ayet ve bir hadis).';
  }

  function fitThumb(card, t) {
    const th = card.querySelector('.thumb');
    const k = th.clientWidth / t.size.w;
    const el = th.firstElementChild;
    if (el) el.style.transform = 'scale(' + k + ')';
  }

  function renderAll() {
    const r = P.buildState(formValues());
    const errs = $('#errors');
    errs.hidden = r.ok;
    errs.innerHTML = r.ok ? '' : r.errors.map((e) => '<li>' + esc(e) + '</li>').join('');
    $('#download').disabled = !r.ok;
    if (r.ok) lastState = r.state;
    const state = r.ok ? r.state : (lastState || P.buildState({ date: F.nextSunday(new Date()), time: '06:45', itemIds: [], address: $('#address').value }).state);

    const t = P.getTemplate(tplId);
    $('#guestBox').hidden = !t.guest;
    $('#addrNo').textContent = t.guest ? '6' : '5';
    $('#bgBox').hidden = !t.bgPhoto;
    renderThemeState();
    const prev = $('#preview');
    prev.classList.toggle('dim', !r.ok);
    $('#scaler').innerHTML = t.render(state);
    const k = prev.clientWidth / t.size.w;
    $('#scaler').style.transform = 'scale(' + k + ')';
    prev.style.height = Math.round(t.size.h * k) + 'px';

    P.templates.forEach((tp) => {
      const card = document.querySelector('.tpl-card[data-id="' + tp.id + '"]');
      if (!card) return;
      card.setAttribute('aria-pressed', String(tp.id === tplId));
      card.querySelector('.thumb').innerHTML = tp.render(state);
      fitThumb(card, tp);
    });
  }

  function buildCards() {
    $('#cards').innerHTML = P.templates.map((t) =>
      '<button type="button" class="tpl-card" data-id="' + t.id + '" aria-pressed="false"><div class="thumb"></div><span>' + esc(t.name) + '</span></button>').join('');
  }

  function setPhotoMsg(msg) { const m = $('#photoMsg'); m.hidden = !msg; m.textContent = msg || ''; }


  // ---------- Görünüm (tema) ----------
  const dots = (t) => ['bg', 'primary', 'accent', 'bronze'].map((k) => '<i style="background:' + esc(t.colors[k]) + '"></i>').join('');

  function buildThemeCards() {
    $('#themeCards').innerHTML = TH.PRESETS.map((p) =>
      '<button type="button" class="theme-card" data-id="' + esc(p.id) + '" aria-pressed="false"><span class="dots">' + dots(p) + '</span><span>' + esc(p.name) + '</span></button>').join('');
    Object.keys(TH.FONT_OPTIONS).forEach((g) => {
      $('select[data-font="' + g + '"]').innerHTML = TH.FONT_OPTIONS[g].map((f) => '<option value="' + esc(f.id) + '">' + esc(f.label) + '</option>').join('');
    });
  }

  function renderSaved() {
    const list = themeStore.list();
    $('#savedThemes').innerHTML = list.map((t) =>
      '<li><button type="button" class="pick" data-theme-id="' + esc(t.id) + '"><span class="dots">' + dots(t) + '</span><span>' + esc(t.name) + '</span></button>' +
      '<button type="button" data-del-theme="' + esc(t.id) + '" aria-label="Bu görünümü sil" title="Sil">✕</button></li>').join('');
  }

  // Kontrolleri temaya göre eşitle (yalnızca tema değişince; kullanıcı yazarken değil)
  function syncThemeControls() {
    document.querySelectorAll('input[data-role]').forEach((i) => { i.value = theme.colors[i.dataset.role]; });
    document.querySelectorAll('select[data-font]').forEach((s) => { s.value = theme.fonts[s.dataset.font]; });
    $('#pattern').value = theme.pattern;
    $('#textScale').value = String(Math.round(theme.textScale * 100));
    $('#bgDim').value = String(Math.round(bgDim * 100));
  }

  function renderThemeState() {
    document.querySelectorAll('.theme-card').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === theme.id)));
    const warns = TH.checkReadable(theme);
    const w = $('#themeWarn');
    w.hidden = !warns.length;
    w.innerHTML = warns.length ? '<li>Yazı bazı yerlerde zor okunabilir:</li>' + warns.map((m) => '<li>' + esc(m) + '</li>').join('') : '';
  }

  function setTheme(t) {
    theme = TH.validateTheme(t);
    themeStore.setCurrent(theme);
    syncThemeControls();
    renderAll();
  }
  // Kullanıcı düzenlemesi: kayıtlı ("k-") tema aynı kimlikle kalır (Kaydet üzerine yazar), diğerleri "ozel" olur
  function editTheme(fn) {
    const next = fn(theme);
    theme = TH.validateTheme({ ...next, id: theme.id.startsWith('k-') ? theme.id : 'ozel' });
    themeStore.setCurrent(theme);
    renderAll();
  }
  function themeMsg(text) { const m = $('#themeMsg'); m.hidden = !text; m.textContent = text || ''; }
  function bgMsg(text) { const m = $('#bgMsg'); m.hidden = !text; m.textContent = text || ''; }
  const download = (blob, name) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  };

  function wireTheme() {
    $('#themeCards').addEventListener('click', (e) => {
      const c = e.target.closest('.theme-card'); if (!c) return;
      setTheme(TH.PRESETS.find((p) => p.id === c.dataset.id));
    });
    document.querySelectorAll('input[data-role]').forEach((i) => i.addEventListener('input', () => {
      editTheme((t) => TH.applyMainColors(t, { [i.dataset.role]: i.value }));
    }));
    document.querySelectorAll('select[data-font]').forEach((sel) => sel.addEventListener('change', () => {
      editTheme((t) => ({ ...t, fonts: { ...t.fonts, [sel.dataset.font]: sel.value } }));
    }));
    $('#pattern').addEventListener('change', () => editTheme((t) => ({ ...t, pattern: $('#pattern').value })));
    $('#textScale').addEventListener('input', () => editTheme((t) => ({ ...t, textScale: Number($('#textScale').value) / 100 })));
    $('#genSimilar').addEventListener('click', () => setTheme(G.generateTheme(G.randomSeed(), theme)));
    $('#genRandom').addEventListener('click', () => setTheme(G.generateTheme(G.randomSeed())));
    $('#themeReset').addEventListener('click', () => setTheme(TH.DEFAULT_THEME));

    $('#themeSave').addEventListener('click', () => {
      // Aynı adla kaydetmek açık kayıtlı temayı günceller; farklı ad yeni bir kayıt açar (eskisi silinmez)
      const name = $('#themeName').value.trim();
      const open = theme.id.startsWith('k-') && themeStore.list().find((x) => x.id === theme.id);
      const r = themeStore.save({ ...theme, name, id: open && open.name === name ? theme.id : 'ozel' });
      if (!r.ok) { themeMsg(r.error); return; }
      theme = r.theme; themeStore.setCurrent(theme);
      themeMsg('Kaydedildi: ' + theme.name);
      renderSaved(); renderAll();
    });
    $('#savedThemes').addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-theme]');
      if (del) { themeStore.remove(del.dataset.delTheme); renderSaved(); return; }
      const pick = e.target.closest('[data-theme-id]');
      if (pick) { const t = themeStore.list().find((x) => x.id === pick.dataset.themeId); if (t) { setTheme(t); $('#themeName').value = t.name; } }
    });
    $('#themeExport').addEventListener('click', () => {
      const list = themeStore.list();
      download(new Blob([P.themeStore.exportThemes(list.length ? list : [theme])], { type: 'application/json' }), 'sabah-poster-temalari.json');
    });
    $('#themeImport').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      let text = ''; try { text = await f.text(); } catch (err) { /* boş metin geçersiz sayılır */ }
      e.target.value = '';
      const r = P.themeStore.importThemes(text);
      if (r.error) { themeMsg(r.error); return; }
      let added = 0, err = '';
      r.themes.forEach((t) => { const s = themeStore.save({ ...t, id: 'imp' }); if (s.ok) added++; else err = s.error; });
      themeMsg(added + ' görünüm içe aktarıldı.' + (err ? ' ' + err : ''));
      renderSaved();
    });

    $('#bgPhoto').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      try {
        const url = await P.photo.downscaleImage(f, 1600);
        bgPhotoUrl = url; bgMsg('');
        bgDim = P.photo.suggestDim(await P.photo.averageLuminance(url));
        $('#bgDim').value = String(Math.round(bgDim * 100));
      } catch (err) { e.target.value = ''; bgMsg(err && /resim/.test(err.message) ? err.message : 'Bu dosya resim olarak açılamadı. JPG veya PNG deneyin.'); }
      renderAll();
    });
    $('#bgDim').addEventListener('input', () => { bgDim = Number($('#bgDim').value) / 100; renderAll(); });
    $('#bgClear').addEventListener('click', () => { bgPhotoUrl = null; $('#bgPhoto').value = ''; bgMsg(''); renderAll(); });
  }

  function init() {
    $('#date').value = F.nextSunday(new Date());
    const saved = store.get('poster.form', {});
    if (saved.time) $('#time').value = saved.time;
    if (saved.address) $('#address').value = saved.address;
    buildCards();
    buildThemeCards();
    syncThemeControls();
    renderSaved();
    renderItems();
    renderAll();
    wireTheme();

    $('#cards').addEventListener('click', (e) => {
      const c = e.target.closest('.tpl-card'); if (!c) return;
      tplId = c.dataset.id; store.set('poster.tpl', tplId);
      selected = selected.slice(0, maxN()); renderItems(); renderAll();
    });
    ['#date', '#time', '#guestName', '#address'].forEach((s) => $(s).addEventListener('input', () => {
      store.set('poster.form', { time: $('#time').value, address: $('#address').value });
      renderAll();
    }));
    $('#items').addEventListener('click', (e) => {
      const d = e.target.closest('[data-del]'); if (!d) return;
      e.preventDefault();
      const id = d.dataset.del;
      customItems = customItems.filter((x) => x.id !== id); store.set('poster.custom', customItems);
      selected = selected.filter((x) => x !== id);
      renderItems(); renderAll();
    });
    $('#search').addEventListener('input', renderItems);
    $('#typeFilter').addEventListener('change', renderItems);
    $('#items').addEventListener('change', (e) => {
      const id = e.target.dataset && e.target.dataset.id; if (!id) return;
      selected = e.target.checked ? selected.concat(id).slice(0, maxN()) : selected.filter((x) => x !== id);
      renderItems(); renderAll();
    });
    $('#guestPhoto').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      try { photoUrl = await P.photo.downscaleImage(f); setPhotoMsg(''); }
      catch (err) { photoUrl = null; e.target.value = ''; setPhotoMsg(err.message); }
      renderAll();
    });
    $('#cType').addEventListener('change', () => { $('#cArWrap').hidden = $('#cType').value !== 'ayet'; });
    $('#cAdd').addEventListener('click', () => {
      const tr = $('#cTr').value.trim(), source = $('#cSrc').value.trim(), type = $('#cType').value, ar = $('#cAr').value.trim();
      const msg = $('#cMsg'); msg.hidden = false;
      if (!tr || !source) { msg.textContent = 'Türkçe metin ve kaynak gerekli.'; return; }
      if (type === 'ayet' && !ar) { msg.textContent = 'Ayet için Arapça metin de gerekli.'; return; }
      const item = { id: 'custom-' + Date.now(), type, tr, source, verified: true };
      if (type === 'ayet') item.ar = ar;
      customItems = customItems.concat(item); store.set('poster.custom', customItems);
      if (selected.length < maxN()) selected.push(item.id);
      $('#cTr').value = ''; $('#cSrc').value = ''; $('#cAr').value = '';
      msg.textContent = 'Eklendi.'; renderItems(); renderAll();
    });
    window.addEventListener('resize', renderAll);

    $('#download').addEventListener('click', async () => {
      const r = P.buildState(formValues()); if (!r.ok) return;
      const t = P.getTemplate(tplId), btn = $('#download'), label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Hazırlanıyor…';
      try {
        const blob = await P.exportPng(t.render(r.state), { width: t.size.w, height: t.size.h, pixelRatio: $('#hq').checked ? 2 : 1 });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = F.fileNameFor($('#date').value);
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      } catch (err) {
        const errs = $('#errors'); errs.hidden = false;
        errs.innerHTML = '<li>PNG oluşturulamadı: ' + esc(err && err.message || err) + '</li>';
      } finally { btn.disabled = false; btn.textContent = label; }
    });
  }

  document.fonts.ready.then(init);
})();
