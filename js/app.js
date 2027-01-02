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
  const TY = P.types;
  const typeOk = (id) => TY.visibleTypes().some((t) => t.id === id);
  let typeId = store.get('poster.type', 'sabah'); if (!typeOk(typeId)) typeId = 'sabah';
  const templatesFor = (id) => P.templates.filter((t) => !t.hidden && (t.types || ['sabah']).includes(id));
  const tplByType = store.get('poster.tplByType', null) || { sabah: store.get('poster.tpl', null) };
  const DEFAULT_TPL = { sabah: 'sb-safak', kandil: 'kn-mahya', bayram: 'ev-serit', bayramlasma: 'ev-pencere', kermes: 'ev-bayrak', etkinlik: 'ev-serit', konferans: 'kf-sahne' };   // bayram ve kermes: süslü tasarımlar varsayılan
  const pickTpl = (id) => { const list = templatesFor(id); return (list.find((t) => t.id === tplByType[id]) || list.find((t) => t.id === DEFAULT_TPL[id]) || list[0]).id; };
  let tplId = pickTpl(typeId);
  const lastStates = {};

  // Türün güne göre önerisi (örn. sıradaki kandil ve tarihi)
  const typeFresh = (id) => { const t = TY.getType(id), d = new Date(); return t.fresh ? t.fresh(F.localIso(d)) : {}; };

  // Tek türün varsayılan girdileri (tarih: bir sonraki Pazar)
  const freshValues = (id) => { const v = TY.defaultValues(id); v.date = F.nextSunday(new Date()); return Object.assign(v, typeFresh(id)); };

  // Etkinlik türlerinin girdileri (tür başına saklanır); bozuk/eksik kayıt varsayılanla tamamlanır
  function loadEventValues() {
    const saved = store.get('poster.events', {}) || {};
    const out = {};
    TY.TYPES.filter((t) => t.id !== 'sabah').forEach((t) => {
      const own = saved && saved[t.id] && (t.id !== 'kandil' || saved[t.id].kandil);   // eski kandil kaydı başka alanlar taşır
      const v = { ...TY.defaultValues(t.id), ...typeFresh(t.id), ...(own && typeof saved[t.id] === 'object' && saved[t.id] ? saved[t.id] : {}) };
      if (!Array.isArray(v.slots) || !v.slots.length) v.slots = TY.defaultValues(t.id).slots;
      v.slots = v.slots.slice(0, t.maxRows).map((r) => ({ label: '', time: '', timeTo: '', place: '', ...(r && typeof r === 'object' ? r : {}) }));
      if (!v.date) v.date = F.nextSunday(new Date());
      out[t.id] = v;
    });
    return out;
  }
  const eventValues = loadEventValues();
  const eventAssets = {};   // speaker photos and extra logos: type -> {key: data URL}; kept on this device by photoStore
  TY.TYPES.forEach((t) => { eventAssets[t.id] = {}; });
  let themeStore;
  try { themeStore = P.themeStore.createStore(window.localStorage); } catch (e) { themeStore = P.themeStore.createStore(null); }
  let theme = themeStore.current() || TH.DEFAULT_THEME;
  let format = store.get('poster.format', 'a4');
  const FMT = [['a4', 'A4 baskı', 2480], ['ig', 'Instagram 4:5', 1080], ['story', 'Story / WhatsApp 9:16', 1080]];
  if (!FMT.some((f) => f[0] === format)) format = 'a4';
  // Seçili şablonun seçili boyutu; şablon o boyutu desteklemiyorsa A4
  const effFormat = (t) => (t.formats && t.formats[format] ? format : 'a4');
  const curSize = (t) => (t.formats && t.formats[format]) || t.size;
  let showHijri = !!store.get('poster.hijri', false);
  let ident = P.ident.validateIdent(store.get('poster.ident', null));
  let bgPhotoUrl = null, bgDim = 0.5;   // background photo: kept on this device by photoStore, not part of the theme

  let idb = null;
  try { idb = window.indexedDB; } catch (e) { /* blocked: photos stay in memory */ }
  const photos = P.photoStore.createStore(idb);
  const touched = new Set();   // slots changed since opening: a late restore must not overwrite them
  const NOT_SAVED = 'Bu resim cihazda saklanamadı; sayfa yenilenince yeniden seçmeniz gerekir.';
  // value null removes the picture; resolves false only when a picture could not be saved
  const keepPhoto = (slot, value) => { touched.add(slot); return value ? photos.put(slot, value) : photos.remove(slot).then(() => true); };
  const assetSlot = (type, key) => 'asset:' + type + ':' + key;
  const syncGuestClear = () => { $('#guestClear').hidden = !photoUrl; };

  async function restorePhotos() {
    const saved = await photos.all();
    Object.keys(saved).filter((slot) => !touched.has(slot)).forEach((slot) => {
      const [kind, type, key] = slot.split(':'), url = saved[slot];
      if (kind === 'guest') photoUrl = url;
      else if (kind === 'bg') { bgPhotoUrl = url; bgDim = P.clampDim(store.get('poster.bgDim', 0.5)); $('#bgDim').value = String(Math.round(bgDim * 100)); }
      else if (kind === 'asset' && typeOk(type)) eventAssets[type][key] = url;
    });
    document.querySelectorAll('[data-clear-asset]').forEach((b) => { b.hidden = !(eventAssets[typeId] || {})[b.dataset.clearAsset]; });
    syncGuestClear();
    renderAll();
  }

  const allContent = () => P.content.mergeCustom(P.content.CONTENT, customItems);
  const formValues = () => ({
    date: $('#date').value, time: $('#time').value, itemIds: selected,
    guestName: $('#guestName').value, guestPhotoUrl: photoUrl, address: $('#address').value, content: allContent(),
    theme, bgPhotoUrl: P.getTemplate(tplId).bgPhoto ? bgPhotoUrl : null, bgDim
  });
  const esc = F.escapeHtml;
  const eventCtx = () => ({
    theme, bgPhotoUrl: P.getTemplate(tplId).bgPhoto ? bgPhotoUrl : null, bgDim,
    address: $('#address').value, guestName: $('#guestName').value, guestPhotoUrl: photoUrl, assets: eventAssets[typeId] || {}
  });
  const withIdent = (r) => { if (r && r.ok) { r.state.ident = ident; r.state.showHijri = showHijri; } return r; };
  const buildCurrent = () => withIdent(typeId === 'sabah' ? P.buildState(formValues()) : TY.buildEventState(typeId, eventValues[typeId], eventCtx()));
  // Form geçersizken önizleme: yazılanları korur, eksikleri (tarih, saat, başlık) yer tutucuyla doldurur
  function fallbackState() {
    if (typeId === 'sabah') return withIdent(P.buildState({ date: F.nextSunday(new Date()), time: '06:45', itemIds: [], address: $('#address').value })).state;
    const v = { ...TY.defaultValues(typeId), ...eventValues[typeId] };
    if (!F.dateParts(v.date)) v.date = F.nextSunday(new Date());
    const rows = (v.slots || []).filter((r) => r && F.formatTime(String(r.time || '').trim(), 'colon') && (!r.timeTo || F.formatTime(String(r.timeTo).trim(), 'colon')));
    v.slots = rows.length ? rows : [{ time: '06:45' }];
    if (!String(v.title || '').trim() && typeId !== 'bayram') v.title = (TY.getType(typeId).fields.find((f) => f.key === 'title') || {}).def || 'Etkinlik başlığı';
    // Bu sürümde eklenen doğrulamalar: geçersiz bitiş tarihi, çok uzun QR, boş başlık, bozuk program saatleri
    if (v.dateEnd && !F.dateRange(v.date, v.dateEnd)) v.dateEnd = '';
    if (String(v.qrUrl || '').trim().length > 200) v.qrUrl = '';
    const def = TY.defaultValues(typeId);
    TY.getType(typeId).fields.forEach((f) => {
      if (f.key === 'baslik' && !String(v.baslik || '').trim()) v.baslik = def.baslik || 'Başlık';
      if (/^(saat|bas|bit)$/.test(f.key) && String(v[f.key] || '').trim() && !F.formatTime(String(v[f.key]).trim(), 'colon')) v[f.key] = def[f.key] || '';
    });
    let b = TY.buildEventState(typeId, v, eventCtx());
    if (!b.ok) { const d = { ...def, date: v.date, slots: v.slots, title: v.title || def.title || 'Etkinlik başlığı', baslik: v.baslik || def.baslik || 'Başlık' }; b = TY.buildEventState(typeId, d, eventCtx()); }
    // No usable time typed: never show a made-up one the user could take for their own
    if (b.ok && !rows.length && b.state.slots) b.state.slots = b.state.slots.map((s) => ({ ...s, timeColon: '--:--', timeDot: '--.--' }));
    return b.ok ? withIdent(b).state : lastStates[typeId];
  }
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

  // Thumbnails repeat SVG ids used by the live preview and the export; prefix them so url(#…) never resolves to a thumbnail.
  const uniqueIds = (html, prefix) => html.replace(/(\sid=")([^"]+")/g, '$1' + prefix + '$2').replace(/url\(#/g, 'url(#' + prefix);

  // Sample state for a poster type picture (never touches the user's inputs)
  function sampleState(id) {
    const date = F.nextSunday(new Date()), address = $('#address').value;
    if (id === 'sabah') return withIdent(P.buildState({ date, time: '06:45', itemIds: ['hadis-himaye'], address, content: P.content.CONTENT, theme })).state;
    const v = freshValues(id);
    if (!String(v.title || '').trim()) v.title = TY.getType(id).label;
    if (!(v.slots || []).some((s) => s && s.time)) v.slots = [{ label: '', time: '06:45', timeTo: '', place: '' }];
    const b = TY.buildEventState(id, v, { theme, address, assets: {} });
    return b.ok ? withIdent(b).state : null;
  }

  function fitTypeArt() {
    document.querySelectorAll('.type-art').forEach((box) => {
      const el = box.firstElementChild;
      if (el && box.clientWidth) el.style.transform = 'scale(' + box.clientWidth / Number(box.dataset.w) + ')';
    });
  }

  const phone = window.matchMedia('(max-width: 900px)');
  // Phones: settings are grouped into bottom tabs; desktop shows every card at once
  function setTab(name) {
    $('.controls').dataset.tab = name;
    document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    $('#panel').scrollTop = 0;
    // pictures inside a hidden tab have no width: draw and fit them again now that they are visible
    fitTypeArt(); syncTypeBar(); renderAll();
  }
  // On phones the download bar replaces the desktop dock, so the output options move into it
  function placeOutputOptions() {
    $(phone.matches ? '#mbar' : '.dock').append($('#dlOptions'));
  }
  // Phones give the look its own tab, so it is always open there; on desktop it starts folded
  function placeThemeCard() {
    $('#themeCard').open = phone.matches || !$('#themeWarn').hidden;
  }
  const SHORT_FMT = { a4: 'A4', ig: '4:5', story: '9:16' };
  // What each folded section currently holds, so it need not be opened just to check
  function renderSummaries() {
    const preset = TH.PRESETS.find((p) => p.id === theme.id);
    $('#themeSum').textContent = preset ? preset.name : (theme.id.startsWith('k-') && theme.name) || 'Özel';
    $('#identSum').textContent = ident.sube;
    $('#addressSum').textContent = $('#address').value;
    $('#dlSum').textContent = SHORT_FMT[effFormat(P.getTemplate(tplId))] + ($('#hq').checked ? ' · 2×' : '');
  }

  // A poster opened again after the event still carries the old date
  function pastDateWarning() {
    const v = typeId === 'sabah' ? { date: $('#date').value } : eventValues[typeId];
    const last = F.dateParts(v.dateEnd) ? v.dateEnd : v.date;
    return F.dateParts(last) && last < F.localIso(new Date()) ? ['Seçilen tarih geçmiş: ' + F.dateShort(last) + ' ' + last.slice(0, 4) + '. Yeni bir poster için tarihi değiştirin.'] : [];
  }

  function renderAll() {
    const r = buildCurrent();
    const errs = $('#errors');
    errs.hidden = r.ok;
    errs.innerHTML = r.ok ? '' : r.errors.map((e) => '<li>' + esc(e) + '</li>').join('');
    ['#download', '#mDl', '#share', '#mShare'].forEach((id) => { $(id).disabled = !r.ok; });
    const mErr = $('#mErr'); mErr.hidden = r.ok; mErr.textContent = r.ok ? '' : r.errors[0];
    const pastDate = r.ok ? pastDateWarning() : [], warnings = r.ok ? (r.warnings || []).concat(pastDate) : [];
    // on phones the list above is scrolled away, so the date is also said next to the download button
    const mWarn = $('#mWarn'); mWarn.hidden = !pastDate.length; mWarn.textContent = pastDate.join('');
    const wn = $('#warnings'); wn.hidden = !warnings.length; wn.innerHTML = warnings.map((e) => '<li>' + esc(e) + '</li>').join('');
    if (r.ok) lastStates[typeId] = r.state;
    const state = r.ok ? r.state : (typeId === 'sabah' ? (lastStates.sabah || fallbackState()) : fallbackState());
    if (state) { state.ident = ident; state.showHijri = showHijri; }

    const t = P.getTemplate(tplId), T = TY.getType(typeId);
    $('#dateTimeCard').hidden = typeId !== 'sabah';
    $('#itemsCard').hidden = typeId !== 'sabah';
    $('#eventCard').hidden = typeId === 'sabah';
    $('#guestBox').hidden = !(typeId === 'sabah' ? t.guest : T.guest);
    $('#guestBox').dataset.tab = typeId === 'sabah' ? 'tasarim' : 'bilgi';
    $('.tabs [data-tab="ayet"]').disabled = typeId !== 'sabah';
    $('#bgBox').hidden = !t.bgPhoto;
    renderThemeState();
    renderSummaries();
    const prev = $('#preview');
    prev.classList.toggle('dim', !r.ok);
    const size = curSize(t);
    $('#scaler').innerHTML = t.render(state, size);
    drawFormats(t);
    // Fit the whole poster: the stylesheet caps the preview height, the poster is centred in the free width
    // on phones the stage takes the free height (.fit flexes); elsewhere the stylesheet caps the preview
    const fit = $('#fit');
    const cap = (getComputedStyle(fit).flexGrow === '1' ? fit.clientHeight : parseFloat(getComputedStyle(prev).maxHeight)) || Infinity;
    const k = Math.min(prev.clientWidth / size.w, cap / size.h);
    $('#scaler').style.transform = 'translateX(' + Math.max(0, (prev.clientWidth - size.w * k) / 2) + 'px) scale(' + k + ')';
    prev.style.height = Math.round(size.h * k) + 'px';
    const fw = r.ok ? P.fit.problems(document.querySelector('#scaler .poster')) : [];
    $('#fitWarn').hidden = !fw.length; $('#fitWarn').textContent = fw.join(' ');

    templatesFor(typeId).forEach((tp) => {
      const card = document.querySelector('.tpl-card[data-id="' + tp.id + '"]');
      if (!card) return;
      card.setAttribute('aria-pressed', String(tp.id === tplId));
      card.querySelector('.thumb').innerHTML = uniqueIds(tp.render(state), 'd-' + tp.id + '-');
      fitThumb(card, tp);
    });
  }

  // Çıktı boyutu düğmeleri: yalnızca esnek düzenler (hazır programlar) A4 dışı boyut sunar
  function drawFormats(t) {
    const cur = effFormat(t);
    $('#fmtBar').innerHTML = FMT.map(([id, label]) => '<button type="button" class="chip' + (id === cur ? ' on' : '') + '" data-fmt="' + id + '"' + (id !== 'a4' && !(t.formats && t.formats[id]) ? ' disabled title="Bu düzen yalnızca A4 çıktı verir."' : '') + '>' + esc(label) + '</button>').join('') + (t.formats ? '' : '<p class="note fmt-note">Instagram ve Story yalnızca hazır programlarda.</p>');
  }

  function buildCards() {
    $('#cards').innerHTML = templatesFor(typeId).map((t) =>
      '<button type="button" class="tpl-card" data-id="' + t.id + '" aria-pressed="false"><div class="thumb"></div><span>' + esc(t.name) + '</span></button>').join('');
  }

  function setPhotoMsg(msg) { const m = $('#photoMsg'); m.hidden = !msg; m.textContent = msg || ''; }



  // ---------- Poster türü ve etkinlik formu ----------
  // Picture gallery of poster types: a small real poster behind a button that only holds the label
  function buildTypeBar() {
    const tile = (t) => {
      const tp = P.getTemplate(pickTpl(t.id)), state = sampleState(t.id);
      return '<div class="type-tile"><div class="type-art" aria-hidden="true" data-w="' + tp.size.w + '">' + (state ? uniqueIds(tp.render(state), 't-' + t.id + '-') : '') + '</div>' +
        '<button type="button" class="type-btn" data-type="' + esc(t.id) + '">' + esc(t.label) + '</button></div>';
    };
    const rail = (list) => '<div class="type-rail">' + list.map(tile).join('') + '</div>';
    const programs = TY.visibleTypes().filter((t) => t.group === 'program');
    $('#typeBar').innerHTML = rail(TY.TYPES.filter((t) => t.group !== 'program')) + (programs.length ? '<details class="programs"><summary class="type-group">Hazır programlar (' + programs.length + ')</summary>' + rail(programs) + '</details>' : '');
    const more = $('#typeBar .programs');
    // pictures in a closed section have no width: fit them when it opens
    if (more) more.addEventListener('toggle', () => { if (more.open) { fitTypeArt(); syncTypeBar(); } });
    fitTypeArt();
    syncTypeBar();
  }

  function syncTypeBar() {
    document.querySelectorAll('.type-btn').forEach((b) => {
      const on = b.dataset.type === typeId;
      b.setAttribute('aria-pressed', String(on));
      b.parentElement.classList.toggle('on', on);
      if (on && b.closest('details')) b.closest('details').open = true;
      // keep the chosen picture visible inside its rail without scrolling the page
      if (on) { const rail = b.closest('.type-rail'), tl = b.parentElement; rail.scrollLeft = tl.offsetLeft - (rail.clientWidth - tl.offsetWidth) / 2; }
    });
  }

  function renderEventForm() {
    const T = TY.getType(typeId), box = $('#eventForm');
    $('#eventTitle').textContent = T.label + ' bilgileri';
    if (typeId === 'sabah') { box.innerHTML = ''; return; }
    const v = eventValues[typeId];
    box.innerHTML = T.fields.map((f) => {
      const id = 'ev-' + f.key, lab = esc(f.label);
      if (f.kind === 'select') return '<label>' + lab + '<select id="' + id + '" data-key="' + f.key + '">' + f.options.map((o) => '<option' + (v[f.key] === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select></label>';
      if (f.kind === 'date') return '<label>' + lab + '<input type="date" id="' + id + '" data-key="' + f.key + '" value="' + esc(v[f.key]) + '"></label>';
      if (f.kind === 'textarea' || f.kind === 'lines') return '<label>' + lab + '<textarea id="' + id + '" data-key="' + f.key + '" rows="' + (f.kind === 'lines' ? 4 : 3) + '"' + (f.kind === 'textarea' && f.max ? ' maxlength="' + f.max + '"' : '') + '>' + esc(v[f.key] || '') + '</textarea></label>';
      if (f.kind === 'photo' || f.kind === 'image') {
        const has = !!(eventAssets[typeId] || {})[f.key];
        return '<div class="file-field"><label>' + lab + '<input type="file" id="evf-' + f.key + '" data-asset="' + f.key + '" data-kind="' + f.kind + '" accept="image/*"></label>' +
          '<button type="button" class="btn ghost" data-clear-asset="' + f.key + '"' + (has ? '' : ' hidden') + '>Varsayılana dön</button><p class="note" id="evm-' + f.key + '" hidden></p>' +
          (f.kind === 'image' ? '<p class="note">Şeffaf PNG en iyi sonucu verir. Yalnız bu cihazda saklanır, hiçbir yere gönderilmez.</p>' : '<p class="note">Fotoğraf yalnız bu cihazda saklanır, hiçbir yere gönderilmez.</p>') + '</div>';
      }
      if (f.kind === 'checkbox') return '<label class="check-row"><input type="checkbox" id="' + id + '" data-key="' + f.key + '"' + (v[f.key] ? ' checked' : '') + '> ' + lab + '</label>';
      if (f.kind === 'slots') {
        const rows = v.slots.map((r, i) =>
          '<div class="slot-row' + (T.range ? '' : ' no-range') + (T.slotPlace === false ? ' no-place' : '') + '">' +
          '<input type="text" data-f="label" maxlength="20" placeholder="' + esc(T.slotLabelHint || 'Etiket (örn. 1. namaz)') + '" value="' + esc(r.label) + '">' +
          '<input type="text" data-f="time" inputmode="decimal" maxlength="6" placeholder="' + (T.range ? 'Başlangıç' : '06:45') + '" value="' + esc(r.time) + '">' +
          (T.range ? '<input type="text" data-f="timeTo" inputmode="decimal" maxlength="6" placeholder="Bitiş" value="' + esc(r.timeTo) + '">' : '') +
          (T.slotPlace === false ? '' : '<input type="text" data-f="place" maxlength="40" placeholder="Yer (isteğe bağlı)" value="' + esc(r.place) + '">') +
          (v.slots.length > 1 ? '<button type="button" data-del-slot="' + i + '" aria-label="Bu satırı sil" title="Sil">✕</button>' : '') + '</div>').join('');
        return '<div class="slots-edit"><p class="note">' + esc(f.label) + (f.hint ? ' — ' + esc(f.hint) : '') + '</p><div id="evSlots">' + rows + '</div>' +
          '<button type="button" id="addSlot" class="btn ghost"' + (v.slots.length >= T.maxRows ? ' hidden' : '') + '>+ Satır ekle</button></div>';
      }
      return '<label>' + lab + '<input type="text" id="' + id + '" data-key="' + f.key + '"' + (f.max ? ' maxlength="' + f.max + '"' : '') + ' value="' + esc(v[f.key] || '') + '"></label>';
    }).join('');
  }

  // Form alanlarını eventValues'a oku (yazarken formu yeniden çizmeden)
  function readEventForm() {
    const T = TY.getType(typeId), v = eventValues[typeId];
    T.fields.forEach((f) => {
      if (f.kind === 'slots') {
        v.slots = [...document.querySelectorAll('#evSlots .slot-row')].map((row) => {
          const g = (k) => { const e = row.querySelector('[data-f="' + k + '"]'); return e ? e.value : ''; };
          return { label: g('label'), time: g('time'), timeTo: g('timeTo'), place: g('place') };
        });
        return;
      }
      const el = $('#ev-' + f.key); if (!el) return;
      v[f.key] = f.kind === 'checkbox' ? el.checked : el.value;
    });
    store.set('poster.events', eventValues);
  }

  function setType(id) {
    if (!typeOk(id)) return;
    typeId = id; store.set('poster.type', id);
    tplId = pickTpl(id);
    syncTypeBar(); buildCards(); renderEventForm(); renderItems(); renderAll();
  }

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
    if (warns.length && w.hidden) $('#themeCard').open = true;   // a new warning must be seen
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
        const url = await P.photo.downscaleImage(f, 2000);
        bgPhotoUrl = url; bgMsg('');
        bgDim = P.photo.suggestDim(await P.photo.averageLuminance(url));
        $('#bgDim').value = String(Math.round(bgDim * 100));
        store.set('poster.bgDim', bgDim);
        keepPhoto('bg', url).then((ok) => { if (!ok) bgMsg(NOT_SAVED); });
      } catch (err) { e.target.value = ''; bgMsg(err && /resim/.test(err.message) ? err.message : 'Bu dosya resim olarak açılamadı. JPG veya PNG deneyin.'); }
      renderAll();
    });
    $('#bgDim').addEventListener('input', () => { bgDim = Number($('#bgDim').value) / 100; store.set('poster.bgDim', bgDim); renderAll(); });
    $('#bgClear').addEventListener('click', () => { bgPhotoUrl = null; $('#bgPhoto').value = ''; bgMsg(''); keepPhoto('bg', null); renderAll(); });
  }

  // Kimlik ve alt bilgi kartı
  const SUBELER = [{ sube: 'Enfield', address: '197–205 High Street, Ponders End, EN3 4DZ' }, { sube: 'Edmonton', address: '32-36 Claremont Street, N18 2RR' }];
  function buildIdent() {
    const ID = P.ident;
    const draw = () => {
      $('#tesList').innerHTML = ID.TESKILATLAR.map((t) => '<button type="button" class="chip' + (t.id === ident.teskilat ? ' on' : '') + '" data-tes="' + t.id + '">' + esc(t.label) + '</button>').join('');
      $('#birimList').innerHTML = '<button type="button" class="chip' + (!ident.birim ? ' on' : '') + '" data-birim="">Birim yok</button>' +
        ID.BIRIMLER.map((b) => '<button type="button" class="chip' + (b === ident.birim ? ' on' : '') + '" data-birim="' + esc(b) + '">' + esc(b) + '</button>').join('');
      $('#birimOzel').value = ID.BIRIMLER.includes(ident.birim) ? '' : ident.birim;
      $('#subeList').innerHTML = SUBELER.map((s) => '<button type="button" class="chip' + (ident.sube === s.sube ? ' on' : '') + '" data-sube="' + s.sube + '">' + s.sube + '</button>').join('');
      $('#identSube').value = ident.sube; $('#identWeb').value = ident.web; $('#identSocial').value = ident.social; $('#identEmail').value = ident.email;
    };
    const apply = (patch, redraw) => { ident = ID.validateIdent({ ...ident, ...patch }); store.set('poster.ident', ident); if (redraw) draw(); renderAll(); };
    $('#subeList').addEventListener('click', (e) => {
      const b = e.target.closest('[data-sube]'); if (!b) return;
      const s = SUBELER.find((x) => x.sube === b.dataset.sube);
      $('#address').value = s.address; $('#address').dispatchEvent(new Event('input', { bubbles: true }));
      apply({ sube: s.sube }, true);
    });
    $('#tesList').addEventListener('click', (e) => { const b = e.target.closest('[data-tes]'); if (b) apply({ teskilat: b.dataset.tes }, true); });
    $('#birimList').addEventListener('click', (e) => { const b = e.target.closest('[data-birim]'); if (b) apply({ birim: b.dataset.birim }, true); });
    $('#birimOzel').addEventListener('input', () => apply({ birim: $('#birimOzel').value }, false));
    $('#identSube').addEventListener('input', () => apply({ sube: $('#identSube').value }, false));
    $('#identWeb').addEventListener('input', () => apply({ web: $('#identWeb').value }, false));
    $('#identSocial').addEventListener('input', () => apply({ social: $('#identSocial').value }, false));
    $('#identEmail').addEventListener('input', () => apply({ email: $('#identEmail').value }, false));
    $('#identReset').addEventListener('click', () => { ident = ID.validateIdent(null); store.set('poster.ident', ident); draw(); renderAll(); });
    draw();
  }

  const saveForm = () => store.set('poster.form', { date: $('#date').value, time: $('#time').value, address: $('#address').value, guestName: $('#guestName').value, selected });

  // Bu türün (sabah veya etkinlik) tüm girdilerini varsayılana döndürür
  function resetPoster() {
    if (!window.confirm('Bu posterde yazdığınız her şey silinecek. Devam edilsin mi?')) return;
    if (typeId === 'sabah') {
      selected = []; photoUrl = null; $('#guestName').value = ''; $('#guestPhoto').value = ''; setPhotoMsg('');
      keepPhoto('guest', null); syncGuestClear();
      $('#time').value = '06:45'; $('#date').value = F.nextSunday(new Date());
      saveForm(); renderItems();
    } else {
      TY.getType(typeId).fields.filter((f) => f.kind === 'photo' || f.kind === 'image').forEach((f) => keepPhoto(assetSlot(typeId, f.key), null));
      eventValues[typeId] = freshValues(typeId); eventAssets[typeId] = {};
      store.set('poster.events', eventValues); renderEventForm();
    }
    renderAll();
  }

  function init() {
    const saved = store.get('poster.form', {}) || {};
    // a chosen date is kept until that day is over
    $('#date').value = F.dateParts(saved.date) && saved.date >= F.localIso(new Date()) ? saved.date : F.nextSunday(new Date());
    if (saved.time) $('#time').value = saved.time;
    if (saved.address) $('#address').value = saved.address;
    if (typeof saved.guestName === 'string') $('#guestName').value = saved.guestName.slice(0, 80);
    if (Array.isArray(saved.selected)) { const ok = new Set(allContent().map((x) => x.id)); selected = saved.selected.filter((id) => ok.has(id)); }
    placeOutputOptions();
    placeThemeCard();
    buildTypeBar();
    buildIdent();
    $('#hijri').checked = showHijri;
    $('#hijri').addEventListener('change', () => { showHijri = $('#hijri').checked; store.set('poster.hijri', showHijri); renderAll(); });
    $('#resetPoster').addEventListener('click', resetPoster);
    $('#hq').addEventListener('change', renderSummaries);
    // the options take room from the poster, so fit it again
    $('#dlOptions').addEventListener('toggle', renderAll);
    $('#fmtBar').addEventListener('click', (e) => { const b = e.target.closest('[data-fmt]'); if (!b || b.disabled) return; format = b.dataset.fmt; store.set('poster.format', format); renderAll(); });
    buildCards();
    renderEventForm();
    buildThemeCards();
    syncThemeControls();
    renderSaved();
    renderItems();
    renderAll();
    wireTheme();

    $('#typeBar').addEventListener('click', (e) => { const b = e.target.closest('.type-btn'); if (b) setType(b.dataset.type); });
    const evForm = $('#eventForm');
    ['input', 'change'].forEach((ev) => evForm.addEventListener(ev, (e) => {
      if (e.target && e.target.matches && e.target.matches('input[type=file]')) return;   // dosyalar kendi işleyicisinde
      readEventForm(); renderAll();
    }));
    evForm.addEventListener('change', async (e) => {
      const inp = e.target; if (!inp || !inp.matches || !inp.matches('input[type=file][data-asset]')) return;
      const f = inp.files && inp.files[0]; if (!f) return;
      const type = typeId, key = inp.dataset.asset, kind = inp.dataset.kind, msg = $('#evm-' + key);
      try {
        const url = await P.photo.downscaleImage(f, kind === 'image' ? 600 : 2000, { keepAlpha: kind === 'image' });
        eventAssets[type][key] = url;
        msg.hidden = true; msg.textContent = '';
        keepPhoto(assetSlot(type, key), url).then((ok) => { if (!ok) { msg.hidden = false; msg.textContent = NOT_SAVED; } });
      } catch (err) {
        inp.value = ''; msg.hidden = false;
        msg.textContent = err && /resim/.test(err.message) ? err.message : 'Bu dosya resim olarak açılamadı. JPG veya PNG deneyin.';
      }
      const clr = $('[data-clear-asset="' + key + '"]'); if (clr) clr.hidden = !eventAssets[typeId][key];
      renderAll();
    });
    evForm.addEventListener('click', (e) => {
      const T = TY.getType(typeId), v = eventValues[typeId];
      if (e.target.closest('#addSlot')) { readEventForm(); if (v.slots.length < T.maxRows) v.slots.push({ label: '', time: '', timeTo: '', place: '' }); store.set('poster.events', eventValues); renderEventForm(); renderAll(); return; }
      const clr = e.target.closest('[data-clear-asset]');
      if (clr) { const k = clr.dataset.clearAsset; delete eventAssets[typeId][k]; keepPhoto(assetSlot(typeId, k), null); const inp = $('#evf-' + k); if (inp) inp.value = ''; clr.hidden = true; renderAll(); return; }
      const del = e.target.closest('[data-del-slot]');
      if (del) { readEventForm(); v.slots.splice(Number(del.dataset.delSlot), 1); if (!v.slots.length) v.slots.push({ label: '', time: '', timeTo: '', place: '' }); store.set('poster.events', eventValues); renderEventForm(); renderAll(); }
    });
    $('#cards').addEventListener('click', (e) => {
      const c = e.target.closest('.tpl-card'); if (!c) return;
      tplId = c.dataset.id; tplByType[typeId] = tplId; store.set('poster.tplByType', tplByType); store.set('poster.tpl', tplByType.sabah || 'sade');
      selected = selected.slice(0, maxN()); saveForm(); renderItems(); renderAll();
    });
    ['#date', '#time', '#guestName', '#address'].forEach((s) => $(s).addEventListener('input', () => {
      saveForm();
      renderAll();
    }));
    $('#items').addEventListener('click', (e) => {
      const d = e.target.closest('[data-del]'); if (!d) return;
      e.preventDefault();
      const id = d.dataset.del;
      customItems = customItems.filter((x) => x.id !== id); store.set('poster.custom', customItems);
      selected = selected.filter((x) => x !== id); saveForm();
      renderItems(); renderAll();
    });
    $('#search').addEventListener('input', renderItems);
    $('#typeFilter').addEventListener('change', renderItems);
    $('#items').addEventListener('change', (e) => {
      const id = e.target.dataset && e.target.dataset.id; if (!id) return;
      selected = e.target.checked ? selected.concat(id).slice(0, maxN()) : selected.filter((x) => x !== id); saveForm();
      renderItems(); renderAll();
    });
    $('#guestPhoto').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      try {
        photoUrl = await P.photo.downscaleImage(f, 2000); setPhotoMsg('');
        keepPhoto('guest', photoUrl).then((ok) => { if (!ok) setPhotoMsg(NOT_SAVED); });
      }
      catch (err) { photoUrl = null; keepPhoto('guest', null); e.target.value = ''; setPhotoMsg(err.message); }
      syncGuestClear();
      renderAll();
    });
    $('#guestClear').addEventListener('click', () => { photoUrl = null; $('#guestPhoto').value = ''; setPhotoMsg(''); keepPhoto('guest', null); syncGuestClear(); renderAll(); });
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
    window.addEventListener('resize', () => { fitTypeArt(); renderAll(); });
    document.querySelector('.tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
    phone.addEventListener('change', () => { placeOutputOptions(); placeThemeCard(); fitTypeArt(); renderAll(); });
    restorePhotos();

    const setPrev = (on) => { document.querySelector('.side').classList.toggle('open', on); document.body.classList.toggle('prev-open', on); if (on) window.scrollTo(0, 0); renderAll(); };
    $('#mPrev').addEventListener('click', () => setPrev(true));
    $('#closePrev').addEventListener('click', () => setPrev(false));
    $('#mDl').addEventListener('click', () => $('#download').click());
    // Makes the PNG of the poster on screen; null when it is incomplete or the unverified text was not accepted
    const makePng = async (btns, question) => {
      const r = buildCurrent(); if (!r.ok) return null;
      if (typeId === 'sabah') {
        const bad = allContent().filter((x) => selected.includes(x.id) && x.verified === false);
        if (bad.length && !window.confirm('Seçili ayet/hadis metni henüz bir hoca tarafından kontrol edilmedi:\n\n' + bad.map((x) => '• ' + x.source).join('\n') + '\n\nMetin, Arapça yazım ve kaynağı kontrol ettiniz mi? ' + question)) return null;
      }
      const t = P.getTemplate(tplId), T = TY.getType(typeId), all = ['#download', '#mDl', '#share', '#mShare'].map($), labels = btns.map((b) => b.textContent);
      all.forEach((b) => { b.disabled = true; }); btns.forEach((b) => { b.textContent = 'Hazırlanıyor…'; });
      try {
        const fid = effFormat(t), size = curSize(t), hq = $('#hq').checked ? 2 : 1;
        const pr = fid === 'a4' ? hq : (FMT.find((f) => f[0] === fid)[2] / size.w) * hq;
        const name = F.fileNameFor(typeId === 'sabah' ? $('#date').value : eventValues[typeId].date, T.slug + (fid === 'a4' ? '' : '-' + fid));
        return { blob: await P.exportPng(t.render(r.state, size), { width: size.w, height: size.h, pixelRatio: pr }), name };
      } catch (err) {
        const errs = $('#errors'); errs.hidden = false;
        errs.innerHTML = '<li>PNG oluşturulamadı: ' + esc(err && err.message || err) + '</li>';
        const mErr = $('#mErr'); mErr.hidden = false; mErr.textContent = 'PNG oluşturulamadı: ' + (err && err.message || err);
        return null;
      } finally { btns.forEach((b, i) => { b.textContent = labels[i]; }); all.forEach((b) => { b.disabled = false; }); }
    };
    $('#download').addEventListener('click', async () => {
      const png = await makePng([$('#download'), $('#mDl')], 'Yine de indirilsin mi?');
      if (png) download(png.blob, png.name);
    });

    // Sharing hands the picture to WhatsApp and others through the phone's own share sheet. Browsers open that sheet only
    // shortly after a tap; when drawing took too long the picture is kept and the button asks for one more tap.
    const canShare = () => { try { return !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] }); } catch (e) { return false; } };
    if (canShare()) {
      const btns = [$('#share'), $('#mShare')], spans = btns.map((b) => b.querySelector('span'));
      let ready = null;
      const label = () => { btns.forEach((b) => b.classList.toggle('ready', !!ready)); spans.forEach((s) => { s.textContent = ready ? 'Hazır, gönder' : 'Paylaş'; }); };
      const drop = () => { if (ready) { ready = null; label(); } };
      ['input', 'change', 'click'].forEach((type) => document.addEventListener(type, (e) => { if (!e.target.closest('#share, #mShare')) drop(); }, true));
      const share = async () => {
        const file = ready || await makePng(spans, 'Yine de paylaşılsın mı?').then((png) => png && new File([png.blob], png.name, { type: 'image/png' }));
        if (!file) return;
        drop();
        try { await navigator.share({ files: [file] }); }
        catch (err) {
          if (err && err.name === 'AbortError') return; // the user closed the share sheet
          if (err && err.name === 'NotAllowedError') { ready = file; label(); return; }
          const mErr = $('#mErr'), errs = $('#errors'), text = 'Paylaşılamadı. Posteri indirip galeriden gönderebilirsiniz.';
          mErr.hidden = false; mErr.textContent = text; errs.hidden = false; errs.innerHTML = '<li>' + text + '</li>';
        }
      };
      btns.forEach((b) => { b.hidden = false; b.addEventListener('click', share); });
      $('#mDl').textContent = 'İndir'; // two buttons share the phone's bar
    }
  }

  document.fonts.ready.then(init);
})();
