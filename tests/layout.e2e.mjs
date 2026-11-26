// Her şablon × en uzun metinler (± uzun konuk adı): metin alt şeride/davet satırına binmemeli.
// Kullanım: python3 -m http.server 8765 (proje kökünde) ardından: node tests/layout.e2e.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const LONG_NAME = 'Prof. Dr. Muhammed Abdurrahman Yılmazoğlu';
const cases = [];
for (const tpl of ['sade', 'ayetli', 'siluet-serit', 'siluet-hap', 'konuklu'])
  for (const ids of [['hadis-hac-umre'], ['hadis-gece'], ['hadis-emekleyerek'], ['kaf-39', 'hadis-hac-umre']])
    for (const guest of tpl === 'konuklu' ? ['Ali Veli', LONG_NAME] : [''])
      cases.push({ tpl, ids, guest });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 2100 } });
let fails = 0;
for (const c of cases) {
  await p.goto('http://localhost:8765/tests/preview.html?' + new URLSearchParams({ tpl: c.tpl, ids: c.ids.join(','), guest: c.guest, time: '06.10' }));
  await p.evaluate(() => document.fonts.ready);
  const problems = await p.evaluate(() => {
    const R = (s) => { const e = document.querySelector('.poster ' + s); return e ? e.getBoundingClientRect() : null; };
    const poster = document.querySelector('.poster').getBoundingClientRect();
    const floor = R('.invite') || R('.bar') || R('.foot');
    const out = [];
    for (const s of ['.hadis', '.extra', '.quote', '.who']) {
      const r = R(s);
      if (r && floor && r.bottom > floor.top - 4) out.push(s + ' bottom ' + Math.round(r.bottom - poster.top) + ' > floor top ' + Math.round(floor.top - poster.top));
    }
    const who = R('.who'), had = R('.hadis'), q = R('.quote'), ex = R('.extra'), rule = R('.lower .rule') || R('.rule');
    if (who && had && who.bottom > had.top) out.push('who overlaps hadis');
    if (q && ex && q.bottom > ex.top) out.push('quote overlaps extra');
    if (rule && had && !document.querySelector('.tpl-konuklu') && rule.bottom > had.top) out.push('rule overlaps hadis');
    const quote = document.querySelector('.poster .quote');
    if (quote) { const cs = getComputedStyle(quote); if (parseFloat(cs.paddingTop) < 40) out.push('quote padding squeezed ' + cs.paddingTop); }
    return out;
  });
  if (problems.length) { fails++; console.log('FAIL', JSON.stringify(c), problems.join('; ')); }
}
await b.close();
console.log(fails ? fails + ' of ' + cases.length + ' cases FAILED' : 'ALL ' + cases.length + ' LAYOUT CASES PASSED');
process.exit(fails ? 1 : 0);
