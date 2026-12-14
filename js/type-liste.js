(function () {
  // İki hazır program türü: "Program listesi" (kandil / gece gibi saatli madde listesi) ve "Haftalık program" (bölümlü haftalık çizelge).
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const TY = isNode ? require('./types.js') : window.Poster.types;
  const clip = TY.clip;

  const lineList = (s, n, w) => String(s || '').split('\n').map((x) => clip(x, w)).filter(Boolean).slice(0, n);
  const qrCheck = (v, errors) => {
    const qrUrl = String(v.qrUrl == null ? '' : v.qrUrl).trim();
    if (qrUrl.length > 200) errors.push('QR bağlantısı çok uzun (en fazla 200 karakter). Kısaltılmış bir bağlantı kullanın.');
    return qrUrl;
  };

  // Program listesi simgesi: satırdaki anahtar sözcüğe göre
  function iconFor(text) {
    const x = String(text).toLocaleLowerCase('tr');
    if (/kur.an|tilavet|hatim|mukabele|kitap|ders/.test(x)) return 'kitap';
    if (/ilahi|müzik|nasheed|kaside|konser/.test(x)) return 'nota';
    if (/sohbet|konuşma|söyleşi|panel|seminer|vaaz/.test(x)) return 'sohbet';
    if (/çay|ikram|kahvaltı|yemek|iftar|çorba|tatlı/.test(x)) return 'fincan';
    if (/tesbih|zikir|salavat|dua|namaz/.test(x)) return 'tesbih';
    return 'yildiz';
  }

  const plist = {
    id: 'plist', label: 'Program listesi (kandil, gece…)', slug: 'program-listesi', group: 'program',
    motif: 'yildiz', bismillah: false, maxNotes: 0, maxRows: 1, range: false, guest: false, slotPlace: false,
    fields: [
      { key: 'baslik', kind: 'textarea', label: 'Başlık (en fazla 3 satır, satır ≤16 karakter)', def: 'Regaib\nKandili', max: 60 },
      { key: 'alt', kind: 'text', label: 'Alt başlık', def: 'MANEVÎ BULUŞMAMIZA DAVETLİSİNİZ', max: 60 },
      { key: 'date', kind: 'date', label: 'Tarih' },
      { key: 'dateEnd', kind: 'date', label: 'Bitiş tarihi (çok günlü ise, isteğe bağlı)' },
      { key: 'progBaslik', kind: 'text', label: 'Liste başlığı', def: 'PROGRAM', max: 20 },
      { key: 'maddeler', kind: 'lines', label: 'Program maddeleri (her satıra bir madde, en fazla 7; satır ≤44 karakter; simge sözcüğe göre seçilir)', def: "19:00 Kur'an-ı Kerim Tilaveti\nKandil Özel Sohbeti\n20:00 Dua ve Yatsı Namazı\nÇay ve İkram\nTesbih Namazı", max: 7 },
      { key: 'yer', kind: 'text', label: 'Yer', def: 'ICMG Enfield Eğitim Merkezi', max: 44 },
      { key: 'adres', kind: 'text', label: 'Adres', def: '197–205 High Street, Ponders End, EN3 4DZ', max: 70 },
      { key: 'foto', kind: 'photo', label: 'Sağ üst fotoğraf (boşsa hazır cami çizimi kullanılır)' },
      { key: 'qrUrl', kind: 'text', label: 'QR kod bağlantısı (isteğe bağlı, en fazla 200 karakter)' },
      { key: 'qrNote', kind: 'text', label: 'QR notu (örn. Kayıt için okutun)', max: 40 }
    ],
    build(values, ctx) {
      const v = values || {}, c = ctx || {}, assets = c.assets || {};
      const errors = [];
      let parts = F.dateParts(v.date);
      if (!parts) errors.push('Lütfen geçerli bir tarih seçin.');
      else if (v.dateEnd) { const r = F.dateRange(v.date, v.dateEnd); if (r) parts = r; else errors.push('Bitiş tarihi başlangıçtan sonra olmalı.'); }
      const raw = String(v.baslik || '').split('\n').map((x) => x.trim()).filter(Boolean);
      if (!raw.length) errors.push('Başlık gerekli.');
      if (raw.length > 3) errors.push('Başlık en fazla 3 satır olabilir.');
      const qrUrl = qrCheck(v, errors);
      if (errors.length) return { ok: false, errors };
      const items = lineList(v.maddeler, 7, 44).map((text) => ({ text, icon: iconFor(text) }));
      return {
        ok: true,
        state: {
          type: 'plist',
          titleLines: raw.map((x) => clip(x, 16)),
          sub: clip(v.alt, 60), progTitle: typeof v.progBaslik === 'string' ? clip(v.progBaslik, 20) : 'PROGRAM',
          items, place: clip(v.yer, 44), placeAddr: clip(v.adres, 70),
          photoUrl: assets.foto || null,
          dateRaw: F.dateShort(v.date, v.dateEnd), dayName: parts.dayName, dayUpper: parts.dayUpper, dateUpper: parts.dateUpper, hijriUpper: parts.hijriUpper,
          qrUrl, qrNote: clip(v.qrNote, 40),
          ...TY.baseState(c)
        }
      };
    }
  };

  // Haftalık program: 4 bölüm, her satır "Gün | Yer | Etkinlik | Etiket | Saat"
  const HF_ROW = 'Her satır: Gün | Yer | Etkinlik | Etiket | Saat (örn. Pazartesi | Camii\'de | Eğitim Grubu | Yetişkinler | 19:30-21:30)';
  const HF = [
    ['ERKEKLER', "Pazartesi | Camii'de | Yetişkin Eğitim Grubu | Yetişkinler | 19:30-21:30\nCuma akşamı | | Ev Sohbetleri | Yetişkinler | 19:30-21:30\nPazar akşamı | | Gençlerle Ev Sohbeti | Gençler | 19:00-21:00"],
    ['HANIMLAR & GENÇ KIZLAR', "Çarşamba | Camii'de | Hanımlara Sohbet | Hanımlar | 12:00-14:00\nPerşembe | Camii'de | Yetişkin Eğitim Kursu | Hanımlar | 10:00-14:00\nCuma | Camii'de | Yetişkin Eğitim Kursu | Genç Kızlar | 18:30-21:30\nPazar | Camii'de | İhsan Sohbeti | Genç Kızlar | 18:30-20:00"],
    ['HERKES', "Pazar | Camii'de | Sabah Namazı Buluşmaları | Herkes | Namaz vaktinde"],
    ['', "Hafta sonu | Camii'de | Çocuklara Özel Eğitim | Çocuklar | 09:30-18:15"]
  ];
  const HF_MAX_ROWS = 12;
  const hfFields = [
    { key: 'baslik', kind: 'text', label: 'Başlık', def: 'HAFTALIK PROGRAM', max: 30 },
    { key: 'alt', kind: 'text', label: 'Alt başlık', def: 'ICMG Enfield Eğitim Merkezi', max: 50 }
  ];
  HF.forEach((h, i) => {
    hfFields.push({ key: 's' + (i + 1) + 't', kind: 'text', label: (i + 1) + '. bölüm adı' + (i === 3 ? ' (koyu vurgulu bölüm; boş bırakılabilir)' : ' (boşsa bölüm gizlenir)'), def: h[0], max: 30 });
    hfFields.push({ key: 's' + (i + 1), kind: 'lines', label: (i + 1) + '. bölüm satırları (en fazla 5). ' + (i === 0 ? HF_ROW : ''), def: h[1], max: 5 });
  });

  function parseTime(raw) {
    const t = clip(raw, 24);
    if (!t) return '';
    const m = t.match(/^(\d{1,2}[:.]\d{2})\s*[-–—]\s*(\d{1,2}[:.]\d{2})$/);
    if (m) { const a = F.formatTime(m[1], 'colon'), b = F.formatTime(m[2], 'colon'); return a && b ? a + ' – ' + b : t; }
    if (/^\d{1,2}[:.]\d{2}$/.test(t)) return F.formatTime(t, 'colon') || t;
    return t;
  }

  const haftalik = {
    id: 'haftalik', label: 'Haftalık program', slug: 'haftalik-program', group: 'program',
    motif: 'yildiz', bismillah: false, maxNotes: 0, maxRows: 1, range: false, guest: false, slotPlace: false,
    fields: hfFields,
    build(values, ctx) {
      const v = values || {}, c = ctx || {};
      const errors = [];
      const sections = [];
      let total = 0;
      HF.forEach((_, i) => {
        const key = 's' + (i + 1);
        const rows = [];
        String(v[key] || '').split('\n').slice(0, 5).forEach((line, li) => {
          if (!line.trim()) return;
          const col = line.split('|').map((x) => x.trim());
          if (col.length < 3 || !col[2]) { errors.push((i + 1) + '. bölüm, satır ' + (li + 1) + ': "Gün | Yer | Etkinlik | Etiket | Saat" biçiminde yazın (en az 3 bölüm).'); return; }
          rows.push({ gun: clip(col[0], 20), yer: clip(col[1], 20), etkinlik: clip(col[2], 40), etiket: clip(col[3], 20), saat: parseTime(col[4]) });
        });
        total += rows.length;
        if (rows.length) sections.push({ n: i + 1, title: typeof v[key + 't'] === 'string' ? clip(v[key + 't'], 30) : HF[i][0], rows });
      });
      if (!total && !errors.length) errors.push('En az bir program satırı girin.');
      if (total > HF_MAX_ROWS) errors.push('Toplam en fazla ' + HF_MAX_ROWS + ' satır olabilir (şu an ' + total + ').');
      const title = typeof v.baslik === 'string' ? clip(v.baslik, 30) : 'HAFTALIK PROGRAM';
      if (!title) errors.push('Başlık gerekli.');
      if (errors.length) return { ok: false, errors };
      return {
        ok: true,
        state: {
          type: 'haftalik', title, sub: typeof v.alt === 'string' ? clip(v.alt, 50) : '',
          sections, total, dayName: '', dayUpper: '', dateUpper: '', hijriUpper: '',
          ...TY.baseState(c)
        }
      };
    }
  };

  TY.register(plist);
  TY.register(haftalik);
  const api = { plist, haftalik, iconFor, parseTime };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).liste = api;
})();
