// Program listesi ve Haftalık program: kısa / dolu / en uzun içerik × 3 tema × 3 kimlik. Metin alt şeride binmemeli, satırlar taşmamalı.
// Kullanım: python3 -m http.server 8765 (proje kökünde) ardından: node tests/liste-layout.e2e.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const rep = (c, n) => c.repeat(n).slice(0, n);
const row = (g, y, e, t, s) => [g, y, e, t, s].join(' | ');
const variants = {
  plist: {
    kisa: { baslik: 'Gece', alt: '', maddeler: 'Sohbet', yer: '', adres: '' },
    varsayilan: {},
    dolu: { baslik: 'Hayırlı\nGeceler\nProgramı', alt: rep('DAVETLİSİNİZ ', 60), dateEnd: '2026-12-12', maddeler: Array.from({ length: 7 }, (_, i) => rep('Uzun program maddesi numara ' + i + ' ', 44)).join('\n'), yer: rep('Eğitim Merkezi ', 44), adres: rep('197 High Street Ponders End ', 70), qrUrl: 'https://a.example/kayit', qrNote: 'Kayıt için okutun' },
    uzunBaslik: { baslik: rep('Mİ', 16) + '\n' + rep('W', 16) }
  },
  haftalik: {
    kisa: { s2: '', s3: '', s4: '', s1: row('Pzt', '', 'Sohbet', '', '') },
    varsayilan: {},
    dolu: Object.fromEntries([['s1', 5], ['s2', 5], ['s3', 2]].concat([['s4', 0]]).map(([k, n]) => [k, Array.from({ length: n }, () => row(rep('Cumartesi akşamı', 20), rep('Camii ana salon', 20), rep('Çok uzun bir etkinlik adı gösterisi', 40), rep('Genç Kızlar', 20), '19:30-21:30')).join('\n')])),
    on: { s1: Array.from({ length: 5 }, () => row('Pzt', "Camii'de", 'Eğitim', 'Hanımlar', '10:00-12:00')).join('\n'), s2: Array.from({ length: 5 }, () => row('Sal', "Camii'de", 'Eğitim', 'Hanımlar', '10:00-12:00')).join('\n'), s3: row('Paz', '', 'Namaz', 'Herkes', 'vaktinde'), s4: row('Hs', '', 'Çocuk', 'Çocuklar', '09:00-17:00') }
  }
};
const idents = [null, { teskilat: 'kadin', birim: 'Kurumsal İletişim', web: 'www.icmg.org.uk', social: '@icmgenfieldkadin', email: 'enfield@icmg.org.uk' }, { sube: 'Edmonton', teskilat: 'sube', birim: '', web: '', social: '', email: '' }];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1700, height: 2100 } });
await p.goto('http://localhost:8765/tests/preview.html'); await p.evaluate(() => document.fonts.ready);
let bad = 0, n = 0;
for (const [type, tpl] of [['plist', 'pl-liste'], ['haftalik', 'hf-liste']]) for (const [vn, vals] of Object.entries(variants[type])) for (const theme of ['zumrut', 'siyah', 'lacivert']) for (const [ii, ident] of idents.entries()) {
  n++;
  const out = await p.evaluate(async ([type, tpl, vals, theme, ident]) => {
    const preset = Poster.theme.PRESETS.find((x) => x.id === theme) || Poster.theme.DEFAULT_THEME;
    const r = Poster.types.buildEventState(type, { ...Poster.types.defaultValues(type), date: '2026-12-10', ...vals }, { theme: preset });
    if (!r.ok) return ['build failed: ' + r.errors.join('|')];
    if (ident) r.state.ident = ident;
    document.getElementById('stage').innerHTML = Poster.getTemplate(tpl).render(r.state);
    await document.fonts.ready; await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const root = document.querySelector('.poster'), pr = root.getBoundingClientRect(), o = [];
    const ban = root.querySelector('.footer-strip'), br = ban.getBoundingClientRect();
    if (Math.abs(br.bottom - pr.bottom) > 1) o.push('banner not flush');
    const texts = [...root.querySelectorAll('h1,h2,p,li,b,span,.hf-name,.hf-time')].filter((el) => !ban.contains(el) && el.children.length === 0 && el.textContent.trim());
    for (const el of texts) { const r2 = el.getBoundingClientRect(); if (r2.bottom > br.top + 1 && r2.height) o.push('text over banner: ' + el.textContent.slice(0, 20)); if (r2.right > pr.right + 1 || r2.left < pr.left - 1) o.push('text off poster: ' + el.textContent.slice(0, 20)); }
    for (const el of root.querySelectorAll('.hf-row, .pl-items li, .pl-loc, .pl-date')) {
      const rr = el.getBoundingClientRect();
      for (const k of el.querySelectorAll('*')) { if (k.children.length) continue; const kr = k.getBoundingClientRect(); if (kr.width && (kr.right > rr.right + 1 || kr.bottom > rr.bottom + 1 || kr.top < rr.top - 1)) { o.push('child overflows its box: ' + k.textContent.slice(0, 20)); break; } }
    }
    // satır adı sığmıyorsa üç nokta (taşma) değil kesilme olmamalı: scrollWidth kontrolü
    for (const el of root.querySelectorAll('.hf-name, .hf-meta')) if (el.scrollWidth > el.clientWidth + 1) o.push('hf text clipped: ' + el.textContent.slice(0, 20));
    if (root.querySelector('.pl-items')) { const it = root.querySelector('.pl-items'), lo = root.querySelector('.pl-loc'); if (lo && it.getBoundingClientRect().bottom > lo.getBoundingClientRect().top + 1) o.push('items overlap place bar'); const ph = root.querySelector('.pl-ph'); if (ph && ph.getBoundingClientRect().bottom > it.getBoundingClientRect().top + 1) o.push('heading overlaps items'); }
    return o;
  }, [type, tpl, vals, theme, ident]);
  if (out.length) { bad++; console.log('FAIL', type, vn, theme, ii, [...new Set(out)].slice(0, 4).join('; ')); }
}
await b.close();
console.log(bad ? bad + ' of ' + n + ' FAILED' : 'ALL ' + n + ' LISTE LAYOUT CASES PASSED');
process.exit(bad ? 1 : 0);
