// Poster türü seçici ve türe özel formlar (http ve file://). Sunucu: python3 -m http.server 8765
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
const b = await chromium.launch();

async function run(label, url) {
  const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 1000 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(url); await unfold(p);
  const dl = async (tag) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('#download')]); const f = path.join(root, '.superpowers', 'ty-' + label + '-' + tag + '.png'); await d.saveAs(f); return { name: d.suggestedFilename(), f }; };
  const row = (n) => '#evSlots .slot-row:nth-child(' + n + ')';
  const poster = () => p.locator('#scaler .poster');

  check(label + ': twenty-four type buttons (sabah + 4 event types + konferans + 14 programs + liste + haftalık + fotoğraflı davet)', (await p.locator('.type-btn').count()) === 24);
  check(label + ': sabah is the default type and keeps its cards', (await p.getAttribute('.type-btn[data-type="sabah"]', 'aria-pressed')) === 'true' && await p.isVisible('#dateTimeCard') && !(await p.isVisible('#eventCard')));

  await p.click('.type-btn[data-type="bayram"]');
  check(label + ': bayram shows the event form and hides sabah-only cards', await p.isVisible('#eventCard') && !(await p.isVisible('#dateTimeCard')) && !(await p.isVisible('#itemsCard')));
  check(label + ': design cards are the eleven bayram layouts', (await p.locator('.tpl-card').count()) === 11 && (await p.locator('.tpl-card[data-id^="ev-"]').count()) === 11 );
  await p.click('.type-btn[data-type="kermes"]');
  check(label + ': the kermes has its two food layouts and no tile panel', (await p.locator('.tpl-card').count()) === 12 && (await p.locator('.tpl-card[data-id="ev-sofra"], .tpl-card[data-id="ev-tezgah"]').count()) === 2 && (await p.locator('.tpl-card[data-id="ev-pano"]').count()) === 0);
  await p.click('.type-btn[data-type="bayram"]');
  await p.fill('#ev-date', '2027-03-09');
  check(label + ': with no time typed the preview shows a blank time, not an invented one', (await p.textContent('#errors')).includes('En az bir saat girin') && /--[:.]--/.test(await poster().textContent()) && !/06[:.]45/.test(await poster().textContent()));
  await p.fill(row(1) + ' [data-f="time"]', '6:50');
  check(label + ': poster shows the typed time', /06[:.]50/.test(await poster().textContent()));
  const a = await dl('bayram');
  check(label + ': bayram download name and size', a.name === 'bayram-namazi-2027-03-09.png' && pngSize(a.f) === '1500x2000', a.name + ' ' + pngSize(a.f));

  await p.click('#addSlot'); await p.click('#addSlot');
  check(label + ': up to three rows', (await p.locator('#evSlots .slot-row').count()) === 3 && !(await p.isVisible('#addSlot')));
  await p.fill(row(2) + ' [data-f="time"]', '8:00'); await p.fill(row(2) + ' [data-f="place"]', 'Üst kat');
  check(label + ': second row appears on the poster', /08[:.]00/.test(await poster().textContent()) && (await poster().textContent()).includes('Üst kat'));
  await p.click(row(3) + ' [data-del-slot]');
  check(label + ': a row can be removed', (await p.locator('#evSlots .slot-row').count()) === 2 && await p.isVisible('#addSlot'));

  await p.fill(row(1) + ' [data-f="time"]', '7:5');
  check(label + ': bad time shows a Turkish error and blocks download', (await p.textContent('#errors')).includes('Saat geçersiz (satır 1)') && await p.isDisabled('#download'));
  await p.fill(row(1) + ' [data-f="time"]', '6:50');
  check(label + ': fixing the time clears the error', !(await p.isVisible('#errors')) && !(await p.isDisabled('#download')));

  await p.click('.tpl-card[data-id="ev-kemer"]');
  const k = await dl('kemer');
  check(label + ': kemer layout exports 1500x2000', pngSize(k.f) === '1500x2000', pngSize(k.f));
  check(label + ': background photo control hidden for kemer, visible for cerceve', await (async () => { if (!(await p.locator('#editBox').evaluate((d) => d.open))) await p.click('#editBox summary'); const hidden = !(await p.isVisible('#bgPhoto')); await p.click('.tpl-card[data-id="ev-cerceve"]'); return hidden && await p.isVisible('#bgPhoto'); })());

  await p.click('.type-btn[data-type="kermes"]');
  check(label + ': kermes has range inputs, notes and the free-entry checkbox', (await p.locator(row(1) + ' [data-f="timeTo"]').count()) === 1 && await p.isVisible('#ev-notes') && await p.isVisible('#ev-badge'));
  await p.fill('#ev-date', '2026-12-12');
  await p.fill(row(1) + ' [data-f="label"]', 'Cumartesi'); await p.fill(row(1) + ' [data-f="time"]', '10:00'); await p.fill(row(1) + ' [data-f="timeTo"]', '18:00');
  await p.fill('#ev-notes', 'Ev yemekleri\nTatlılar'); await p.check('#ev-badge');
  const kt = await poster().textContent();
  check(label + ': kermes poster shows the range, notes and badge', /10[:.]00 – 18[:.]00/.test(kt) && kt.includes('Tatlılar') && kt.includes('GİRİŞ ÜCRETSİZ'), kt.slice(0, 120));
  await p.click('.theme-card[data-id="siyah"]');
  check(label + ': themes apply to event posters', (await p.getAttribute('#scaler .poster', 'style')).includes('--primary:#17181b'));
  const kd = await dl('kermes');
  check(label + ': kermes download name', kd.name === 'kermes-2026-12-12.png', kd.name);

  await p.click('.type-btn[data-type="etkinlik"]');
  await p.fill('#ev-date', '2026-12-19'); await p.fill(row(1) + ' [data-f="time"]', '19:30');
  check(label + ': empty title is an error', (await p.textContent('#errors')).includes('Başlık gerekli.') && await p.isDisabled('#download'));
  await p.fill('#ev-title', '<img src=x onerror="window.__xss=1"> Gece');
  const et = await poster().textContent();
  check(label + ': title markup stays text', et.includes('<img src=x') && !(await p.evaluate(() => window.__xss)));
  check(label + ': guest box is available for etkinlik', await p.isVisible('#guestBox'));
  // başlık boşken önizleme yazılanları (açıklama vb.) yok saymaz
  await p.fill('#ev-title', '');
  await p.fill('#ev-description', 'Önizlemede görünmeli');
  check(label + ': preview keeps showing typed text while the title is still empty', (await poster().textContent()).includes('Önizlemede görünmeli') && await p.isDisabled('#download'));
  await p.fill('#ev-title', 'Gece');

  await p.click('.type-btn[data-type="bayram"]');
  check(label + ': switching back keeps the earlier input', (await p.inputValue('#ev-date')) === '2027-03-09' && (await p.inputValue(row(1) + ' [data-f="time"]')) === '6:50');
  await p.click('.type-btn[data-type="sabah"]');
  check(label + ': sabah flow is back', await p.isVisible('#dateTimeCard') && (await p.locator('.tpl-card[data-id="sade"]').count()) === 1 && await p.isVisible('#itemsCard'));
  await p.click('.tpl-card[data-id="sade"]');
  check(label + ': sabah poster uses the sade layout', ((await p.getAttribute('#scaler .poster', 'class')) || '').includes('tpl-sade'));

  // CSS sayaç değerleri DOM'dan okunamaz: görünür her kartın numara kutusu sayaç artırmalı, gizli kartın kutusu görünmemeli
  const num = await p.evaluate(() => {
    const vis = [...document.querySelectorAll('.controls .card:not([hidden]) > h2 > .n')];
    return { n: vis.length, inc: vis.every((e) => getComputedStyle(e, '::before').counterIncrement.startsWith('step')), hiddenCards: document.querySelectorAll('.controls .card[hidden]').length };
  });
  check(label + ': visible cards use the step counter (4 in sabah, hidden ones are skipped)', num.n === 4 && num.inc && num.hiddenCards >= 1, JSON.stringify(num));

  await p.click('.type-btn[data-type="kermes"]');
  await p.reload(); await p.waitForSelector('.type-btn');
  check(label + ': last type and its input survive a reload', (await p.getAttribute('.type-btn[data-type="kermes"]', 'aria-pressed')) === 'true' && (await p.inputValue('#ev-date')) === '2026-12-12');
  check(label + ': no page errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
await run('http', 'http://localhost:8765/index.html');
await run('file', pathToFileURL(path.join(root, 'index.html')).href);
const m = await b.newContext({ viewport: { width: 390, height: 844 } }); const mp = await m.newPage();
await mp.goto('http://localhost:8765/index.html'); await mp.waitForSelector('.type-btn'); await mp.click('.type-btn[data-type="kermes"]');
await mp.click('.tabs [data-tab="bilgi"]');
check('mobile 390px: no horizontal overflow in the event form', !(await mp.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED'); process.exit(failures ? 1 : 0);
