(function () {
  // Kandil geceleri: beş mübarek gece, başlık ve "... bağlayan gece" satırı kendiliğinden yazılır.
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const TY = isNode ? require('./types.js') : window.Poster.types;
  const clip = TY.clip;

  // ay/gun: kandil akşamını izleyen günün hicrî tarihi (gece, ertesi günden sayılır)
  const KANDILLER = [
    { ad: 'Regaib Kandili', bir: 'Regaib', iki: 'Kandili', soz: 'Üç ayların müjdecisi', ay: 7, gun: 0 },
    { ad: 'Miraç Kandili', bir: 'Miraç', iki: 'Kandili', soz: 'İsrâ ve Miraç gecesi', ay: 7, gun: 27 },
    { ad: 'Berat Kandili', bir: 'Berat', iki: 'Kandili', soz: 'Af ve mağfiret gecesi', ay: 8, gun: 15 },
    { ad: 'Kadir Gecesi', bir: 'Kadir', iki: 'Gecesi', soz: 'Bin aydan hayırlı gece', ay: 9, gun: 27 },
    { ad: 'Mevlid Kandili', bir: 'Mevlid', iki: 'Kandili', soz: 'Âlemlere rahmet Efendimiz', ay: 3, gun: 12 }
  ];
  const BAG = ['Pazarı Pazartesiye', 'Pazartesiyi Salıya', 'Salıyı Çarşambaya', 'Çarşambayı Perşembeye', 'Perşembeyi Cumaya', 'Cumayı Cumartesiye', 'Cumartesiyi Pazara'];
  const utc = (iso) => new Date(iso + 'T12:00:00Z');
  const iso = (d) => d.toISOString().slice(0, 10);
  const plus = (s, n) => { const d = utc(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };

  let fmt = null;
  function hijriOf(day) {
    try {
      fmt = fmt || new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', timeZone: 'UTC' });
      const o = {}; fmt.formatToParts(utc(day)).forEach((p) => { o[p.type] = Number(p.value); });
      return o.month >= 1 && o.day >= 1 ? o : null;
    } catch (err) { return null; }
  }
  function isNight(k, day) {
    const next = plus(day, 1), h = hijriOf(next);
    if (!h || h.month !== k.ay) return false;
    return k.gun ? h.day === k.gun : utc(day).getUTCDay() === 4 && h.day <= 7;
  }
  // day dahil, sonraki ilk kandil akşamı (bulunamazsa null)
  function nextNight(k, day) { for (let i = 0; i < 390; i++) { const d = plus(day, i); if (isNight(k, d)) return d; } return null; }
  function upcoming(day) { return KANDILLER.map((k) => ({ k, date: nextNight(k, day) })).filter((x) => x.date).sort((a, b) => (a.date < b.date ? -1 : 1))[0] || null; }

  const kandil = {
    id: 'kandil', label: 'Kandil geceleri', slug: 'kandil',
    motif: 'yildiz', bismillah: false, maxNotes: 0, maxRows: 1, range: false, guest: false, slotPlace: false,
    fields: [
      { key: 'kandil', kind: 'select', label: 'Kandil', options: KANDILLER.map((k) => k.ad), def: 'Regaib Kandili' },
      { key: 'date', kind: 'date', label: 'Kandil akşamının tarihi' },
      { key: 'saat', kind: 'text', label: 'Başlangıç saati (boş bırakılabilir)', def: '19:30', max: 12 },
      { key: 'program', kind: 'lines', label: 'Program (her satıra bir madde, en fazla 5; başına saat yazılabilir)', def: "Kur'an-ı Kerim tilaveti\nSohbet\nYatsı namazı\nTesbih namazı ve dua", max: 5 },
      { key: 'mesaj', kind: 'textarea', label: 'Davet cümlesi', def: 'Bu mübarek geceyi camimizde birlikte ihya edelim.', max: 140 },
      { key: 'cta', kind: 'text', label: 'Alt yazı', def: 'Tüm cemaatimiz davetlidir', max: 40 }
    ],
    // Yeni form: sıradaki kandil ve tarihi
    fresh(today) { const u = upcoming(today); return u ? { kandil: u.k.ad, date: u.date } : {}; },
    build(values, ctx) {
      const v = values || {}, errors = [], warnings = [];
      const k = KANDILLER.find((x) => x.ad === v.kandil) || KANDILLER[0];
      const parts = F.dateParts(v.date);
      if (!parts) errors.push('Lütfen geçerli bir tarih seçin.');
      const t = String(v.saat || '').trim(), timeColon = t ? F.formatTime(t, 'colon') : '';
      if (t && !timeColon) errors.push('Saat geçersiz. Örnek: 19:30');
      const rows = String(v.program || '').split('\n').map((x) => x.trim()).filter(Boolean);
      if (rows.length > 5) errors.push('Program en fazla 5 madde olabilir.');
      if (errors.length) return { ok: false, errors };

      if (![-1, 0, 1].some((n) => isNight(k, plus(v.date, n)))) {
        const near = nextNight(k, plus(v.date, -20)), p = near && F.dateParts(near);
        if (p) warnings.push(k.ad + ' bu tarihe denk gelmiyor olabilir. Hesaba göre: ' + F.dateShort(near) + ' ' + near.slice(0, 4) + ' ' + p.dayName + ' akşamı. Takviminizden kontrol edin.');
      }
      return {
        ok: true, warnings,
        state: {
          type: 'kandil', name: k.ad, first: k.bir, second: k.iki, phrase: k.soz,
          night: BAG[utc(v.date).getUTCDay()] + ' bağlayan gece', timeColon,
          program: rows.map((r) => { const m = r.match(/^(\d{1,2}[:.]\d{2})\s+(.+)$/), tm = m && F.formatTime(m[1], 'colon'); return tm ? { time: tm, text: clip(m[2], 44) } : { time: '', text: clip(r, 44) }; }),
          message: clip(v.mesaj, 140), cta: clip(v.cta, 40),
          greeting: k.iki === 'Gecesi' ? 'Kadir Geceniz mübarek olsun' : 'Kandiliniz mübarek olsun',
          dayName: parts.dayName, dayUpper: parts.dayUpper, dateUpper: parts.dateUpper, hijriUpper: parts.hijriUpper,
          ...TY.baseState(ctx || {})
        }
      };
    }
  };

  TY.register(kandil);
  const api = { kandil, KANDILLER, isNight, nextNight, upcoming };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).kandil = api;
})();
