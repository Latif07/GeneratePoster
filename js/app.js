(function () {
  const P = window.Poster, F = P.format;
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

  const allContent = () => P.content.mergeCustom(P.content.CONTENT, customItems);
  const formValues = () => ({
    date: $('#date').value, time: $('#time').value, itemIds: selected,
    guestName: $('#guestName').value, guestPhotoUrl: photoUrl, address: $('#address').value, content: allContent()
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
    $('#addrNo').textContent = t.guest ? '5' : '4';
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

  function init() {
    $('#date').value = F.nextSunday(new Date());
    const saved = store.get('poster.form', {});
    if (saved.time) $('#time').value = saved.time;
    if (saved.address) $('#address').value = saved.address;
    buildCards();
    renderItems();
    renderAll();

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
