// Hicri tarih, tarih aralığı ve QR: arayüzden poster önizlemesine. Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { unfold } from './helpers/unfold.mjs';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 1800 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
let bad = 0; const check = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' ' + (x || ''))); if (!ok) bad++; };
await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.evaluate(() => document.fonts.ready);
await unfold(p);
const poster = () => p.evaluate(() => document.querySelector('#scaler .poster')?.innerText || '');
await p.click('.tpl-card[data-id="siluet-serit"]');
check('no hijri by default', (await p.locator('#scaler .hj').count()) === 0);
await p.check('#hijri');
check('hijri line after checkbox (sabah)', (await p.locator('#scaler .hj').count()) === 1, await poster());
await p.reload(); await p.evaluate(() => document.fonts.ready);
check('hijri choice survives reload', await p.isChecked('#hijri') && (await p.locator('#scaler .hj').count()) === 1);
// kermes: bitiş tarihi + QR
await p.click('.type-btn:has-text("Kermes")');
await p.fill('[data-key="date"]', '2026-06-05'); await p.fill('[data-key="dateEnd"]', '2026-06-07');
await p.fill('.slot-row [data-f="time"] >> nth=0', '10:00');
await p.fill('[data-key="qrUrl"]', 'https://icmg.org.uk/kayit'); await p.fill('[data-key="qrNote"]', 'Kayıt için okutun');
check('date range on the poster', /5–7 HAZİRAN 2026/.test(await poster()), await poster());
check('qr row on the poster', (await p.locator('#scaler .ev-qr svg').count()) === 1);
check('hijri still shown on the event poster', (await p.locator('#scaler .hj').count()) === 1);
await p.fill('[data-key="dateEnd"]', '2026-06-01');
check('bad end date shows an error', /Bitiş tarihi/.test(await p.evaluate(() => document.body.innerText)));
check('no page errors', errs.length === 0, errs.join('|'));
await b.close(); process.exit(bad ? 1 : 0);
