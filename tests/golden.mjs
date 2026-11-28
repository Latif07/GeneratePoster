// Altın görüntüler: 5 düzen × 3 içerik, yarı ölçekte. Kullanım (sunucu: python3 -m http.server 8765):
//   node tests/golden.mjs update   → görüntüleri yazar
//   node tests/golden.mjs check    → karşılaştırır (en fazla %0,3 piksel, kanal başına >24 farklı olabilir)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = path.join(path.dirname(new URL(import.meta.url).pathname), 'golden');
const mode = process.argv[2];
if (!['update', 'check'].includes(mode)) { console.error('kullanım: update | check'); process.exit(2); }
const TEMPLATES = ['sade', 'ayetli', 'siluet-serit', 'siluet-hap', 'konuklu'];
const CONTENT = { A: { ids: 'hadis-himaye' }, B: { ids: 'hadis-hac-umre' }, C: { ids: 'isra-78,hadis-himaye', guest: 'Prof. Dr. Muhammed Abdurrahman Yılmazoğlu' } };
const MAX_RATIO = 0.003, CH_TOL = 24;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 2100 }, deviceScaleFactor: 0.5 });
let bad = 0, n = 0;
for (const t of TEMPLATES) for (const [k, c] of Object.entries(CONTENT)) {
  n++;
  const q = new URLSearchParams({ tpl: t, date: '2026-11-29', time: ['sade', 'ayetli'].includes(t) ? '06:45' : '06.10', ids: c.ids, guest: c.guest || '' });
  await p.goto('http://localhost:8765/tests/preview.html?' + q);
  await p.evaluate(() => document.fonts.ready);
  const buf = await (await p.$('.poster')).screenshot();
  const file = path.join(dir, `${t}-${k}.png`);
  if (mode === 'update') { fs.writeFileSync(file, buf); continue; }
  if (!fs.existsSync(file)) { console.log('FAIL', t, k, 'altın dosya yok'); bad++; continue; }
  const gold = fs.readFileSync(file);
  const ratio = await p.evaluate(async ([a, g, tol]) => {
    const load = (b64) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'data:image/png;base64,' + b64; });
    const [A, G] = await Promise.all([load(a), load(g)]);
    if (A.width !== G.width || A.height !== G.height) return 1;
    const px = (im) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height).data; };
    const da = px(A), dg = px(G); let diff = 0;
    for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - dg[i]) > tol || Math.abs(da[i + 1] - dg[i + 1]) > tol || Math.abs(da[i + 2] - dg[i + 2]) > tol) diff++;
    return diff / (da.length / 4);
  }, [buf.toString('base64'), gold.toString('base64'), CH_TOL]);
  if (ratio > MAX_RATIO) { bad++; console.log('FAIL', t, k, (ratio * 100).toFixed(2) + '% piksel farklı'); }
}
await b.close();
if (mode === 'update') console.log('yazıldı:', n);
else { console.log(bad ? bad + ' of ' + n + ' GOLDEN CASES DIFFER' : 'ALL ' + n + ' GOLDEN CASES MATCH'); process.exit(bad ? 1 : 0); }
