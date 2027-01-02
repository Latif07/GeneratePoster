// Paylaş düğmesi: yalnız dosya paylaşabilen tarayıcıda görünür, PNG'yi telefonun paylaşma penceresine verir
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } };
const URL_ = 'http://localhost:8765/index.html';
const fake = (supported) => {
  window.__shared = []; window.__mode = 'ok';
  navigator.canShare = supported ? (d) => !!(d && d.files && d.files.length) : undefined;
  navigator.share = async (d) => {
    if (window.__mode !== 'ok') throw new DOMException('x', window.__mode);
    const f = d.files[0], bmp = await createImageBitmap(f); window.__shared.push({ name: f.name, type: f.type, size: f.size, w: bmp.width, h: bmp.height });
  };
};
const open = async (supported, viewport = { width: 390, height: 844 }) => {
  const p = await b.newPage({ viewport }); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); p.on('dialog', (d) => d.accept());
  await p.addInitScript(fake, supported); await p.goto(URL_); await p.waitForTimeout(500); return p;
};
const idle = (p) => p.waitForFunction(() => !document.querySelector('#mShare').disabled && !/Hazırlanıyor/.test(document.querySelector('#mShare').textContent), null, { timeout: 30000 });
const label = (p, id = '#mShare') => p.locator(id).innerText();

const off = await open(false);
ok(!(await off.locator('#mShare').isVisible()), 'desteklenmiyorsa düğme yok'); await off.close();

const p = await open(true);
ok(await p.locator('#mShare').isVisible() && await p.locator('#mDl').isVisible(), 'telefonda iki düğme de görünür');
const over = await p.evaluate(() => [...document.querySelectorAll('#mbar .btn')].filter((x) => !x.hidden).some((x) => x.scrollWidth > x.clientWidth + 1 || x.getBoundingClientRect().right > innerWidth || x.getBoundingClientRect().height < 44));
ok(!over, 'düğmeler çubuğa sığar');
ok(await label(p, '#mDl') === 'İndir', 'iki düğme yan yanayken kısa ad');
await p.click('#mShare'); await p.waitForFunction(() => window.__shared.length === 1, null, { timeout: 30000 }); await idle(p);
const s = await p.evaluate(() => window.__shared[0]);
ok(/\.png$/.test(s.name) && s.type === 'image/png' && s.w > 500 && s.h > 500, 'dolu bir PNG paylaşıldı ' + JSON.stringify(s));
ok(await label(p) === 'Paylaş', 'düğme eski hâline döndü');

await p.evaluate(() => { window.__mode = 'NotAllowedError'; }); await p.click('#mShare');
await p.waitForFunction(() => /Hazır, gönder/.test(document.querySelector('#mShare').textContent), null, { timeout: 30000 });
await p.evaluate(() => { window.__mode = 'ok'; }); await p.click('#mShare');
await p.waitForFunction(() => window.__shared.length === 2, null, { timeout: 1500 }); ok(true, 'ikinci dokunuş hazır resmi hemen gönderir');
await p.evaluate(() => { window.__mode = 'NotAllowedError'; }); await p.click('#mShare');
await p.waitForFunction(() => /Hazır, gönder/.test(document.querySelector('#mShare').textContent), null, { timeout: 30000 });
await p.click('.tabs [data-tab="renk"]'); ok(await label(p) === 'Paylaş', 'posterde değişiklik olabilecekse hazır resim atılır');

await p.evaluate(() => { window.__mode = 'AbortError'; }); await p.click('#mShare'); await p.waitForTimeout(300); await idle(p);
ok(!(await p.locator('#mErr').isVisible()), 'vazgeçmek hata sayılmaz');
await p.evaluate(() => { window.__mode = 'DataError'; }); await p.click('#mShare');
await p.waitForSelector('#mErr:not([hidden])', { timeout: 30000 }); ok(/indirip/.test(await p.locator('#mErr').innerText()), 'gerçek hatada ne yapılacağı yazar');
ok(!p.errs.length, 'sayfa hatası yok ' + p.errs.join());

const d = await open(true, { width: 1300, height: 900 });
ok(await d.locator('#share').isVisible(), 'masaüstünde destek varsa düğme görünür');
await d.click('#share'); await d.waitForFunction(() => window.__shared.length === 1, null, { timeout: 30000 });
console.log(fail ? fail + ' FAIL' : 'ALL OK'); await b.close(); process.exit(fail ? 1 : 0);
