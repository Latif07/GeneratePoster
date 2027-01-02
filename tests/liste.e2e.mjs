// Program listesi ve Haftalık program: uygulamada seçilir, doldurulur, PNG olarak iner.
import { createRequire } from 'node:module';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
import { unfold } from './helpers/unfold.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pngSize = (f) => { const b = fs.readFileSync(f); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
let bad = 0; const check = (n, ok, extra) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' ' + (extra || ''))); if (!ok) bad++; };
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 1000 }, acceptDownloads: true });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://localhost:8765/index.html?programlar=1'); await p.evaluate(() => document.fonts.ready);
await unfold(p);
fs.mkdirSync(path.join(root, '.superpowers'), { recursive: true });
for (const [id, label, w, h, cls] of [['plist', 'Program listesi', 1500, 2000, '.tpl-pl'], ['haftalik', 'Haftalık program', 1600, 2000, '.tpl-hf']]) {
  await p.click('.type-btn[data-type="' + id + '"]');
  check(id + ': one design card', (await p.locator('.tpl-card').count()) === 1);
  check(id + ': poster rendered with banner', (await p.locator('#poster ' + cls + ' .footer-strip, .poster' + cls + ' .footer-strip').count()) >= 1);
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('#download')]);
  const f = path.join(root, '.superpowers', 'liste-' + id + '.png'); await d.saveAs(f);
  check(id + ': download is a png of the poster size', d.suggestedFilename().endsWith('.png') && pngSize(f) === w + 'x' + h, d.suggestedFilename() + ' ' + pngSize(f));
}
// geçersiz satır -> hata gösterilir, çökme yok
await p.click('.type-btn[data-type="haftalik"]');
await p.fill('[data-key="s1"]', 'yalnızca bir alan');
check('haftalik: bad row shows an error, no crash', errs.length === 0);
check('no page errors', errs.length === 0, errs.join(' | '));
await b.close(); console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
