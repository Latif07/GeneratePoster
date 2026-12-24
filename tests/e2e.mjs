// Kullanım: python3 -m http.server 8765 (proje kökünde) ardından: node tests/e2e.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
import { unfold } from './helpers/unfold.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let failures = 0;
const check = (name, ok, extra) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  ' + (extra || ''))); if (!ok) failures++; };
const pngSize = (file) => { const b = fs.readFileSync(file); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };

const b = await chromium.launch();

async function run(label, url) {
  const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  // Onaylanmamış metinle indirmede uygulama onay ister: yalnız o soru kabul edilir, başkası reddedilip testi düşürür.
  const confirms = [], otherDialogs = [];
  p.on('dialog', (d) => {
    if (d.type() === 'confirm' && d.message().includes('kontrol edilmedi')) { confirms.push(d.message()); return d.accept(); }
    otherDialogs.push(d.message()); return d.dismiss();
  });
  await p.goto(url);
  await p.waitForSelector('#download');
  await p.fill('#date', '2026-11-29');
  await p.fill('#time', '06:45');
  await p.click('.tpl-card[data-id="sade"]');
  await p.check('.item input[data-id="hadis-himaye"]');

  const dl = async () => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('#download')]); const f = path.join(root, '.superpowers', 'dl-' + label + '-' + Date.now() + '.png'); await d.saveAs(f); return { name: d.suggestedFilename(), file: f }; };

  const a = await dl();
  check(label + ': file name', a.name === 'sabah-namazi-2026-11-29.png', a.name);
  check(label + ': size 1414x2000', pngSize(a.file) === '1414x2000', pngSize(a.file));
  check(label + ': unverified text asks for confirmation', confirms.length === 1, String(confirms.length));

  await unfold(p, ['#dlOptions']);
  await p.check('#hq');
  const h = await dl();
  check(label + ': 2x size 2828x4000', pngSize(h.file) === '2828x4000', pngSize(h.file));
  await p.uncheck('#hq');

  await p.fill('#time', '7:5');
  check(label + ': bad time disables download', await p.isDisabled('#download'));
  check(label + ': bad time shows error', await p.isVisible('#errors'));
  await p.fill('#time', '06:45');
  check(label + ': valid time re-enables', !(await p.isDisabled('#download')));
  await p.fill('#time', '0645');
  check(label + ': HHMM typed on a phone keypad is accepted', !(await p.isDisabled('#download')));
  await p.fill('#time', '06:45');

  check(label + ': one-text template blocks a second selection', await p.locator('.item input[data-id="isra-78"]').isDisabled());
  await p.click('.tpl-card[data-id="ayetli"]');
  await p.check('.item input[data-id="isra-78"]');
  const third = p.locator('.item input[data-id="kaf-39"]');
  check(label + ': third selection is blocked', await third.isDisabled());
  await p.click('.tpl-card[data-id="sade"]');
  check(label + ': switching to a one-text template trims the selection', (await p.textContent('#selCount')) === '1/1');
  await p.click('.tpl-card[data-id="ayetli"]');
  await p.click('#customBox summary');
  await p.fill('#cTr', 'Deneme hadisi'); await p.fill('#cSrc', 'Kaynak');
  await p.click('#cAdd');
  check(label + ': custom item appears', (await p.locator('.item input[data-id^="custom-"]').count()) === 1);
  await p.click('.item [data-del]');
  check(label + ': custom item can be deleted', (await p.locator('.item input[data-id^="custom-"]').count()) === 0);

  await p.click('.tpl-card[data-id="konuklu"]');
  check(label + ': guest box visible for guest template', await p.isVisible('#guestBox'));
  await p.fill('#guestName', '<img src=x onerror="window.__xss=1"> Ali');
  const txt = await p.textContent('#preview .poster');
  check(label + ': guest name is text, not markup', txt.includes('<img src=x') && !(await p.evaluate(() => window.__xss)));
  await p.click('.tpl-card[data-id="sade"]');
  check(label + ': guest box hidden for normal template', !(await p.isVisible('#guestBox')));

  check(label + ': no unexpected dialogs', otherDialogs.length === 0, otherDialogs.join(' | '));
  check(label + ': no page errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

await run('http', 'http://localhost:8765/index.html');
await run('file', pathToFileURL(path.join(root, 'index.html')).href);
await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
