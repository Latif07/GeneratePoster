// Telefon: alt çubuk görünür, Önizle tam ekran açar, İndir düğmesi çalışır durumda
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 800 } });
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(500);
ok(await p.locator('#mbar').isVisible(), 'alt çubuk görünür');
for (const [tab, el] of [['tur', '.type-btn'], ['bilgi', '#date'], ['tasarim', '.tpl-card'], ['renk', '.theme-card'], ['ayet', '#search']]) {
  await p.click('.tabs [data-tab="' + tab + '"]');
  ok(await p.locator(el).first().isVisible() && await p.locator('#preview').isVisible(), 'sekme ' + tab + ': ' + el + ' ve poster görünür');
}
await p.click('#mPrev'); await p.waitForTimeout(300);
ok(await p.locator('.side.open').count() === 1, 'önizleme açıldı');
ok(await p.locator('#preview').isVisible(), 'önizleme görünür');
await p.click('#closePrev'); await p.waitForTimeout(200);
ok(await p.locator('.side.open').count() === 0, 'önizleme kapandı');
await p.click('.tabs [data-tab="tur"]');
ok(!(await p.locator('#hq').isVisible()), 'boyut ve kalite seçenekleri kapalı başlar');
await p.click('#dlOptions > summary');
ok(await p.locator('#hq').isVisible(), 'baskı kalitesi seçeneklerde');
ok(await p.locator('#fmtBar .fmt-note').isVisible(), 'kapalı boyutların nedeni düğmelerin yanında görünür');
const dl = p.waitForEvent('download', { timeout: 20000 });
await p.click('#mDl'); const d = await dl; ok(/\.png$/.test(d.suggestedFilename()), 'png indi');
const d2 = await b.newPage({ viewport: { width: 1300, height: 900 } }); await d2.goto('http://localhost:8765/index.html');
ok(!(await d2.locator('#mbar').isVisible()), 'masaüstünde alt çubuk yok');
console.log(fail ? fail + ' FAIL' : 'ALL OK'); await b.close(); process.exit(fail ? 1 : 0);
