// Hazır programlar: tür seçimi, form, fotoğraf kolajı, kalıcılık, mobil taşma. Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 1800 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
let bad = 0; const check = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' ' + (x || ''))); if (!ok) bad++; };
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.evaluate(() => document.fonts.ready);
const txt = () => p.evaluate(() => document.querySelector('#scaler .poster')?.innerText || '');
check('program group heading and ten buttons', (await p.locator('.type-group').count()) === 1 && (await p.locator('.type-btn').count()) === 16);
for (const [label, tpl] of [['Eğitime kayıt', 'pg-kart'], ['Gençlik kampı', 'pg-kart'], ['Hayırlı gece', 'pg-serit'], ['Kapanış programı', 'pg-kart']]) {
  await p.click('.type-btn:has-text("' + label + '")');
  check(label + ': two layouts offered', (await p.locator('.tpl-card').count()) === 2);
  await p.click('.tpl-card[data-id="' + tpl + '"]');
  check(label + ': poster renders with banner', (await p.locator('#scaler .tpl-pg .footer-strip').count()) === 1 && (await p.locator('#errors:not([hidden])').count()) === 0, await txt());
}
// kapanış: üç fotoğraf yuvası -> kolaj
await p.click('.type-btn:has-text("Kapanış programı")');
check('no collage without photos', (await p.locator('#scaler .pg-hero').count()) === 0);
for (const k of ['f1', 'f2', 'f3']) await p.setInputFiles('#evf-' + k, { name: k + '.png', mimeType: 'image/png', buffer: png });
await p.waitForSelector('#scaler .pg-hero.h-trio img');
check('trio collage with 3 photos', (await p.locator('#scaler .pg-hero.h-trio img').count()) === 3);
await p.click('[data-clear-asset="f2"]');
check('"Varsayılana dön" empties one slot', (await p.locator('#scaler .pg-hero.h-trio img').count()) === 2 && (await p.locator('#scaler .pg-hero .ph-empty').count()) === 1);
// kamp: tarih aralığı + etiket
await p.click('.type-btn:has-text("Ortaöğretim kampı")');
await p.fill('[data-key="date"]', '2026-06-05'); await p.fill('[data-key="dateEnd"]', '2026-06-07');
check('camp date range card', /5–7 Haziran/.test(await txt()), await txt());
await p.setInputFiles('#evf-f1', { name: 'a.png', mimeType: 'image/png', buffer: png });
await p.fill('[data-key="etiket"]', 'DOĞA · OYUN');
check('camp photo label', /DOĞA · OYUN/.test(await txt()));
// kalıcılık
await p.reload(); await p.evaluate(() => document.fonts.ready);
check('program type and inputs survive reload', /5–7 Haziran/.test(await txt()), await txt());
// kimlik ve hicri diğer türlerle aynı
await p.check('#hijri');
check('hijri on program cards', (await p.locator('#scaler .pg-card .hj').count()) === 1);
// hata
await p.fill('[data-key="saat"]', '99:99');
check('invalid time shows an error', /Saat geçersiz/.test(await p.evaluate(() => document.body.innerText)));
await p.fill('[data-key="saat"]', '10:00');
// mobil
const mp = await b.newPage({ viewport: { width: 390, height: 800 } });
await mp.goto('http://localhost:8765/index.html'); await mp.waitForSelector('.type-btn'); await mp.click('.type-btn:has-text("Hayırlı gece")');
check('no horizontal overflow on mobile', await mp.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
check('no page errors', errs.length === 0, errs.join('|'));
await b.close(); process.exit(bad ? 1 : 0);
