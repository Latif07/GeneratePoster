// Etkinlik düzenleri: 4 tür × 3 düzen × 3 doluluk (kısa / orta / en uzun) × 8 hazır tema.
// Metin alt şeride, davet satırına, başka bloklara binmemeli; başlıklar güvenli alanda kalmalı; kaydıran/taşan satır olmamalı.
// Kullanım: python3 -m http.server 8765 (proje kökünde) ardından: node tests/events-layout.e2e.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { PRESETS } = require('../js/theme.js');
const { TYPES } = require('../js/types.js');

const rep = (c, n) => c.repeat(n).slice(0, n);
const variants = (T) => {
  const rows = T.maxRows;
  const mk = (n, full) => Array.from({ length: n }, (_, i) => ({
    label: full ? rep('Cumartesi gün ', 20) : (n > 1 ? (i + 1) + '. namaz' : ''),
    time: ['6:10', '8:00', '10:30'][i], timeTo: T.range ? ['12:45', '18:00', '21:30'][i] : '',
    place: full ? rep('Eğitim Merkezi Ana Salon, Üst Kat ', 40) : (n > 1 ? 'Ana salon' : '')
  }));
  const base = { date: '2026-12-02', bayram: 'Kurban Bayramı' };   // 2026-12-02 = Çarşamba (en uzun gün adlarından biri)
  const full = { ...base, date: '2026-11-30', dateEnd: '2026-12-03', qrUrl: 'https://forms.example.org/kayit/uzun-bir-baglanti', qrNote: rep('Kayıt için okutun ', 40), title: rep('Büyük Yardım Kermesi ve Aile Şenliği Günü ', 40), script: rep('Hep Birlikte Güzel ', 24), slots: mk(rows, true),
    notes: Array.from({ length: T.maxNotes }, (_, i) => rep('Ev yapımı yemekler ve tatlılar ' + i + ' ', 40)).join('\n'),
    description: rep('Sohbet, ilahiler, çocuk etkinlikleri ve ikram. Tüm cemaatimiz davetlidir. ', 200), tebrik: rep('Bayramınız mübarek, hayırlı ve bereketli olsun ', 50), benefit: rep('Cami yararına düzenlenmiştir ', 40), badge: true };
  return {
    kisa: { ...base, title: 'Gece', script: '', slots: mk(1, false).map((r) => ({ ...r, place: '' })), notes: '', description: '', badge: false },
    orta: { ...base, title: 'Gençlik Gecesi', script: 'Buluşması', slots: mk(Math.min(2, rows), false), notes: 'Pide\nBaklava\nÇay ocağı', description: 'Sohbet, ilahiler ve ikram.', tebrik: 'Bayramınız mübarek olsun.', benefit: 'Cami yararına', qrUrl: 'https://a.example/k', qrNote: 'Kayıt', badge: true },
    uzun: full,
    sinir24: { ...base, title: 'Gençlik Buluşması Gecesi', script: 'Şemsiye Müğdat Ağırlama', slots: mk(Math.min(2, rows), false), notes: 'Pide\nBaklava', description: 'Sohbet ve ikram.', tebrik: 'Bayramınız mübarek olsun.' },
    sinir15: { ...base, title: 'Hayır Çarşısı Ğ', script: 'Hep Birlikte Güzel', slots: mk(rows, false), notes: 'Pide\nBaklava\nÇay\nTatlı\nKebap', description: 'Sohbet ve ikram.', badge: true }
  };
};
const cases = [];
for (const T of TYPES.filter((t) => t.id !== 'sabah')) for (const [vn, values] of Object.entries(variants(T)))
  for (const tpl of ['ev-cerceve', 'ev-kemer', 'ev-serit', 'ev-fener', 'ev-bayrak', 'ev-rozet', 'ev-hilal', 'ev-medalyon', 'ev-pencere', 'ev-ay', 'ev-pano', 'ev-sofra', 'ev-tezgah']) for (const theme of PRESETS.map((p) => p.id))
    for (const scale of [1, 1.05]) cases.push({ type: T.id, vn, values, tpl, theme, scale, guest: T.guest && vn !== 'kisa' ? 'Prof. Dr. Muhammed Abdurrahman Yılmazoğlu' : '', photo: T.guest && vn === 'sinir24' });

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 2100 } });
await p.goto('http://localhost:8765/tests/preview.html'); await p.evaluate(() => document.fonts.ready);
let fails = 0;
for (const c of cases) {
  const problems = await p.evaluate(async (c) => {
    const preset = Poster.theme.PRESETS.find((x) => x.id === c.theme);
    const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    const r = Poster.types.buildEventState(c.type, c.values, { theme: { ...preset, textScale: c.scale }, address: '197–205 High Street, Ponders End, EN3 4DZ', guestName: c.guest, guestPhotoUrl: c.photo ? png : null });
    if (!r.ok) return ['state error: ' + r.errors.join(' | ')];
    r.state.showHijri = c.vn !== 'kisa';
    document.getElementById('stage').innerHTML = Poster.getTemplate(c.tpl).render(r.state);
    document.querySelector('.poster').getBoundingClientRect();
    await document.fonts.ready; await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const root = document.querySelector('.poster'), poster = root.getBoundingClientRect();
    const $q = (s) => root.querySelector(s), $all = (s) => [...root.querySelectorAll(s)];
    const R = (el) => el.getBoundingClientRect();
    const textBox = (el) => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect(); };
    const out = [], rel = (n) => Math.round(n - poster.top);
    const floorEl = $q('.invite') || $q('.bar') || $q('.footer-strip');
    const floor = R(floorEl).top;
    const kids = (s) => { const e = $q(s); return e ? [...e.children].map(R).filter((x) => x.height > 0) : []; };
    const union = (rs) => rs.length ? { top: Math.min(...rs.map((x) => x.top)), bottom: Math.max(...rs.map((x) => x.bottom)) } : null;

    // 1) içerik bloğu alt şeride/davet satırına binmez
    const bodyKids = kids('.body').concat(kids('.lower'));
    const bu = union(bodyKids);
    if (bu && bu.bottom > floor - 4) out.push('content bottom ' + rel(bu.bottom) + ' > floor ' + rel(floor));
    // 2) üst blok ile içerik bloğu çakışmaz
    const head = $q('.top') || $q('.head');
    const pill = $q('.pill');
    if (pill && bu && bu.top < R(pill).bottom + 6) out.push('content top ' + rel(bu.top) + ' overlaps head/pill bottom ' + rel(R(pill).bottom));
    if (c.tpl === 'ev-kemer') {
      const ring = R($q('.photo-ring'));
      if (R(pill).bottom > ring.top - 4) out.push('kemer pill reaches the photo ring');
      if (bu && bu.top < ring.bottom + 2) out.push('kemer content starts inside the photo ring');
    }
    if (c.tpl === 'ev-serit') {
      const arch = R($q('svg.arch'));
      if (R(pill).bottom > arch.top + 6) out.push('serit pill reaches the arch art');
      if (bu && bu.top < arch.bottom - 6) out.push('serit content overlaps the arch art');
    }
    // çerçeveli süslü düzenler: içerik kendi kutusunda kalır (kutu süslerin içinde biter)
    if (['ev-pano', 'ev-sofra', 'ev-tezgah'].includes(c.tpl)) {
      const box = R($q('.lower')), lu = union(kids('.lower'));
      if (lu && (lu.top < box.top - 2 || lu.bottom > box.bottom + 2)) out.push('content leaves the frame (' + rel(lu.top) + '..' + rel(lu.bottom) + ' vs ' + rel(box.top) + '..' + rel(box.bottom) + ')');
    }
    // 3) metinler güvenli alanda
    const inset = c.tpl === 'ev-cerceve' ? 100 : 60;
    for (const s of ['.title', '.script', '.pill', '.bismillah', '.s-time', '.s-place', '.s-label', '.notes li', '.desc', '.benefit', '.tebrik', '.badge', '.who-name', '.who-label', '.invite']) {
      for (const el of $all(s)) {
        const t = textBox(el);
        if (t.width === 0) continue;
        if (t.left < poster.left + inset || t.right > poster.right - inset) out.push(s + ' leaves the safe area (' + rel(t.left + poster.top - poster.left) + '..' + Math.round(t.right - poster.left) + ')');
      }
    }
    if (c.tpl === 'ev-kemer') for (const s of ['.title', '.script', '.pill']) for (const el of $all('.head ' + s)) { if (textBox(el).width > 900) out.push('kemer ' + s + ' wider than the arch (' + Math.round(textBox(el).width) + ')'); }
    if (c.tpl === 'ev-kemer') for (const el of $all('.head .bismillah')) { if (textBox(el).width > 720) out.push('kemer bismillah too wide'); }
    // 4) saat sütunları taşmaz
    for (const sl of $all('.slot')) if (sl.scrollWidth > sl.clientWidth + 1) out.push('slot overflows its column (' + sl.scrollWidth + ' > ' + sl.clientWidth + ')');
    // 5) notlar kutunun içinde
    const nb = $q('.notebox');
    if (nb) { const bx = R(nb); for (const li of $all('.notes li, .desc')) { const t = R(li); if (t.right > bx.right + 1 || t.bottom > bx.bottom + 1) out.push('note leaves its box'); } }
    // 6) logo yüzeyi beyaz
    const fs = $q('.footer-strip'); if (fs && getComputedStyle(fs).backgroundColor !== 'rgb(255, 255, 255)') out.push('logo strip not white');
    return out;
  }, c);
  if (problems.length) { fails++; if (process.env.ALL || fails <= 20) console.log('FAIL', c.type, c.vn, c.tpl, c.theme, '→', [...new Set(problems)].join('; ')); }
}
await b.close();
console.log(fails ? fails + ' of ' + cases.length + ' cases FAILED' : 'ALL ' + cases.length + ' EVENT LAYOUT CASES PASSED');
process.exit(fails ? 1 : 0);
