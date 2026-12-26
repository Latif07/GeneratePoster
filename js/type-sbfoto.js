(function () {
  // "Sabah buluşması (fotoğraflı)": ortada büyük fotoğraf, iki satır başlık (örn. Babalarla Oğullar / Annelerle Kızlar)
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const TY = isNode ? require('./types.js') : window.Poster.types;
  const clip = TY.clip;

  const sbfoto = {
    id: 'sbfoto', label: 'Sabah buluşması (fotoğraflı)', slug: 'sabah-bulusmasi', group: 'program',
    motif: 'yildiz', bismillah: false, maxNotes: 0, maxRows: 1, range: false, guest: false, slotPlace: false,
    fields: [
      { key: 'baslik', kind: 'textarea', label: 'Başlık (en fazla 3 satır, satır ≤24 karakter)', def: 'BABALARLA OĞULLAR\nANNELERLE KIZLAR', max: 80 },
      { key: 'alt', kind: 'text', label: 'Altın şerit yazısı', def: 'SABAH NAMAZI BULUŞMASI', max: 40 },
      { key: 'date', kind: 'date', label: 'Tarih' },
      { key: 'time', kind: 'text', label: 'Saat', def: '07:30', max: 12 },
      { key: 'foto', kind: 'photo', label: 'Ortadaki fotoğraf (boşsa çizim kullanılır)' },
      { key: 'siluet', kind: 'checkbox', label: 'Baba-oğul / anne-kız silüetlerini gizle' }
    ],
    build(values, ctx) {
      const v = values || {}, c = ctx || {}, assets = c.assets || {};
      const errors = [];
      const parts = F.dateParts(v.date);
      if (!parts) errors.push('Lütfen geçerli bir tarih seçin.');
      const raw = String(v.baslik || '').split('\n').map((x) => x.trim()).filter(Boolean);
      if (!raw.length) errors.push('Başlık gerekli.');
      if (raw.length > 3) errors.push('Başlık en fazla 3 satır olabilir.');
      const t = String(v.time || '').trim();
      const timeColon = t ? F.formatTime(t, 'colon') : '';
      if (t && !timeColon) errors.push('Saat geçersiz. Örnek: 07:30');
      if (errors.length) return { ok: false, errors };
      return {
        ok: true,
        state: {
          type: 'sbfoto',
          titleLines: raw.map((x) => clip(x, 24).toLocaleUpperCase('tr')), banner: clip(v.alt, 40).toLocaleUpperCase('tr'),
          timeColon, photoUrl: assets.foto || null, silhouettes: !v.siluet,
          dayName: parts.dayName, dayUpper: parts.dayUpper, dateUpper: parts.dateUpper, hijriUpper: parts.hijriUpper,
          ...TY.baseState(c)
        }
      };
    }
  };

  TY.register(sbfoto);
  const api = { sbfoto };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).sbfoto = api;
})();
