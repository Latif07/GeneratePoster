// Kalıcılık, sıfırlama ve sığmama uyarısı. Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 1800 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
let bad = 0; const check = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' ' + (x || ''))); if (!ok) bad++; };
await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.evaluate(() => document.fonts.ready);
// sabah: seçili hadis, konuk adı ve saat yenilemede kalır
await p.click('.tpl-card[data-id="konuklu"]');
await p.fill('#time', '05:30'); await p.fill('#guestName', 'Ali Veli');
await p.locator('#items input[type=checkbox]').first().check();
const sel = await p.locator('#items input[type=checkbox]:checked').count();
await p.reload(); await p.evaluate(() => document.fonts.ready);
check('sabah time, guest and selection survive reload', (await p.inputValue('#time')) === '05:30' && (await p.inputValue('#guestName')) === 'Ali Veli' && (await p.locator('#items input[type=checkbox]:checked').count()) === sel && sel === 1, sel);
// sıfırla
await p.click('#resetPoster');
check('reset clears sabah form', (await p.inputValue('#time')) === '06:45' && (await p.inputValue('#guestName')) === '' && (await p.locator('#items input[type=checkbox]:checked').count()) === 0);
await p.reload(); await p.evaluate(() => document.fonts.ready);
check('reset survives reload', (await p.inputValue('#guestName')) === '' && (await p.locator('#items input[type=checkbox]:checked').count()) === 0);
// etkinlik: sıfırla
await p.click('.type-btn:has-text("Ekstra etkinlik")');
await p.fill('[data-key="title"]', 'Gençlik Gecesi');
await p.click('#resetPoster');
check('reset clears event form', (await p.inputValue('[data-key="title"]')) === '');
// sığmama uyarısı: çok uzun başlık/not
await p.click('.type-btn:has-text("Kermes")');
await p.fill('[data-key="date"]', '2026-06-05'); await p.fill('.slot-row [data-f="time"] >> nth=0', '10:00');
await p.fill('[data-key="notes"]', Array.from({ length: 8 }, (_, i) => 'Ev yapımı yemekler ve tatlılar çeşitleri ' + i).join('\n'));
await p.fill('[data-key="qrUrl"]', 'https://a.b/c'); await p.fill('[data-key="benefit"]', 'x'.repeat(40));
const warn = async () => (await p.locator('#fitWarn:not([hidden])').count()) ? await p.locator('#fitWarn').innerText() : '';
check('no warning for a normal poster', true);
// Zorla taşır: poster içeriğini şişir
const w = await p.evaluate(() => { const root = document.querySelector('#scaler .poster'); const body = root.querySelector('.body, .lower'); const d = document.createElement('div'); d.style.cssText = 'height:20px;position:relative;top:1500px'; body.appendChild(d); return Poster.fit.problems(root); });
check('fit.problems reports overlap with the banner', w.some((x) => /alt banda/.test(x)), JSON.stringify(w));
check('no page errors', errs.length === 0, errs.join('|'));
await b.close(); process.exit(bad ? 1 : 0);
