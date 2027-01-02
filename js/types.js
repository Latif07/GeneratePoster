(function () {
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const TH = isNode ? require('./theme.js') : window.Poster.theme;
  const ST = isNode ? require('./state.js') : window.Poster;   // clampDim

  const BAYRAMLAR = ['Ramazan Bayramı', 'Kurban Bayramı'];
  const TEBRIK = 'Bayramınız mübarek olsun.';
  const QR_FIELDS = [
    { key: 'qrUrl', kind: 'text', label: 'QR kod bağlantısı (isteğe bağlı, en fazla 200 karakter)' },
    { key: 'qrNote', kind: 'text', label: 'QR notu (örn. Kayıt için okutun)', max: 40 }
  ];
  const DATE_END = { key: 'dateEnd', kind: 'date', label: 'Bitiş tarihi (çok günlü ise, isteğe bağlı)' };
  const SLOTS = (label, hint) => ({ key: 'slots', kind: 'slots', label, hint });

  const TYPES = [
    { id: 'sabah', label: 'Sabah namazı', slug: 'sabah-namazi', fields: [], motif: 'mosque', bismillah: false, maxNotes: 0, maxRows: 1, range: false, guest: false },
    { id: 'bayram', label: 'Bayram namazı', slug: 'bayram-namazi', motif: 'mosque', bismillah: true, maxNotes: 0, maxRows: 3, range: false, guest: false,
      fields: [
        { key: 'bayram', kind: 'select', label: 'Bayram', options: BAYRAMLAR, def: BAYRAMLAR[0] },
        { key: 'script', kind: 'text', label: 'Vurgulu kelime', def: 'Namazı', max: 24 },
        { key: 'date', kind: 'date', label: 'Bayramın 1. günü' },
        SLOTS('Namaz saatleri', 'Birden fazla saat veya yer varsa satır ekleyin.'),
        { key: 'tebrik', kind: 'text', label: 'Tebrik satırı', def: TEBRIK, max: 50 }
      ] },
    { id: 'bayramlasma', label: 'Bayramlaşma', slug: 'bayramlasma', motif: 'hilal', bismillah: true, maxNotes: 4, maxRows: 2, range: false, guest: false,
      fields: [
        { key: 'title', kind: 'text', label: 'Başlık', def: 'Bayramlaşma', max: 40 },
        { key: 'script', kind: 'text', label: 'Vurgulu kelime', def: 'Buluşması', max: 24 },
        { key: 'date', kind: 'date', label: 'Tarih' },
        SLOTS('Saat ve yer', 'Birden fazla saat veya yer varsa satır ekleyin.'),
        { key: 'notes', kind: 'lines', label: 'Program / ikram notları (her satır ayrı, en fazla 4; satır ≤40 karakter)', max: 4 },
        { key: 'tebrik', kind: 'text', label: 'Tebrik satırı', def: TEBRIK, max: 50 }, ...QR_FIELDS
      ] },
    { id: 'kermes', label: 'Kermes', slug: 'kermes', motif: 'kermes', bismillah: false, maxNotes: 8, maxRows: 3, range: true, guest: false,
      fields: [
        { key: 'title', kind: 'text', label: 'Başlık', def: 'Kermes', max: 40 },
        { key: 'script', kind: 'text', label: 'Vurgulu kelime', def: 'Şenliği', max: 24 },
        { key: 'date', kind: 'date', label: 'Tarih' }, DATE_END,
        SLOTS('Saat aralığı ve yer', 'Birden fazla gün için satır ekleyin (etiket: Cumartesi gibi).'),
        { key: 'notes', kind: 'lines', label: 'Neler var? (her satır ayrı, en fazla 8; satır ≤40 karakter)', max: 8 },
        { key: 'benefit', kind: 'text', label: 'Kimin yararına (isteğe bağlı)', max: 40 },
        { key: 'badge', kind: 'checkbox', label: 'Giriş ücretsiz rozeti' }, ...QR_FIELDS
      ] },
    { id: 'etkinlik', label: 'Ekstra etkinlik', slug: 'etkinlik', motif: 'yildiz', bismillah: false, maxNotes: 0, maxRows: 3, range: true, guest: true,
      fields: [
        { key: 'title', kind: 'text', label: 'Başlık', def: '', max: 40, required: true },
        { key: 'script', kind: 'text', label: 'Vurgulu kelime (isteğe bağlı)', def: '', max: 24 },
        { key: 'date', kind: 'date', label: 'Tarih' }, DATE_END,
        SLOTS('Saat ve yer', 'Birden fazla saat veya yer varsa satır ekleyin.'),
        { key: 'description', kind: 'textarea', label: 'Açıklama (en fazla 200 karakter)', max: 200 }, ...QR_FIELDS
      ] }
  ];

  const getType = (id) => TYPES.find((t) => t.id === id) || TYPES[0];

  function defaultValues(typeId) {
    const v = { date: '', slots: [{ label: '', time: '', timeTo: '', place: '' }] };
    getType(typeId).fields.forEach((f) => { if (f.kind === 'checkbox') v[f.key] = false; else if (f.def !== undefined) v[f.key] = f.def; else if (f.kind === 'lines' || f.kind === 'text' || f.kind === 'textarea') v[f.key] = ''; });
    return v;
  }

  const clip = (s, n) => String(s == null ? '' : s).trim().slice(0, n);

  // Saat/yer satırları: boş satırlar atılır, geçersiz saat/aralık ve eksik saat için Türkçe hata üretir (satır no 1'den)
  function buildSlots(rows, T) {
    const slots = [], errors = [];
    (Array.isArray(rows) ? rows : []).forEach((row, i) => {
      const r = row || {};
      const label = clip(r.label, 20), time = clip(r.time, 12), timeTo = T.range ? clip(r.timeTo, 12) : '', place = T.slotPlace === false ? '' : clip(r.place, 40);
      if (!label && !time && !timeTo && !place) return;
      const n = i + 1;
      if (!time) { errors.push('Saat gerekli (satır ' + n + ').'); return; }
      const ok1 = F.formatTime(time, 'colon');
      const ok2 = timeTo ? F.formatTime(timeTo, 'colon') : null;
      if (!ok1 || (timeTo && !ok2)) { errors.push('Saat geçersiz (satır ' + n + '). Örnek: 06:45'); return; }
      if (slots.length < T.maxRows) slots.push({
        label, place,
        timeColon: ok1 + (ok2 ? ' – ' + ok2 : ''),
        timeDot: F.formatTime(time, 'dot') + (timeTo ? ' – ' + F.formatTime(timeTo, 'dot') : '')
      });
    });
    if (!slots.length && !errors.length) errors.push('En az bir saat girin.');
    return { slots, errors };
  }

  // Tema, fotoğraf zemini ve adres: tüm etkinlik durumlarında ortak alanlar
  function baseState(c) {
    const x = c || {};
    return {
      address: clip(x.address, 120),
      themeStyle: TH.themeToStyle(TH.validateTheme(x.theme || TH.DEFAULT_THEME)),
      bgPhotoUrl: x.bgPhotoUrl || null,
      bgDim: ST.clampDim(x.bgDim)
    };
  }

  // Yeni tür ekler (aynı kimlik varsa yerine koyar). def.build(values, ctx) varsa buildEventState onu kullanır.
  function register(def) {
    const i = TYPES.findIndex((t) => t.id === def.id);
    if (i >= 0) TYPES[i] = def; else TYPES.push(def);
    return def;
  }

  function buildEventState(typeId, values, ctx) {
    const T = getType(typeId);
    if (T.id === 'sabah') return { ok: false, errors: ['Bu poster türü etkinlik biçimini kullanmaz.'] };
    if (typeof T.build === 'function') return T.build(values || {}, ctx || {});
    const v = values || {}, c = ctx || {};
    const field = (k) => T.fields.find((f) => f.key === k) || {};
    const errors = [];

    let parts = F.dateParts(v.date);
    if (!parts) errors.push('Lütfen geçerli bir tarih seçin.');
    else if (v.dateEnd) {
      const r = F.dateRange(v.date, v.dateEnd);
      if (r) parts = r; else errors.push('Bitiş tarihi başlangıçtan sonra olmalı.');
    }
    const qrUrl = String(v.qrUrl == null ? '' : v.qrUrl).trim();
    if (qrUrl.length > 200) errors.push('QR bağlantısı çok uzun (en fazla 200 karakter). Kısaltılmış bir bağlantı kullanın.');

    let title;
    if (T.id === 'bayram') title = BAYRAMLAR.includes(v.bayram) ? v.bayram : BAYRAMLAR[0];
    else {
      title = clip(v.title, 40);
      if (!title && field('title').required) errors.push('Başlık gerekli.');
      else if (!title) title = field('title').def || '';
    }
    const script = typeof v.script === 'string' ? clip(v.script, 24) : (field('script').def || '');

    const sl = buildSlots(v.slots, T);
    const slots = sl.slots;
    errors.push(...sl.errors);
    if (errors.length) return { ok: false, errors };

    const warnings = [];
    const DAYN = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'];
    if (!v.dateEnd) slots.forEach((s) => {
      const w = (s.label || '').toLocaleLowerCase('tr-TR').split(/\s+/)[0];
      if (DAYN.includes(w) && w !== parts.dayName.toLocaleLowerCase('tr-TR')) warnings.push('Saat satırında "' + s.label + '" yazıyor ama seçilen tarih ' + parts.dayName + ' günü. Gün ya da tarihi kontrol edin.');
    });
    if (T.id === 'bayram' && slots.some((s) => parseInt(s.timeColon, 10) >= 12)) warnings.push('Bayram namazı kuşluk vaktinde, sabahleyin kılınır. Saati kontrol edin.');

    const notes = String(v.notes || '').split('\n').map((x) => clip(x, 40)).filter(Boolean).slice(0, T.maxNotes);
    return {
      ok: true, warnings,
      state: {
        type: T.id, title, script, motif: T.motif, bismillah: T.bismillah,
        dayName: parts.dayName, dayUpper: parts.dayUpper, dateUpper: parts.dateUpper, hijriUpper: parts.hijriUpper,
        qrUrl, qrNote: clip(v.qrNote, 40),
        slots, notes,
        description: T.id === 'etkinlik' ? clip(v.description, 200) : '',
        tebrik: typeof v.tebrik === 'string' ? clip(v.tebrik, 50) : (field('tebrik').def || ''),
        benefit: T.id === 'kermes' ? clip(v.benefit, 40) : '',
        badge: T.id === 'kermes' && !!v.badge,
        guestName: T.guest ? clip(c.guestName, 60) : '',
        guestPhotoUrl: T.guest ? (c.guestPhotoUrl || null) : null,
        address: clip(c.address, 120),
        themeStyle: TH.themeToStyle(TH.validateTheme(c.theme || TH.DEFAULT_THEME)),
        bgPhotoUrl: c.bgPhotoUrl || null,
        bgDim: ST.clampDim(c.bgDim)
      }
    };
  }

  // Hazır programlar şimdilik kapalı. Açmak için true yapın; denemek için adresin sonuna ?programlar=1 ekleyin.
  const PROGRAMS_ON = false;
  const programsOn = () => PROGRAMS_ON || (typeof location !== 'undefined' && /[?&]programlar=1(&|$)/.test(location.search));
  const visibleTypes = () => TYPES.filter((t) => t.group !== 'program' || programsOn());

  const api = { visibleTypes, TYPES, getType, defaultValues, buildEventState, register, buildSlots, baseState, clip };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).types = api;
})();
