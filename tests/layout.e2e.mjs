// Her şablon × en uzun metinler (± uzun konuk adı) × tüm hazır temalar × metin ölçeği {1, 1.05}:
// metin alt şeride/davet satırına binmemeli, başlıklar posterden taşmamalı, logo yüzeyleri beyaz kalmalı.
// Kullanım: python3 -m http.server 8765 (proje kökünde) ardından: node tests/layout.e2e.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { PRESETS } = require('../js/theme.js');
const LONG_NAME = 'Prof. Dr. Muhammed Abdurrahman Yılmazoğlu';
const cases = [];
for (const tpl of ['sade', 'ayetli', 'siluet-serit', 'siluet-hap', 'konuklu', 'sb-mihrap'])
  for (const ids of [['hadis-hac-umre'], ['hadis-gece'], ['hadis-emekleyerek'], ['kaf-39', 'hadis-hac-umre']])
    for (const guest of tpl === 'konuklu' ? ['Ali Veli', LONG_NAME] : [''])
      for (const theme of PRESETS.map((p) => p.id))
        for (const scale of [1, 1.05]) cases.push({ tpl, ids, guest, theme, scale });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 2100 } });
await p.goto('http://localhost:8765/tests/preview.html');
await p.evaluate(() => document.fonts.ready);
let fails = 0;
for (const c of cases) {
  const problems = await p.evaluate(async (c) => {
    const preset = Poster.theme.PRESETS.find((x) => x.id === c.theme);
    const r = Poster.buildState({ date: '2026-11-29', time: '06.10', itemIds: c.ids, content: Poster.content.CONTENT.concat(Poster.content.HELD), guestName: c.guest, address: '197–205 High Street, Ponders End, EN3 4DZ', theme: { ...preset, textScale: c.scale } });
    r.state.showHijri = true;
    document.getElementById('stage').innerHTML = Poster.getTemplate(c.tpl).render(r.state);
    document.querySelector('.poster').getBoundingClientRect();
    await document.fonts.ready; await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const R = (s) => { const e = document.querySelector('.poster ' + s); return e ? e.getBoundingClientRect() : null; };
    const poster = document.querySelector('.poster').getBoundingClientRect();
    const floor = R('.invite') || R('.bar') || R('.foot') || (document.querySelector('.tpl-mh') && R('.footer-strip'));
    const out = [];
    for (const s of ['.hadis', '.extra', '.quote', '.who']) {
      const r2 = R(s);
      if (r2 && floor && r2.bottom > floor.top - 4) out.push(s + ' bottom ' + Math.round(r2.bottom - poster.top) + ' > floor top ' + Math.round(floor.top - poster.top));
    }
    const who = R('.who'), had = R('.hadis'), q = R('.quote'), ex = R('.extra'), rule = R('.lower .rule') || R('.rule');
    if (who && had && who.bottom > had.top) out.push('who overlaps hadis');
    if (q && ex && q.bottom > ex.top) out.push('quote overlaps extra');
    if (rule && had && !document.querySelector('.tpl-konuklu') && rule.bottom > had.top) out.push('rule overlaps hadis');
    const quote = document.querySelector('.poster .quote');
    if (quote && parseFloat(getComputedStyle(quote).paddingTop) < 40) out.push('quote padding squeezed');
    const inset = /tpl-(sade|ayetli)/.test(document.querySelector('.poster').className) ? 70 : 16;
    for (const s of ['.title', '.script', '.time', '.rule', '.who-name', '.hadis .h-text', '.q-text', '.ar']) {
      const el = document.querySelector('.poster ' + s); if (!el) continue;
      const range = document.createRange(); range.selectNodeContents(el);   // blok genişliği değil, yazının kendi genişliği
      const e = range.getBoundingClientRect();
      if (e.left < poster.left + inset || e.right > poster.right - inset) out.push(s + ' leaves the safe area (' + Math.round(e.left - poster.left) + '..' + Math.round(e.right - poster.left) + ')');
    }
    for (const s of ['.footer-strip', '.tpl-siluet-hap .foot']) {
      const e = document.querySelector('.poster ' + (s.startsWith('.tpl') ? s.replace('.tpl-siluet-hap ', '') : s));
      if (e && getComputedStyle(e).backgroundColor.match(/\d+/g).slice(0, 3).reduce((x, y) => x + +y, 0) > 330) out.push('logo strip not dark');
    }
    return out;
  }, c);
  if (problems.length) { fails++; if (fails <= 25) console.log('FAIL', JSON.stringify(c), problems.join('; ')); }
}
await b.close();
console.log(fails ? fails + ' of ' + cases.length + ' cases FAILED' : 'ALL ' + cases.length + ' LAYOUT CASES PASSED');
process.exit(fails ? 1 : 0);
