// Konferans düzenleri: 3 tasarım × 9 içerik (kısa/orta/en uzun/başlık sınırları/fotoğrafsız/konuşmacısız) × 8 tema × metin ölçeği {1, 1.05}.
// Bloklar birbirine ve alt şeride binmemeli, metinler güvenli alanda kalmalı, QR ve logo sığmalı.
// Kullanım: python3 -m http.server 8765 (proje kökünde) ardından: node tests/kf-layout.e2e.mjs   (ALL=1 tüm hataları yazar)
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { PRESETS } = require('../js/theme.js');

const rep = (s, n) => s.repeat(Math.ceil(n / s.length)).slice(0, n);
const W = (n) => rep('Büyük Gençlik ve Kimlik Konferansı ', n).trim().slice(0, n);
const full = { eyebrow: rep('ALBERONIUS KONFERANSLAR SERİSİ ', 50), tag: 'KONFERANS', title: 'Köklerinden Kopmadan', script: 'Geleceğe Yürümek', subtitle: 'Seküler Dünya, Dijital Kültür ve İmânî Duruş Üzerine…', speakerTitle: 'Prof. Dr.', speakerName: 'Halis Aydemir',
  date: '2026-12-02', dateEnd: '2026-12-31', slots: [{ label: '', time: '19:00' }], venue: 'ICMG UK Bölge Merkezi Konferans Salonu', venueAddress: '399-401 High Road, London, N17 6QN', qrUrl: 'https://education.icmg.org.uk/kayit', badge: 'ÜCRETSİZ' };
const variants = {
  kisa: { title: 'Konferans', date: '2026-12-02', dateEnd: '2026-12-31', slots: [{ time: '19:00' }], speakerName: 'Ali Veli', tag: 'KONFERANS' },
  orta: full,
  uzun: { eyebrow: rep('ALBERONIUS KONFERANSLAR SERİSİ ', 50), tag: rep('KONFERANS PANEL ', 20), title: W(60), script: rep('Hep Birlikte Güzel ', 40), subtitle: rep('Seküler Dünya, Dijital Kültür ve İmânî Duruş Üzerine ', 80), speakerLabel: 'Konuşmacı', speakerTitle: rep('Prof. Dr. Doç. ', 24), speakerName: rep('Muhammed Abdurrahman Yılmazoğlu ', 40), speakerNote: rep('Moderatör: Ahmet Yılmaz ', 60),
    date: '2026-12-02', dateEnd: '2026-12-31', slots: [{ label: rep('Cumartesi gün ', 20), time: '19:00', timeTo: '21:30' }, { label: rep('Pazar sabah ', 20), time: '10:30', timeTo: '12:30' }], venue: rep('ICMG UK Bölge Merkezi Konferans Salonu ', 60), venueAddress: rep('399-401 High Road, London, N17 6QN ', 80), qrUrl: 'https://www.icmg.org.uk/' + 'x'.repeat(150), qrNote: rep('QR kodu okut ve ücretsiz kayıt ol! ', 40), badge: rep('KAYITLAR SINIRLI ', 24) },
  b16: { ...full, title: W(16) }, b17: { ...full, title: W(17) }, b30: { ...full, title: W(30) }, b31: { ...full, title: W(31) },
  fotosuz: { ...full }, konussuz: { ...full, speakerName: '', speakerTitle: '' },
  // gerçekçi uzun konuşmacı adı, diğer alanlar kısa; QR'lı ve QR'sız
  ad31: { ...full, title: 'Köklerinden Kopmadan', script: '', subtitle: '', eyebrow: '', speakerName: 'Muhammed Abdurrahman Yılmazoğlu', speakerNote: 'Moderatör: Ahmet Yılmaz' },
  ad38qrsiz: { ...full, title: 'Gençlik Gecesi', script: '', subtitle: '', eyebrow: '', qrUrl: '', speakerTitle: 'Prof. Dr. Doç.', speakerName: 'Muhammed Abdurrahman Yılmazoğlu Efendi', speakerNote: 'Moderatör: Ahmet Yılmaz' },
  tag16: { ...full, tag: 'GENÇLİK SEMİNERİ' }, tag20: { ...full, tag: 'GENÇLİK SEMİNERİ PAN' }, tag12: { ...full, tag: 'PANEL SÖYLEŞİ' }
};
const cases = [];
for (const tpl of ['kf-buyuk', 'kf-kart', 'kf-sade', 'kf-sahne', 'kf-edit']) for (const [vn, values] of Object.entries(variants))
  for (const theme of PRESETS.map((p) => p.id)) for (const scale of [1, 1.05]) cases.push({ tpl, vn, values, theme, scale });

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 2100 } });
await p.goto('http://localhost:8765/tests/preview.html'); await p.evaluate(() => document.fonts.ready);
let fails = 0;
for (const c of cases) {
  const problems = await p.evaluate(async (c) => {
    const png = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.fillStyle = '#7a5c3a'; x.fillRect(0, 0, w, h); return cv.toDataURL('image/png'); };
    const assets = c.vn === 'fotosuz' || c.vn === 'konussuz' ? {} : { speakerPhoto: png(300, 900), partnerLogo: png(900, 120) };
    const preset = Poster.theme.PRESETS.find((x) => x.id === c.theme);
    const r = Poster.types.buildEventState('konferans', c.values, { theme: { ...preset, textScale: c.scale }, assets });
    if (!r.ok) return ['state error: ' + r.errors.join(' | ')];
    r.state.showHijri = true;
    document.getElementById('stage').innerHTML = Poster.getTemplate(c.tpl).render(r.state);
    document.querySelector('.poster').getBoundingClientRect();
    await document.fonts.ready; await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const root = document.querySelector('.poster'), poster = root.getBoundingClientRect();
    const q = (s) => [...root.querySelectorAll(s)];
    const R = (el) => el.getBoundingClientRect();
    const textRect = (el) => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect(); };
    const U = (s) => { const rs = q(s).map(R).filter((x) => x.width > 0 && x.height > 0); return rs.length ? { top: Math.min(...rs.map((x) => x.top)), bottom: Math.max(...rs.map((x) => x.bottom)), left: Math.min(...rs.map((x) => x.left)), right: Math.max(...rs.map((x) => x.right)) } : null; };
    const rel = (n) => Math.round(n - poster.top);
    const out = [];
    const above = (a, b2, gap, name) => { const A = U(a), B = U(b2); if (A && B && A.bottom > B.top - gap) out.push(name + ': ' + a + ' bottom ' + rel(A.bottom) + ' > ' + b2 + ' top ' + rel(B.top) + ' - ' + gap); };
    const footer = U('.footer-strip');
    for (const s of ['.kf-head', '.top', '.kf-info', '.kart-cards', '.kart-name', '.body', '.kf-main', '.ed-left', '.ed-right', '.speaker', '.qr-box', '.sade-badge']) { const A = U(s); if (A && footer && A.bottom > footer.top - 4) out.push(s + ' reaches the footer (' + rel(A.bottom) + ' > ' + rel(footer.top) + ')'); }
    if (c.tpl === 'kf-buyuk') {
      above('.kf-head', '.kf-tag', 6, 'head/tag'); above('.kf-head', '.qr-box', 6, 'head/qr'); above('.kf-tag', '.qr-box', 6, 'tag/qr'); above('.qr-box', '.speaker', 4, 'qr/speaker'); above('.kf-tag', '.speaker', 4, 'tag/speaker'); above('.speaker', '.kf-info', 6, 'speaker/info');
      const ph = U('.photo-wrap');
      for (const s of ['.speaker', '.qr-box']) { const el = q(s)[0]; if (el && ph) { const t = textRect(el); const rr = s === '.qr-box' ? R(el) : t; if (rr.right > ph.left - 6) out.push(s + ' overlaps the photo (' + Math.round(rr.right - poster.left) + ' > ' + Math.round(ph.left - poster.left) + ')'); } }
    }
    if (c.tpl === 'kf-buyuk') { const ph2 = U('.photo-wrap'), tg = q('.kf-tag span')[0]; if (tg && ph2 && R(tg).right > ph2.left - 8) out.push('tag reaches the photo (' + Math.round(R(tg).right - poster.left) + ' > ' + Math.round(ph2.left - poster.left - 8) + ')'); if (tg) { const t = textRect(tg); if (t.right > R(tg).right + 1 || t.bottom > R(tg).bottom + 1) out.push('tag text overflows its chip'); } }
    for (const el of q('.sp-name')) { const fs = parseFloat(getComputedStyle(el).fontSize); if (R(el).height > fs * 1.06 * 3.4) out.push('speaker name wraps over 3 lines (' + Math.round(R(el).height / (fs * 1.06)) + ')'); }
    if (c.tpl === 'kf-sahne') { above('.kf-head', '.sh-mid', 6, 'head/mid'); above('.sh-mid', '.kf-info', 6, 'mid/info'); }
    if (c.tpl === 'kf-edit') { above('.ed-right .kf-head', '.ed-right .kf-info', 6, 'head/info'); above('.ed-left .sh-photo', '.ed-left .speaker', 4, 'photo/speaker'); }
    if (c.tpl === 'kf-kart') { above('.kf-head', '.kart-photo', 6, 'head/photo'); above('.kart-name', '.kart-cards', 4, 'name/cards'); above('.kart-photo', '.kart-cards', 4, 'photo/cards'); }
    if (c.tpl === 'kf-sade') {
      above('.top', '.body > *', 6, 'top/body');
      if (U('.sade-badge')) { above('.body > *', '.sade-badge', 6, 'body/badge'); }
      const fi = q('.frame-inner')[0]; const A = U('.body > *'); if (fi && A && A.bottom > R(fi).bottom - 8) out.push('body leaves the inner frame');
    }
    // metinler güvenli alanda
    const inset = c.tpl === 'kf-sade' ? 80 : 36;
    for (const s of ['.title', '.script', '.subtitle', '.eyebrow', '.sp-name', '.sp-title', '.sp-note', '.sp-label', '.info b', '.info span', '.pill b', '.pill span', '.qr-note', '.kf-badge span', '.kf-tag span']) for (const el of q(s)) {
      const t = textRect(el); if (!t.width) continue;
      if (t.left < poster.left + inset || t.right > poster.right - inset) out.push(s + ' leaves the safe area (' + Math.round(t.left - poster.left) + '..' + Math.round(t.right - poster.left) + ')');
    }
    // satır içi çizimler: QR ve logo sığmalı
    const qr = q('.qr-box svg')[0]; if (c.values.qrUrl && !qr) out.push('QR missing');
    const pl = q('.partner-logo')[0]; if (pl) { const lr = R(pl); if (lr.right > poster.right - 20 || lr.width < 40) out.push('partner logo out of place'); }
    // yazılar kendi kutusundan taşmasın (rozet, hap, kart)
    for (const s of ['.kf-badge', '.pill', '.info']) for (const el of q(s)) { if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) out.push(s + ' content overflows its box'); }
    return out;
  }, c);
  if (problems.length) { fails++; if (process.env.ALL || fails <= 20) console.log('FAIL', c.tpl, c.vn, c.theme, c.scale, '→', [...new Set(problems)].join('; ')); }
}
await b.close();
console.log(fails ? fails + ' of ' + cases.length + ' cases FAILED' : 'ALL ' + cases.length + ' CONFERENCE LAYOUT CASES PASSED');
process.exit(fails ? 1 : 0);
