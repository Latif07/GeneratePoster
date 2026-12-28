// The logo band can be switched off: every layout then drops the logos, keeps a typed address, keeps its
// content above that line, and the choice is remembered on the device. Server: port 8765.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { unfold } from './helpers/unfold.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = 'http://localhost:8765/';
let browser;
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());

test('every layout and size without the band: no logos, address kept, nothing under it or off the poster', async () => {
  const page = await browser.newPage({ viewport: { width: 2100, height: 2300 } });
  await page.goto(BASE + 'tests/preview.html');
  const result = await page.evaluate(async () => {
    const theme = Poster.theme.PRESETS[0], date = '2026-11-29', out = [];
    let checked = 0;
    for (const address of ['197–205 High Street, Ponders End, EN3 4DZ', '']) {
      const ev = (type, values) => Poster.types.buildEventState(type, { ...Poster.types.defaultValues(type), date, ...values }, { theme, assets: {}, address }).state;
      const stateFor = (id) => id.startsWith('ev-') ? ev('etkinlik', { title: 'Gençlik Gecesi', slots: [{ time: '19:00' }] })
        : id.startsWith('pg-') ? ev('hgece') : id === 'pl-liste' ? ev('plist') : id === 'hf-liste' ? ev('haftalik') : id === 'sf-foto' ? ev('sbfoto')
          : id.startsWith('kv-') ? ev('kvfoto') : id.startsWith('kf-') ? ev('konferans', { title: 'Konferans', slots: [{ time: '19:00' }] })
            : Poster.buildState({ date, time: '6:45', itemIds: ['hadis-himaye'], guestName: 'Ali Veli', address, theme }).state;
      for (const t of Poster.templates) for (const size of Object.values(t.formats || { a4: t.size })) {
        const state = { ...stateFor(t.id), ident: { band: false } };
        document.getElementById('stage').innerHTML = t.render(state, size);
        await document.fonts.ready;
        const root = document.querySelector('.poster'), pr = root.getBoundingClientRect();
        const bad = (m) => out.push(t.id + ' ' + size.h + (address ? '' : ' no-address') + ': ' + m);
        const off = root.querySelector('.band-off');
        checked++;
        if (!off) { bad('no marker'); continue; }
        if (root.querySelector('.footer-strip, .foot, .foot-logo, .lockup')) bad('band still drawn');
        const line = off.getBoundingClientRect();
        if (address) {
          // only layouts that show the address in the band get it passed to the strip
          if (off.textContent && !off.textContent.includes('High Street')) bad('address lost');
          if (off.textContent === '' && ['sade', 'ayetli', 'siluet-hap', 'ev-kemer', 'sf-foto', 'kv-klasik'].includes(t.id)) bad('address lost');
        } else if (off.textContent || line.height > 1) bad('empty strip drawn');
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          if (!n.textContent.trim() || off.contains(n)) continue;
          const range = document.createRange(); range.selectNodeContents(n);
          const r = range.getBoundingClientRect();
          if (r.height && r.bottom > line.top + 1) bad('"' + n.textContent.trim().slice(0, 30) + '" reaches into the bottom line');
        }
      }
    }
    return { out, checked };
  });
  assert.ok(result.checked >= 90, 'checked ' + result.checked);
  assert.deepEqual(result.out, []);
  await page.close();
});

test('the switch is on by default, reaches the poster and the download, is remembered and can be reset', async () => {
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE + 'index.html');
  await unfold(page);
  const band = () => page.locator('#scaler .poster .footer-strip').count();
  const open = async () => { await page.click('.tabs [data-tab="bilgi"]'); await page.$eval('#identCard', (d) => { d.open = true; }); };
  await open();
  assert.equal(await page.isChecked('#identBand'), true);
  assert.equal(await band(), 1);
  assert.ok((await page.locator('#identBand').locator('..').boundingBox()).height >= 44);
  await page.uncheck('#identBand');
  assert.equal(await band(), 0);
  assert.equal(await page.locator('#scaler .poster .band-off.has-addr').count(), 1);
  assert.match(await page.textContent('#identSum'), /şerit kapalı/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#mDl')]);
  assert.match(download.suggestedFilename(), /\.png$/);
  await page.reload();
  await page.waitForSelector('.type-btn', { state: 'attached' });
  await unfold(page);
  await open();
  assert.equal(await page.isChecked('#identBand'), false);
  assert.equal(await band(), 0);
  await page.click('#identReset');
  assert.equal(await page.isChecked('#identBand'), true);
  assert.equal(await band(), 1);
  assert.deepEqual(errors, []);
  await context.close();
});
