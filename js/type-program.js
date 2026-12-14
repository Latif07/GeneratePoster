(function () {
  // Hazır program türleri: eğitime kayıt, kahvaltı, sohbet, kapanış, cenaze semineri, gençlik, ev sohbeti, kamplar, hayırlı gece.
  // Hepsi aynı iki düzenle (pg-kart, pg-serit) çizilir; tür yalnızca alanları, kartları ve fotoğraf kolajını belirler.
  const isNode = typeof require !== 'undefined' && typeof module !== 'undefined';
  const F = isNode ? require('./format.js') : window.Poster.format;
  const TY = isNode ? require('./types.js') : window.Poster.types;
  const clip = TY.clip;

  const t = (key, label, def, max) => ({ key, kind: 'text', label, def: def || '', max: max || 60 });
  const ta = (key, label, def, max) => ({ key, kind: 'textarea', label, def: def || '', max: max || 200 });
  const lines = (key, label, def, max) => ({ key, kind: 'lines', label, def: def || '', max: max || 6 });
  const dt = (key, label) => ({ key: key || 'date', kind: 'date', label: label || 'Tarih' });
  const ph = (key, label) => ({ key, kind: 'photo', label });
  const title = (def) => ta('baslik', 'Başlık (en fazla 3 satır)', def, 60);
  const TIME_HINT = ' (örn. 10:30)';
  const QR = [t('qrUrl', 'QR kod bağlantısı (isteğe bağlı, en fazla 200 karakter)', '', 200), t('qrNote', 'QR notu (örn. Kayıt için okutun)', '', 40)];

  // spec: {id,label,slug,hero:{kind,photos:[{key,label}],labels?(g),optional?},fields,times:[],date:true|false|'range',cards(h),boxes?(g),quote?:true,cta?:key,...}
  const SPECS = [
    { id: 'egitim', label: 'Eğitime kayıt', slug: 'egitime-kayit', date: false, hero: { kind: 'single', photos: [{ key: 'foto', label: 'Fotoğraf' }], optional: true },
      fields: [t('bant', 'Üst bant', '4–15 YAŞ ARASI KIZ VE ERKEK ÇOCUKLARIMIZ İÇİN', 70), title('HAFTA SONU OKULU\nKAYITLARIMIZ BAŞLAMIŞTIR!'),
        lines('dersler', 'Dersler (her satıra bir ders, en fazla 6; satır ≤30 karakter)', "Kur'an-ı Kerim\nSosyal Aktiviteler\nİslam Ahlakı\nTürkçe\nDini Esaslar\nSiyer-i Nebi", 6), t('rozet', 'Rozet yazısı', 'KAYITLARIMIZ SINIRLI!', 30),
        t('cta', 'Alt yazı', 'KAYIT İÇİN QR KODU OKUTUN', 50), ph('foto', 'Fotoğraf (isteğe bağlı)')],
      cards: () => [] },
    { id: 'kahvalti', label: 'Hayır kahvaltısı', slug: 'hayir-kahvaltisi', date: true, times: ['saat'], hero: { kind: 'single', photos: [{ key: 'foto', label: 'Fotoğraf' }], optional: true },
      fields: [t('script', 'Üst yazı', 'Birlikte paylaşalım', 40), title('HAYIR\nKAHVALTISI'), dt(), t('saat', 'Saat' + TIME_HINT, '10:00', 12), t('saatAlt', 'Saat notu', "13:00'e kadar", 30), t('ucret', 'Kişi başı ücret', '', 20), t('ucretAlt', 'Ücret notu', 'çocuklar ücretsiz', 30),
        ta('detay', 'Açıklama', 'Ev yapımı kahvaltılıklar ve çocuklar için etkinlik alanı. Gelir hayır çalışmalarına bağışlanacaktır.', 200), ta('soz', 'Hadis / ayet meali (isteğe bağlı)', '', 220), t('kaynak', 'Kaynak', '', 50), t('cta', 'Alt yazı', 'KAYIT İÇİN QR KODU OKUTUN', 50), ph('foto', 'Fotoğraf (isteğe bağlı)')],
      cards: (h) => [h.date('Tarih'), h.card('Saat', h.time('saat'), h.g('saatAlt', 30), 'saat'), h.card('Kişi başı', h.g('ucret', 20), h.g('ucretAlt', 30), 'kalp')] },
    { id: 'ksohbet', label: 'Kahvaltılı sohbet', slug: 'kahvaltili-sohbet', date: true, times: ['saat'], hero: { kind: 'single', photos: [{ key: 'foto', label: 'Görsel' }], optional: true, round: true },
      fields: [t('script', 'Üst yazı', 'Her ay buluşuyoruz', 40), title('KAHVALTILI\nSOHBET'), dt(), t('tnot', 'Tarih notu', 'her ay', 30), t('saat', 'Saat' + TIME_HINT, '10:30', 12), t('saatAlt', 'Saat notu', 'kahvaltı ile başlar', 30),
        t('konu', 'Sohbet konusu', '', 60), t('hoca', 'Sohbet eden hoca', '', 50), t('cta', 'Alt yazı', '', 50), ph('foto', 'Görsel (isteğe bağlı)')],
      cards: (h) => [h.date('Tarih', h.g('tnot', 30)), h.card('Saat', h.time('saat'), h.g('saatAlt', 30), 'saat')],
      boxes: (g) => [['Sohbet konusu', g('konu', 60)], ['Sohbet eden hoca', g('hoca', 50)]] },
    { id: 'kapanis', label: 'Kapanış programı', slug: 'kapanis-programi', date: true, times: ['saat'], hero: { kind: 'trio', photos: [{ key: 'f1', label: 'Fotoğraf 1 (dikey)' }, { key: 'f2', label: 'Fotoğraf 2' }, { key: 'f3', label: 'Fotoğraf 3' }], optional: true },
      fields: [t('script', 'Üst yazı', 'Hafta Sonu Okulu', 40), title('KAPANIŞ\nPROGRAMI'), dt(), t('saat', 'Saat' + TIME_HINT, '12:00', 12), t('saatAlt', 'Saat notu', "16:00'ya kadar", 30), t('park', 'Park / yer adı', '', 50), ta('adr', 'Adres', '', 90), t('cta', 'Alt yazı', '', 50),
        ph('f1', 'Fotoğraf 1 (dikey)'), ph('f2', 'Fotoğraf 2'), ph('f3', 'Fotoğraf 3')],
      cards: (h) => [h.date('Tarih'), h.card('Saat', h.time('saat'), h.g('saatAlt', 30), 'saat')],
      boxes: (g) => [['Program yeri', g('park', 50), g('adr', 90)]] },
    { id: 'cenaze', label: 'Cenaze yıkama semineri', slug: 'cenaze-yikama-semineri', date: true, times: ['saat'], hero: { kind: 'single', photos: [{ key: 'foto', label: 'Fotoğraf' }], optional: true, labels: (g) => [g('etiket', 30)] },
      fields: [t('script', 'Üst yazı', 'Uygulamalı eğitim', 40), title('CENAZE YIKAMA\nSEMİNERİ'), t('etiket', 'Fotoğraf etiketi', 'YIKAMA VE KEFENLEME', 30), dt(), t('saat', 'Saat' + TIME_HINT, '14:00', 12), t('saatAlt', 'Saat notu', '', 30), t('ucret', 'Katılım', 'Ücretsiz', 20), t('ucretAlt', 'Katılım notu', '', 30),
        ta('detay', 'Açıklama', 'Cenazenin yıkanması, kefenlenmesi ve defin işlemleri uygulamalı olarak anlatılacaktır.', 200), t('cta', 'Alt yazı', 'KAYIT İÇİN QR KODU OKUTUN', 50), ph('foto', 'Fotoğraf (isteğe bağlı)')],
      cards: (h) => [h.date('Tarih'), h.card('Saat', h.time('saat'), h.g('saatAlt', 30), 'saat'), h.card('Katılım', h.g('ucret', 20), h.g('ucretAlt', 30), 'kisiler')] },
    { id: 'genclik', label: 'Gençlik buluşması', slug: 'genclik-bulusmasi', date: true, times: ['saat'], hero: { kind: 'diag2', photos: [{ key: 'f1', label: 'Sol fotoğraf' }, { key: 'f2', label: 'Sağ fotoğraf' }], optional: true, labels: (g) => [g('t1', 20), g('t2', 20)] },
      fields: [t('script', 'Üst yazı', 'Maç, namaz ve sohbet', 40), title('GENÇLİK\nBULUŞMASI'), t('t1', 'Sol etiket', 'MAÇ', 20), t('t2', 'Sağ etiket', 'NAMAZ', 20), dt(), t('saat', 'Saat' + TIME_HINT, '18:00', 12), t('saatAlt', 'Saat notu', 'ikindi sonrası', 30), t('yer', 'Yer', '', 40), t('yerAlt', 'Yer notu / adres', '', 60),
        ta('detay', 'Açıklama', 'Önce maç, ardından cemaatle namaz ve sohbet. Yemek ikramımız olacaktır.', 200), t('cta', 'Alt yazı', 'TÜM GENÇLER DAVETLİDİR', 50), ph('f1', 'Sol fotoğraf'), ph('f2', 'Sağ fotoğraf')],
      cards: (h) => [h.date('Tarih'), h.card('Saat', h.time('saat'), h.g('saatAlt', 30), 'saat'), h.card('Yer', h.g('yer', 40), h.g('yerAlt', 60), 'konum')] },
    { id: 'ev', label: 'Ev sohbetleri', slug: 'ev-sohbetleri', date: false, times: ['saat'], hero: { kind: 'single', photos: [{ key: 'foto', label: 'Fotoğraf' }], optional: true },
      fields: [t('script', 'Üst yazı', 'Her hafta farklı bir evde', 40), title('EV\nSOHBETLERİ'), t('gun', 'Gün', 'Her Cuma', 30), t('gunAlt', 'Gün notu', 'haftalık buluşma', 30), t('saat', 'Saat' + TIME_HINT, '10:30', 12), t('saatAlt', 'Saat notu', "12:30'a kadar", 30), t('yer', 'Yer', 'Evlerimizde', 40), t('yerAlt', 'Yer notu', 'Her hafta farklı bir ev ortamında', 60),
        t('alinti', 'Kısa cümle', 'Muhabbet, ilim ve manevi paylaşım dolu buluşmalar…', 90), t('cta', 'Alt yazı', 'BAYAN CEMAATE YÖNELİKTİR', 50), ph('foto', 'Fotoğraf (isteğe bağlı)')],
      cards: (h) => [h.card('Gün', h.g('gun', 30), h.g('gunAlt', 30), 'takvim'), h.card('Saat', h.time('saat'), h.g('saatAlt', 30), 'saat'), h.card('Yer', h.g('yer', 40), h.g('yerAlt', 60), 'cami')],
      detail: (g) => g('alinti', 90) },
    ...[['okamp', 'Ortaöğretim kampı', 'ortaogretim-kampi', 'Kızlar ve erkekler için', 'ORTAÖĞRETİM\nKAMPI', 'DOĞA · OYUN · SOHBET', '10:00'], ['gkamp', 'Gençlik kampı', 'genclik-kampi', 'Genç kızlar ve genç erkekler', 'GENÇLİK\nKAMPI', 'ÇADIR · SOHBET · DOĞA', '18:00']].map(([id, label, slug, script, ttl, etiket, saat]) => (
      { id, label, slug, date: 'range', times: ['saat'], hero: { kind: 'duo', photos: [{ key: 'f1', label: 'Büyük fotoğraf' }, { key: 'f2', label: 'Küçük fotoğraf' }], optional: true, labels: (g) => [g('etiket', 30), ''] },
        fields: [t('script', 'Üst yazı', script, 40), title(ttl), t('etiket', 'Fotoğraf etiketi', etiket, 30), dt('date', 'Başlangıç tarihi'), dt('dateEnd', 'Bitiş tarihi'), t('saat', 'Saat' + TIME_HINT, saat, 12), t('saatAlt', 'Saat notu', 'toplanma saati', 30), ta('adr', 'Kamp adresi', '', 90), t('cta', 'Alt yazı', '', 50), ph('f1', 'Büyük fotoğraf'), ph('f2', 'Küçük fotoğraf')],
        cards: (h) => [h.date('Tarih'), h.card('Saat', h.time('saat'), h.g('saatAlt', 30), 'saat')],
        boxes: (g) => [['Kamp adresi', g('adr', 90)]] })),
    { id: 'genel', label: 'Genel program', slug: 'genel-program', date: true, times: ['saat'], hero: { kind: 'single', photos: [{ key: 'foto', label: 'Fotoğraf' }], optional: true },
      fields: [t('script', 'Üst yazı', 'Davetlisiniz', 40), title('PROGRAMIN\nADI'), dt(), t('saat', 'Saat' + TIME_HINT, '19:00', 12), t('saatAlt', 'Saat notu', '', 30), t('yer', 'Yer', '', 40), t('yerAlt', 'Yer notu / adres', '', 60),
        ta('detay', 'Açıklama', 'Program hakkında kısa bilgi.', 200), ta('soz', 'Hadis / ayet meali (isteğe bağlı)', '', 220), t('kaynak', 'Kaynak', '', 50), t('cta', 'Alt yazı', '', 50), ph('foto', 'Fotoğraf (isteğe bağlı)')],
      cards: (h) => [h.date('Tarih'), h.card('Saat', h.time('saat'), h.g('saatAlt', 30), 'saat'), h.card('Yer', h.g('yer', 40), h.g('yerAlt', 60), 'konum')] },
    { id: 'hgece', label: 'Hayırlı gece', slug: 'hayirli-gece', date: true, times: ['bas', 'bit'], hero: { kind: 'single', photos: [{ key: 'foto', label: 'Fotoğraf' }], optional: true, labels: (g) => [g('etiket', 30)] },
      fields: [t('script', 'Üst yazı', 'Gençlerimizle birlikte', 40), title('HAYIRLI GECE'), t('etiket', 'Fotoğraf etiketi', 'CAMİDE', 30), dt(), t('bas', 'Başlangıç' + TIME_HINT, '20:00', 12), t('bit', 'Bitiş' + TIME_HINT, '23:00', 12),
        t('kad', 'Konuğun adı', '', 50), t('kun', 'Unvanı', '', 40), t('konu', 'Konu', '', 60), ta('icerik', 'İçerik', "Kur'an tilaveti · Sohbet · İlahiler · İkram", 120), ta('yer', 'Program yeri', '', 90), t('cta', 'Alt yazı', '', 50), ph('foto', 'Fotoğraf (isteğe bağlı)'), ph('konuk', 'Konuk fotoğrafı (isteğe bağlı)')],
      cards: (h) => [h.date('Tarih'), h.card('Başlangıç', h.time('bas'), 'program başlar', 'saat'), h.card('Bitiş', h.time('bit'), 'program biter', 'saat')],
      boxes: (g) => [['Konu', g('konu', 60)], ['Program', g('icerik', 120)], ['Program yeri', g('yer', 90)]],
      guest: true },
    // Örnek posterlerden (docs/ornekler) türetilen yeni hazır programlar.
    { id: 'siyer', label: 'Siyer sohbetleri', slug: 'siyer-sohbetleri', date: false, times: ['saat'], hero: { kind: 'single', photos: [{ key: 'foto', label: 'Fotoğraf (isteğe bağlı)' }], optional: true },
      fields: [t('script', 'Üst yazı', 'ICMG Enfield · Haftalık sohbet', 50), title('SİYER\nSOHBETLERİ'), t('gun', 'Gün', 'HER SALI AKŞAMI', 30), t('saat', 'Sohbet saati' + TIME_HINT, '19:15', 12), t('saatAlt', 'Saat notu', 'Namaz 19:00 · program sonu dua 20:00', 40),
        t('konu', 'Konu', "Siyer-i Nebî · Hz. Peygamber'in hayatı", 60), t('yer', 'Yer', 'ICMG Enfield Eğitim Merkezi', 40), t('yerAlt', 'Yer notu / adres', '197–205 High Street, Ponders End, EN3 4DZ', 60),
        t('cta', 'Alt yazı', 'Tüm erkek kardeşlerimiz davetlidir', 50), ph('foto', 'Fotoğraf (isteğe bağlı)')],
      cards: (h) => [h.card('Gün', h.g('gun', 30), '', 'takvim'), h.card('Saat', h.time('saat'), h.g('saatAlt', 40), 'saat'), h.card('Yer', h.g('yer', 40), h.g('yerAlt', 60), 'cami')],
      detail: (g) => g('konu', 60) },
    { id: 'kandil', label: 'Regaib kandili', slug: 'regaib-kandili', date: true, times: [], hero: { kind: 'single', photos: [{ key: 'foto', label: 'Fotoğraf (isteğe bağlı)' }], optional: true },
      fields: [t('script', 'Üst yazı', 'Üç ayların başlangıcı', 40), title('REGAİB\nKANDİLİ'), dt(), t('tnot', 'Tarih notu', "Perşembeyi Cuma'ya bağlayan mübarek gece", 70),
        t('p1', '1. program (saat ve etkinlik)', "19:30 Kur'an-ı Kerim tilaveti ve sohbet", 60), t('p2', '2. program', 'Yatsı namazı ve ardından ikram', 60), t('p3', '3. program', 'Tesbih namazı', 60),
        ta('detay', 'Giriş metni', 'Üç ayların başlangıcı olan Regaib Kandili\'ni hep birlikte idrak etmek üzere sizleri camimize davet ediyoruz.', 200), t('cta', 'Alt yazı', 'Tüm cemaatimiz davetlidir', 50), ph('foto', 'Fotoğraf (isteğe bağlı)')],
      cards: (h) => [h.date('Tarih', h.g('tnot', 70))],
      boxes: (g) => [['19:30', g('p1', 60)], ['20:30', g('p2', 60)], ['21:30', g('p3', 60)]].filter((b) => b[1]) },
    { id: 'carsi', label: 'Hayır çarşısı', slug: 'hayir-carsisi', date: true, times: [], hero: { kind: 'single', photos: [{ key: 'foto', label: 'Fotoğraf (isteğe bağlı)' }], optional: true },
      fields: [t('script', 'Üst yazı', 'Ailecek bir araya gelelim', 40), title('HAYIR\nÇARŞISI'), dt(), t('saat', 'Saat (örn. 12:30 - 16:30)', '12:30 - 16:30', 20), t('yer', 'Yer', 'ICMG Edmonton Camii', 40), t('yerAlt', 'Adres', '32-36 Claremont Street, N18 2RR', 60),
        lines('urunler', 'Etkinlik ve ikramlar (her satıra bir tane, en fazla 8)', "Bouncy castle\nYüz boyama ve kına tasarımları\nBurger ve kebap çeşitleri\nEv yemekleri\nTatlı çeşitleri\nSoğuk ve sıcak içecekler", 8),
        t('cta', 'Alt yazı', 'Tüm cemaatimiz davetlidir', 50), ph('foto', 'Fotoğraf (isteğe bağlı)')],
      cards: (h) => [h.date('Tarih'), h.card('Saat', h.g('saat', 20), '', 'saat'), h.card('Yer', h.g('yer', 40), h.g('yerAlt', 60), 'konum')],
      boxes: (g) => [['Etkinlikler ve ikramlar', g('urunler', 400)]].filter((b) => b[1]) }
  ];

  function lineList(s, n, w) { return String(s || '').split('\n').map((x) => clip(x, w)).filter(Boolean).slice(0, n); }

  function makeDef(sp) {
    return {
      id: sp.id, label: sp.label, slug: sp.slug, group: 'program', motif: 'yildiz', bismillah: false, maxNotes: 0, maxRows: 1, range: false, guest: false, slotPlace: false,
      fields: sp.fields.concat(QR),
      build(values, ctx) {
        const v = values || {}, c = ctx || {}, assets = c.assets || {};
        const errors = [];
        const g = (k, n) => clip(v[k], n || 60);
        let parts = null;
        if (sp.date) {
          parts = F.dateParts(v.date);
          if (!parts) errors.push('Lütfen geçerli bir tarih seçin.');
          else if (v.dateEnd) { const r = F.dateRange(v.date, v.dateEnd); if (r) parts = r; else errors.push('Bitiş tarihi başlangıçtan sonra olmalı.'); }
        }
        const times = {};
        (sp.times || []).forEach((k) => {
          const raw = g(k, 12); if (!raw) { times[k] = ''; return; }
          const ok = F.formatTime(raw, 'colon');
          if (!ok) errors.push('Saat geçersiz (' + ((sp.fields.find((f) => f.key === k) || {}).label || k).replace(/ \(örn.*$/, '') + '). Örnek: 06:45'); else times[k] = ok;
        });
        const tl = lineList(v.baslik, 3, 60);
        if (!tl.length) errors.push('Başlık gerekli.');
        if (String(v.baslik || '').split('\n').map((x) => x.trim()).filter(Boolean).length > 3) errors.push('Başlık en fazla 3 satır olabilir.');
        const qrUrl = String(v.qrUrl == null ? '' : v.qrUrl).trim();
        if (qrUrl.length > 200) errors.push('QR bağlantısı çok uzun (en fazla 200 karakter). Kısaltılmış bir bağlantı kullanın.');
        if (errors.length) return { ok: false, errors };

        const h = {
          g,
          time: (k) => times[k] || '',
          card: (label, value, sub, icon) => (value ? { label, value, sub: sub || '', icon: icon || '' } : null),
          date: (label, note) => {
            if (!parts) return null;
            const sub = [note, (parts.dayName || '')].filter(Boolean).join(' · ');
            return { label, value: F.dateShort(v.date, v.dateEnd), sub, icon: 'takvim', hj: parts.hijriUpper || '' };
          }
        };
        const cards = (sp.cards(h) || []).filter(Boolean);
        const photos = sp.hero.photos.map((p) => assets[p.key] || null);
        const hasPhoto = photos.some(Boolean);
        const labels = sp.hero.labels ? sp.hero.labels(g) : [];
        const hero = sp.hero.optional && !hasPhoto ? { kind: 'none', photos: [], labels: [] } : { kind: sp.hero.kind, photos, labels, round: !!sp.hero.round };
        const quote = g('soz', 220) ? { tr: g('soz', 220), src: g('kaynak', 50) } : null;
        const boxes = (sp.boxes ? sp.boxes(g) : []).filter((b) => b[1]).map((b) => ({ label: b[0], text: b[1], sub: b[2] || '' }));
        const kad = sp.guest ? g('kad', 50) : '';
        return {
          ok: true,
          state: {
            type: sp.id, programTpl: true,
            title: tl.join('\n'), script: g('script', 40), band: g('bant', 70), rozet: g('rozet', 30),
            lessons: sp.id === 'egitim' ? lineList(v.dersler, 6, 30) : [],
            hero, cards, boxes, quote,
            detail: sp.detail ? sp.detail(g) : g('detay', 200),
            cta: /qr/i.test(g('cta', 50)) && !qrUrl ? '' : g('cta', 50),   // QR bağlantısı yokken "QR kodu okutun" yazısı basılmaz
            guest: kad || assets.konuk ? { name: kad, title: g('kun', 40), photo: assets.konuk || null } : null,
            dayName: parts ? parts.dayName : '', dayUpper: parts ? parts.dayUpper : '', dateUpper: parts ? parts.dateUpper : '', hijriUpper: parts ? parts.hijriUpper : '',
            qrUrl, qrNote: g('qrNote', 40),
            ...TY.baseState(c)
          }
        };
      }
    };
  }

  const defs = SPECS.map(makeDef);
  defs.forEach((d) => TY.register(d));
  const api = { IDS: defs.map((d) => d.id), SPECS };
  if (isNode) module.exports = api;
  else (window.Poster = window.Poster || {}).program = api;
})();
