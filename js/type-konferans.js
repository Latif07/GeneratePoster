(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const TY = isNode ? require('./types.js') : window.Poster.types;
  const clip = TY.clip;

  const QR_NOTE = 'QR kodu okut ve ücretsiz kayıt ol!';

  const def = {
    id: 'konferans', label: 'Konferans', slug: 'konferans',
    motif: 'yildiz', bismillah: false, maxNotes: 0, maxRows: 2, range: true, guest: false, slotPlace: false, slotLabelHint: 'Gün (örn. Cumartesi)',
    fields: [
      { key: 'eyebrow', kind: 'text', label: 'Seri adı / üst başlık (isteğe bağlı)', max: 50 },
      { key: 'tag', kind: 'text', label: 'Etiket', def: 'KONFERANS', max: 20 },
      { key: 'title', kind: 'text', label: 'Başlık', def: '', max: 60, required: true },
      { key: 'script', kind: 'text', label: 'Vurgulu alt başlık (isteğe bağlı)', max: 40 },
      { key: 'subtitle', kind: 'text', label: 'Açıklama satırı (isteğe bağlı)', max: 80 },
      { key: 'speakerLabel', kind: 'text', label: 'Konuşmacı etiketi', def: 'Konuşmacı', max: 20 },
      { key: 'speakerTitle', kind: 'text', label: 'Unvan (örn. Prof. Dr.)', max: 24 },
      { key: 'speakerName', kind: 'text', label: 'Konuşmacı adı', max: 40 },
      { key: 'speakerNote', kind: 'text', label: 'Konuşmacı notu (örn. Moderatör: …)', max: 60 },
      { key: 'speakerPhoto', kind: 'photo', label: 'Konuşmacı fotoğrafı' },
      { key: 'date', kind: 'date', label: 'Tarih' },
      { key: 'dateEnd', kind: 'date', label: 'Bitiş tarihi (çok günlü ise, isteğe bağlı)' },
      { key: 'slots', kind: 'slots', label: 'Saat', hint: 'Birden fazla gün/oturum varsa satır ekleyin (etiket: Cumartesi gibi).' },
      { key: 'venue', kind: 'text', label: 'Mekân (örn. konferans salonu)', max: 60 },
      { key: 'venueAddress', kind: 'text', label: 'Mekân adresi', max: 80 },
      { key: 'qrUrl', kind: 'text', label: 'QR kod bağlantısı (isteğe bağlı, en fazla 200 karakter)' },
      { key: 'qrNote', kind: 'text', label: 'QR notu', def: QR_NOTE, max: 40 },
      { key: 'badge', kind: 'text', label: 'Rozet (örn. ÜCRETSİZ, isteğe bağlı)', max: 24 },
      { key: 'partnerLogo', kind: 'image', label: 'Ek kurum logosu (isteğe bağlı)' }
    ],
    build(values, ctx) {
      const v = values || {}, c = ctx || {}, assets = c.assets || {};
      const errors = [];
      let parts = F.dateParts(v.date);
      if (!parts) errors.push('Lütfen geçerli bir tarih seçin.');
      else if (v.dateEnd) {
        const r = F.dateRange(v.date, v.dateEnd);
        if (r) parts = r; else errors.push('Bitiş tarihi başlangıçtan sonra olmalı.');
      }
      const title = clip(v.title, 60);
      if (!title) errors.push('Başlık gerekli.');
      const sl = TY.buildSlots(v.slots, def);
      errors.push(...sl.errors);
      const qrUrl = String(v.qrUrl == null ? '' : v.qrUrl).trim();
      if (qrUrl.length > 200) errors.push('Bağlantı çok uzun (en fazla 200 karakter). Kısaltılmış bir bağlantı kullanın.');
      if (errors.length) return { ok: false, errors };

      const sname = clip(v.speakerName, 40), stitle = clip(v.speakerTitle, 24), snote = clip(v.speakerNote, 60);
      const photo = assets.speakerPhoto || null;
      const speaker = sname || photo
        ? { label: typeof v.speakerLabel === 'string' ? clip(v.speakerLabel, 20) : 'Konuşmacı', title: stitle, name: sname, note: snote, photoUrl: photo }
        : null;
      return {
        ok: true,
        state: {
          type: 'konferans',
          eyebrow: clip(v.eyebrow, 50),
          tag: typeof v.tag === 'string' ? clip(v.tag, 20) : 'KONFERANS',
          title, script: clip(v.script, 40), subtitle: clip(v.subtitle, 80),
          speaker,
          dayName: parts.dayName, dayUpper: parts.dayUpper, dateUpper: parts.dateUpper, hijriUpper: parts.hijriUpper,
          slots: sl.slots,
          venue: clip(v.venue, 60), venueAddress: clip(v.venueAddress, 80),
          qrUrl, qrNote: typeof v.qrNote === 'string' ? clip(v.qrNote, 40) : QR_NOTE,
          badge: clip(v.badge, 24),
          partnerLogoUrl: assets.partnerLogo || null,
          ...TY.baseState(c)
        }
      };
    }
  };

  TY.register(def);
  if (isNode) module.exports = def;
})();
