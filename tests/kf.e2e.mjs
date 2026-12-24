// Konferans türü arayüzü (http ve file://). Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
import { unfold } from './helpers/unfold.mjs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let failures = 0;
const check = (name, ok, extra) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  ' + (extra || ''))); if (!ok) failures++; };
const pngSize = (f) => { const b = fs.readFileSync(f); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
const PNG1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const b = await chromium.launch();

async function run(label, url) {
  const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 1000 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(url); await unfold(p);
  const poster = () => p.locator('#scaler .poster');
  const dl = async (tag) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('#download')]); const f = path.join(root, '.superpowers', 'kf-' + label + '-' + tag + '.png'); await d.saveAs(f); return { name: d.suggestedFilename(), f }; };

  await p.click('.type-btn[data-type="konferans"]');
  check(label + ': konferans button, form and five layouts', (await p.locator('.type-btn').count()) >= 6 && await p.isVisible('#eventCard') && (await p.locator('.tpl-card[data-id^="kf-"]').evaluateAll((l) => l.map((e) => e.dataset.id).sort().join())) === 'kf-buyuk,kf-edit,kf-kart,kf-sade,kf-sahne' && !(await p.isVisible('#dateTimeCard')));
  check(label + ': fields incl. photo and logo inputs, no place input', await p.isVisible('#ev-title') && await p.isVisible('#ev-speakerName') && (await p.locator('#evf-speakerPhoto').count()) === 1 && (await p.locator('#evf-partnerLogo').count()) === 1 && (await p.locator('#evSlots [data-f="place"]').count()) === 0 && await p.isVisible('#ev-qrUrl') && await p.isVisible('#ev-badge'));
  check(label + ': time row label hints at the day', ((await p.getAttribute('#evSlots [data-f="label"]', 'placeholder')) || '').includes('Gün'));

  await p.fill('#ev-speakerName', 'Halis Aydemir'); await p.fill('#ev-speakerTitle', 'Prof. Dr.');
  check(label + ': empty title is an error but the preview keeps the typed speaker', (await p.textContent('#errors')).includes('Başlık gerekli.') && await p.isDisabled('#download') && (await poster().textContent()).includes('Halis Aydemir'));
  await p.fill('#ev-title', '<img src=x onerror="window.__xss=1"> Köklerinden Kopmadan');
  check(label + ': title markup stays text', (await poster().textContent()).includes('<img src=x') && !(await p.evaluate(() => window.__xss)));
  await p.fill('#ev-title', 'Köklerinden Kopmadan');
  await p.fill('#ev-date', '2026-10-17'); await p.fill('#evSlots .slot-row:nth-child(1) [data-f="time"]', '19:00');
  await p.fill('#ev-venue', 'Konferans Salonu'); await p.fill('#ev-venueAddress', '399-401 High Road, London, N17 6QN'); await p.fill('#ev-badge', 'ÜCRETSİZ');
  check(label + ': no QR without a link', (await p.locator('#scaler svg.qr').count()) === 0);
  await p.fill('#ev-qrUrl', 'https://education.icmg.org.uk/kayit');
  check(label + ': QR appears with a link', (await p.locator('#scaler svg.qr').count()) === 1);

  for (const id of ['kf-buyuk', 'kf-kart', 'kf-sade']) {
    await p.click('.tpl-card[data-id="' + id + '"]');
    const d = await dl(id);
    check(label + ': ' + id + ' downloads konferans-2026-10-17.png at 1414x2000', d.name === 'konferans-2026-10-17.png' && pngSize(d.f) === '1414x2000', d.name + ' ' + pngSize(d.f));
  }

  await p.setInputFiles('#evf-speakerPhoto', { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') });
  check(label + ': a non-image photo is rejected in Turkish', (await p.textContent('#evm-speakerPhoto')).includes('resim'));
  await p.setInputFiles('#evf-speakerPhoto', { name: 'p.png', mimeType: 'image/png', buffer: PNG1 });
  await p.waitForSelector('#scaler .speaker-photo', { state: 'attached' });
  check(label + ': speaker photo appears on the poster', true);
  await p.setInputFiles('#evf-partnerLogo', { name: 'l.png', mimeType: 'image/png', buffer: PNG1 });
  await p.waitForSelector('#scaler .partner-logo', { state: 'attached' });
  check(label + ': partner logo appears in the footer', true);
  await p.click('[data-clear-asset="partnerLogo"]');
  check(label + ': the logo can be removed', (await p.locator('#scaler .partner-logo').count()) === 0);
  const withPhoto = await dl('photo');
  check(label + ': export with a photo works', pngSize(withPhoto.f) === '1414x2000');

  await p.click('.theme-card[data-id="siyah"]');
  check(label + ': themes apply', (await p.getAttribute('#scaler .poster', 'style')).includes('--primary:#17181b'));
  if (!(await p.locator('#editBox').evaluate((d) => d.open))) await p.click('#editBox summary');
  await p.click('.tpl-card[data-id="kf-sade"]');
  const sadeBg = await p.isVisible('#bgPhoto');
  await p.click('.tpl-card[data-id="kf-buyuk"]');
  check(label + ': background photo control only for the framed layout', sadeBg && !(await p.isVisible('#bgPhoto')));

  await p.click('.type-btn[data-type="bayram"]'); await p.click('.type-btn[data-type="konferans"]');
  check(label + ': switching away and back keeps text and the session photo', (await p.inputValue('#ev-title')) === 'Köklerinden Kopmadan' && (await p.locator('#scaler .speaker-photo').count()) === 1);
  await p.reload(); await p.waitForSelector('.type-btn');
  const photoBack = await p.waitForSelector('#scaler .speaker-photo', { state: 'attached', timeout: 5000 }).then(() => true, () => false);
  check(label + ': after a reload the text and the photo are back', (await p.inputValue('#ev-title')) === 'Köklerinden Kopmadan' && photoBack && (await p.locator('#scaler .speaker-photo').count()) === 1);

  await p.evaluate(() => localStorage.setItem('poster.events', JSON.stringify({ konferans: { slots: 'x', title: 5, qrUrl: { a: 1 }, speakerName: [1, 2] } })));
  await p.reload(); await p.waitForSelector('.type-btn');
  check(label + ': corrupt saved conference data does not stop the app', await p.isVisible('#ev-title') && (await p.locator('#evSlots .slot-row').count()) >= 1);
  check(label + ': no page errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
await run('http', 'http://localhost:8765/index.html');
await run('file', pathToFileURL(path.join(root, 'index.html')).href);
const m = await b.newContext({ viewport: { width: 390, height: 844 } }); const mp = await m.newPage();
await mp.goto('http://localhost:8765/index.html'); await mp.waitForSelector('.type-btn'); await mp.click('.type-btn[data-type="konferans"]');
await mp.click('.tabs [data-tab="bilgi"]');
check('mobile 390px: no horizontal overflow in the conference form', !(await mp.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED'); process.exit(failures ? 1 : 0);
