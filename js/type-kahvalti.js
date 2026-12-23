(function () {
  // "Kahvaltı / ikram programı": fotoğraflı davet afişi (aile kahvaltısı, iftar, kermes yemeği…)
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const TY = isNode ? require('./types.js') : window.Poster.types;
  const clip = TY.clip;

  const kahvalti = {
    id: 'kvfoto', label: 'Fotoğraflı davet (kahvaltı, ikram…)', slug: 'fotografli-davet', group: 'program',
    motif: 'yildiz', bismillah: false, maxNotes: 0, maxRows: 1, range: false, guest: false, slotPlace: false,
    fields: [
      { key: 'ust', kind: 'text', label: 'Üst satır', def: 'ICMG ENFIELD · ÖĞRENCİ VE VELİ BULUŞMASI', max: 60 },
      { key: 'slogan', kind: 'text', label: 'El yazısı söz', def: 'Pazar sofrasında buluşalım', max: 40 },
      { key: 'baslik', kind: 'textarea', label: 'Büyük başlık (en fazla 3 satır, satır ≤14 karakter)', def: 'AİLE\nKAHVALTISI', max: 42 },
      { key: 'date', kind: 'date', label: 'Tarih' },
      { key: 'time', kind: 'text', label: 'Saat', def: '10:30', max: 12 },
      { key: 'davet', kind: 'text', label: 'Davet cümlesi', def: 'Öğrencilerimiz ve velilerimiz ailecek davetlidir.', max: 70 },
      { key: 'not', kind: 'text', label: 'Alt not (isteğe bağlı)', def: 'Dilerseniz ikramlıklarınızla kahvaltımıza katkıda bulunabilirsiniz.', max: 90 },
      { key: 'foto1', kind: 'photo', label: 'Ana fotoğraf (büyük; boşsa çizim kullanılır)' },
      { key: 'foto2', kind: 'photo', label: 'Küçük fotoğraf 1' },
      { key: 'foto3', kind: 'photo', label: 'Küçük fotoğraf 2' },
      { key: 'foto4', kind: 'photo', label: 'Küçük fotoğraf 3' }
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
      if (t && !timeColon) errors.push('Saat geçersiz. Örnek: 10:30');
      if (errors.length) return { ok: false, errors };
      return {
        ok: true,
        state: {
          type: 'kvfoto',
          top: clip(v.ust, 60), slogan: clip(v.slogan, 40), titleLines: raw.map((x) => clip(x, 14).toLocaleUpperCase('tr')),
          timeColon, davet: clip(v.davet, 70), note: clip(v.not, 90),
          photos: [assets.foto1 || null, assets.foto2 || null, assets.foto3 || null, assets.foto4 || null],
          dayName: parts.dayName, dayUpper: parts.dayUpper, dateUpper: parts.dateUpper, hijriUpper: parts.hijriUpper,
          ...TY.baseState(c)
        }
      };
    }
  };

  TY.register(kahvalti);
  const api = { kahvalti };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).kahvalti = api;
})();
