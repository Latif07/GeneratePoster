// Kimlik kartı: teşkilat/birim seçimi posterin alt bandını değiştirir, yenilemede kalır, sıfırlanır. Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 1800 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
let bad = 0; const check = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' ' + (x || ''))); if (!ok) bad++; };
await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.evaluate(() => document.fonts.ready);
const txt = () => p.evaluate(() => document.querySelector('#scaler .footer-strip, #scaler .foot')?.innerText || '');
check('default banner is Enfield Şubesi', (await p.locator('#scaler .lockup').count()) === 1 && /ENFIELD ŞUBESİ/.test(await txt()), await txt());
await p.click('[data-tes="merkez"]');
check('Eğitim Merkezi option has no lockup', (await p.locator('#scaler .lockup').count()) === 0);
await p.click('[data-tes="kadin"]'); await p.click('[data-birim="İrşad"]');
check('lockup shows teşkilat and birim', /KADINLAR KOLLARI/.test(await txt()) && /İrşad/.test(await txt()), await txt());
await p.fill('#identSocial', '@icmgenfield'); await p.fill('#identEmail', 'info@icmg.org.uk');
check('social and email in the banner', /@icmgenfield · info@icmg.org.uk/.test(await txt()), await txt());
await p.fill('#birimOzel', 'Hafızlık');
check('custom birim', /Hafızlık/.test(await txt()), await txt());
await p.fill('#identSube', 'Edmonton');
check('şube name on banner and top line', /EDMONTON ŞUBESİ/.test(await txt()), await txt());
await p.reload(); await p.evaluate(() => document.fonts.ready);
check('identity survives reload', /Hafızlık/.test(await txt()) && /KADINLAR/.test(await txt()) && /EDMONTON/.test(await txt()), await txt());
// diğer türlerde de uygulanır
await p.click('.type-btn >> nth=1');
check('applies to event types', /KADINLAR KOLLARI/.test(await txt()), await txt());
await p.click('#identReset');
check('reset restores default', (await p.locator('#scaler .lockup').count()) === 1 && /www.icmg.org.uk/.test(await txt()));
check('no page errors', errs.length === 0, errs.join('|'));
await b.close(); process.exit(bad ? 1 : 0);
