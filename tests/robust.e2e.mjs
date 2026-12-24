// Bozuk kayıtlı veri ve geçersiz form önizlemeyi çökertmez. Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { unfold } from './helpers/unfold.mjs';
const b = await chromium.launch();
let bad = 0; const check = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' ' + (x || ''))); if (!ok) bad++; };
const cases = [
  ['empty program title', { kahvalti: { baslik: '' } }, 'kahvalti'],
  ['bad program time', { genel: { saat: 'xx' } }, 'genel'],
  ['kermes end before start', { kermes: { date: '2026-12-10', dateEnd: '2026-12-01' } }, 'kermes'],
  ['konferans end before start', { konferans: { date: '2026-12-10', dateEnd: '2026-12-01' } }, 'konferans'],
  ['huge qr', { kermes: { qrUrl: 'x'.repeat(250) } }, 'kermes']
];
for (const [name, ev, type] of cases) {
  const p = await b.newPage({ viewport: { width: 1300, height: 1800 } }); const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto('http://localhost:8765/index.html');
  await p.evaluate(([ev, type]) => { localStorage.clear(); localStorage.setItem('poster.events', JSON.stringify(ev)); localStorage.setItem('poster.type', JSON.stringify(type)); localStorage.setItem('poster.form', 'null'); localStorage.setItem('poster.ident', '"x"'); }, [ev, type]);
  await p.reload(); await p.evaluate(() => document.fonts.ready);
  check(name + ': renders without errors', errs.length === 0 && (await p.locator('#scaler .poster').count()) === 1, errs.join('|'));
  check(name + ': type bar still works', await p.locator('.type-btn').first().click().then(() => true));
  await p.close();
}
// geçerli olmayan formda kimlik değişince önizleme güncellenir
const p = await b.newPage({ viewport: { width: 1300, height: 1800 } }); const errs = [];
p.on('pageerror', (e) => errs.push(String(e)));
await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.evaluate(() => document.fonts.ready);
await p.click('.type-btn:has-text("Ekstra etkinlik")'); // başlık boş: geçersiz
await unfold(p, ['#identCard']);
await p.click('[data-tes="kadin"]');
check('identity applies while the form is invalid', (await p.locator('#scaler .lockup').count()) === 1 && errs.length === 0, errs.join('|'));
await p.fill('[data-key="dateEnd"]', '2020-01-01');
check('invalid end date does not crash', errs.length === 0 && (await p.locator('#scaler .poster').count()) === 1, errs.join('|'));
await b.close(); process.exit(bad ? 1 : 0);
