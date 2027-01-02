// Controls of the panel that the other scripts do not touch: theme editing and files, photos,
// identity card, custom texts, phone layout and error messages. Server: port 8765.
import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';

const { chromium } = createRequire(import.meta.url)('playwright');
import { unfold } from './helpers/unfold.mjs';
const URL_APP = 'http://localhost:8765/index.html?programlar=1';
let browser;
const contexts = [];
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());
afterEach(async () => { for (const c of contexts.splice(0)) await c.close(); });

async function open({ setup, ...options } = {}) {
  const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 1000 }, ...options });
  contexts.push(context);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  await setup?.(page);
  await page.goto(URL_APP);
  await unfold(page);
  return page;
}

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const image = { name: 'f.png', mimeType: 'image/png', buffer: png };
const broken = { name: 'f.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not a picture') };
const notImage = { name: 'f.txt', mimeType: 'text/plain', buffer: Buffer.from('x') };
const poster = (page) => page.locator('#scaler .poster');
const style = (page) => poster(page).getAttribute('style');
const stored = (page, key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const open_ = (page, selector) => page.$eval(selector, (el) => { for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; });

test('editing colours, fonts, pattern and text size changes the poster and is remembered', async () => {
  const page = await open();
  await open_(page, '#pattern');
  const before = await style(page);
  await page.fill('input[data-role] >> nth=0', '#102030');
  assert.notEqual(await style(page), before);
  const font = page.locator('select[data-font]').first();
  const values = await font.locator('option').evaluateAll((l) => l.map((o) => o.value));
  await font.selectOption(values.at(-1));
  await page.locator('#pattern').selectOption({ index: 1 });
  await page.fill('#textScale', '90');
  assert.equal((await stored(page, 'poster.theme')).id, 'ozel');
  await page.reload();
  await page.waitForSelector('.type-btn');
  assert.equal(await page.inputValue('#textScale'), '90');
  assert.equal(await page.locator('input[data-role]').first().inputValue(), '#102030');
  assert.equal(await page.locator('select[data-font]').first().inputValue(), values.at(-1));
});

test('unreadable colour choices show a warning', async () => {
  const page = await open();
  await open_(page, '#pattern');
  for (const input of await page.locator('input[data-role]').all()) await input.fill('#ffffff');
  assert.match(await page.textContent('#themeWarn'), /zor okunabilir/);
});

test('generated and reset looks', async () => {
  const page = await open();
  await open_(page, '#genRandom');
  const first = await style(page);
  await page.click('#genRandom');
  const random = await style(page);
  assert.notEqual(random, first);
  await page.click('#genSimilar');
  assert.notEqual(await style(page), random);
  await page.click('#themeReset');
  assert.equal(await style(page), first);
});

test('a look can be saved, picked, exported, imported and deleted', async () => {
  const page = await open();
  await open_(page, '#themeSave');
  await page.click('#themeSave');
  assert.equal(await page.locator('#savedThemes li').count(), 0);
  assert.notEqual(await page.textContent('#themeMsg'), '');
  await page.click('#genRandom');
  await page.fill('#themeName', 'Cuma');
  await page.click('#themeSave');
  assert.equal(await page.textContent('#themeMsg'), 'Kaydedildi: Cuma');
  await page.click('#themeSave');
  assert.equal(await page.locator('#savedThemes li').count(), 1);
  const saved = await style(page);
  await page.click('#themeReset');
  await page.click('#savedThemes .pick');
  assert.equal(await style(page), saved);
  assert.equal(await page.inputValue('#themeName'), 'Cuma');

  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#themeExport')]);
  assert.equal(download.suggestedFilename(), 'sabah-poster-temalari.json');
  const file = await readFile(await download.path());
  assert.match(file.toString(), /Cuma/);

  await page.click('#savedThemes [data-del-theme]');
  assert.equal(await page.locator('#savedThemes li').count(), 0);
  await page.setInputFiles('#themeImport', { name: 't.json', mimeType: 'application/json', buffer: file });
  await page.waitForFunction(() => document.querySelectorAll('#savedThemes li').length === 1);
  assert.equal(await page.textContent('#themeMsg'), '1 görünüm içe aktarıldı.');
  await page.setInputFiles('#themeImport', { name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('nonsense') });
  await page.waitForFunction(() => !document.querySelector('#themeMsg').textContent.includes('içe aktarıldı'));
  assert.equal(await page.locator('#savedThemes li').count(), 1);
});

test('exporting with nothing saved exports the current look', async () => {
  const page = await open();
  await open_(page, '#themeExport');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#themeExport')]);
  assert.ok(JSON.parse(await readFile(await download.path(), 'utf8')));
});

test('background photo: applied, dimmed, cleared; wrong files explained', async () => {
  const page = await open();
  await page.click('.tpl-card[data-id="sade"]');
  await open_(page, '#bgPhoto');
  await page.setInputFiles('#bgPhoto', image);
  await page.waitForFunction(() => document.querySelector('#scaler .poster').innerHTML.includes('data:image/jpeg'));
  await page.fill('#bgDim', '40');
  await page.click('#bgClear');
  assert.ok(!(await poster(page).innerHTML()).includes('data:image/jpeg'));
  await page.setInputFiles('#bgPhoto', notImage);
  await page.waitForSelector('#bgMsg:not([hidden])');
  assert.equal(await page.textContent('#bgMsg'), 'Lütfen bir resim dosyası seçin');
  await page.click('#bgClear');
  await page.setInputFiles('#bgPhoto', broken);
  await page.waitForSelector('#bgMsg:not([hidden])');
  assert.equal(await page.textContent('#bgMsg'), 'Bu dosya resim olarak açılamadı. JPG veya PNG deneyin.');
});

test('guest photo is shown, and a wrong file is explained', async () => {
  const page = await open();
  await page.click('.tpl-card[data-id="konuklu"]');
  await page.setInputFiles('#guestPhoto', image);
  await page.waitForFunction(() => document.querySelector('#scaler .poster').innerHTML.includes('data:image/jpeg'));
  await page.setInputFiles('#guestPhoto', notImage);
  await page.waitForSelector('#photoMsg:not([hidden])');
  assert.equal(await page.textContent('#photoMsg'), 'Lütfen bir resim dosyası seçin');
  assert.ok(!(await poster(page).innerHTML()).includes('data:image/jpeg'));
});

test('speaker photo and partner logo of a conference can be set and removed', async () => {
  const page = await open();
  await page.click('.type-btn[data-type="konferans"]');
  for (const [key, mime] of [['speakerPhoto', 'image/jpeg'], ['partnerLogo', 'image/png']]) {
    await page.setInputFiles('#evf-' + key, image);
    await page.waitForSelector('[data-clear-asset="' + key + '"]:not([hidden])');
    assert.ok((await poster(page).innerHTML()).includes('data:' + mime));
    await page.click('[data-clear-asset="' + key + '"]');
    assert.ok(!(await poster(page).innerHTML()).includes('data:' + mime));
    await page.setInputFiles('#evf-' + key, broken);
    await page.waitForSelector('#evm-' + key + ':not([hidden])');
    assert.equal(await page.textContent('#evm-' + key), 'Bu dosya resim olarak açılamadı. JPG veya PNG deneyin.');
  }
});

test('identity card: branch, organisation, unit and contacts reach the poster; reset restores', async () => {
  const page = await open();
  await open_(page, '#identSube');
  await page.click('#subeList [data-sube="Edmonton"]');
  assert.equal(await page.inputValue('#address'), '32-36 Claremont Street, N18 2RR');
  assert.equal(await page.inputValue('#identSube'), 'Edmonton');
  await page.click('#tesList [data-tes] >> nth=1');
  assert.equal(await page.getAttribute('#tesList [data-tes] >> nth=1', 'class'), 'chip on');
  await page.click('#birimList [data-birim] >> nth=1');
  assert.equal(await page.inputValue('#birimOzel'), '');
  await page.fill('#birimOzel', 'Deneme Birimi');
  await page.fill('#identWeb', 'ornek.test');
  await page.fill('#identSocial', '@ornek');
  await page.fill('#identEmail', 'bilgi@ornek.test');
  await page.fill('#identSube', 'Sınama');
  const ident = await stored(page, 'poster.ident');
  assert.deepEqual([ident.birim, ident.web, ident.social, ident.email, ident.sube], ['Deneme Birimi', 'ornek.test', '@ornek', 'bilgi@ornek.test', 'Sınama']);
  await page.click('#identReset');
  assert.notEqual(await page.inputValue('#identSube'), 'Sınama');
});

test('custom verse needs source and Arabic text; added texts survive a reload', async () => {
  const page = await open();
  await page.click('#customBox summary');
  await page.click('#cAdd');
  assert.equal(await page.textContent('#cMsg'), 'Türkçe metin ve kaynak gerekli.');
  await page.selectOption('#cType', 'ayet');
  assert.ok(await page.isVisible('#cArWrap'));
  await page.fill('#cTr', 'Deneme meali');
  await page.fill('#cSrc', 'Deneme kaynağı');
  await page.click('#cAdd');
  assert.equal(await page.textContent('#cMsg'), 'Ayet için Arapça metin de gerekli.');
  await page.fill('#cAr', 'نص');
  await page.click('#cAdd');
  assert.equal(await page.textContent('#cMsg'), 'Eklendi.');
  await page.reload();
  await page.waitForSelector('.type-btn');
  await page.fill('#search', 'Deneme meali');
  assert.equal(await page.locator('#items .item').count(), 1);
  await page.selectOption('#typeFilter', 'hadis');
  assert.equal(await page.textContent('#items'), 'Eşleşen metin yok.');
});

test('resetting a poster asks first and clears only what was typed', async () => {
  const page = await open();
  await page.fill('#time', '07:10');
  await page.click('.tpl-card[data-id="konuklu"]');
  await page.fill('#guestName', 'Deneme Konuk');
  page.once('dialog', (d) => d.dismiss());
  await page.click('#resetPoster');
  assert.equal(await page.inputValue('#time'), '07:10');
  page.once('dialog', (d) => d.accept());
  await page.click('#resetPoster');
  assert.equal(await page.inputValue('#time'), '06:45');
  assert.equal(await page.inputValue('#guestName'), '');

  await page.click('.type-btn[data-type="kermes"]');
  await page.fill('#evSlots [data-f="time"]', '11:00');
  page.once('dialog', (d) => d.accept());
  await page.click('#resetPoster');
  assert.equal(await page.inputValue('#evSlots [data-f="time"]'), '');
});

test('a failed export is reported and the button comes back', async () => {
  const page = await open();
  await page.evaluate(() => { window.htmlToImage.toBlob = async () => { throw new Error('deneme hatası'); }; });
  await page.fill('#time', '06:45');
  await page.click('#download');
  await page.waitForSelector('#errors:not([hidden])');
  assert.match(await page.textContent('#errors'), /PNG oluşturulamadı: deneme hatası/);
  assert.equal(await page.isDisabled('#download'), false);
});

test('hijri date can be switched on and is remembered', async () => {
  const page = await open();
  await open_(page, '#hijri');
  const before = await poster(page).textContent();
  await page.check('#hijri');
  assert.notEqual(await poster(page).textContent(), before);
  await page.reload();
  await page.waitForSelector('.type-btn');
  assert.ok(await page.isChecked('#hijri'));
});

test('phone: tabs, full-screen preview, bottom download button and rotation', async () => {
  const page = await open({ viewport: { width: 390, height: 844 } });
  for (const tab of await page.locator('.tabs [data-tab]').all()) {
    await tab.click();
    assert.equal(await tab.getAttribute('aria-selected'), 'true');
  }
  await page.click('#mPrev');
  assert.ok(await page.evaluate(() => document.body.classList.contains('prev-open')));
  await page.click('#closePrev');
  assert.ok(!(await page.evaluate(() => document.body.classList.contains('prev-open'))));
  page.on('dialog', (d) => d.accept());
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.click('#mDl')]);
  assert.match(download.suggestedFilename(), /^sabah-namazi-\d{4}-\d\d-\d\d\.png$/);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForFunction(() => document.querySelector('#hq').closest('.dock'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForFunction(() => document.querySelector('#hq').closest('#mbar'));
  assert.deepEqual(page.errors, []);
});

test('damaged saved data falls back to defaults', async () => {
  const page = await open({ setup: (p) => p.addInitScript(() => {
    localStorage.setItem('poster.type', '"yok"');
    localStorage.setItem('poster.format', '"dev"');
    localStorage.setItem('poster.events', JSON.stringify({ bayram: { slots: 'x', date: '' }, kermes: { slots: [null, 5] } }));
    localStorage.setItem('poster.form', '{bozuk');
  }) });
  assert.equal(await page.getAttribute('.type-btn[data-type="sabah"]', 'aria-pressed'), 'true');
  for (const type of ['bayram', 'kermes']) {
    await page.click('.type-btn[data-type="' + type + '"]');
    assert.ok(await poster(page).count());
  }
  assert.deepEqual(page.errors, []);
});

test('an invalid form keeps a preview with what was typed', async () => {
  const page = await open();
  await page.click('.type-btn[data-type="okamp"]');
  await page.fill('#ev-date', '2027-05-10');
  await page.fill('#ev-dateEnd', '2027-05-01');
  assert.ok(await page.isVisible('#errors'));
  assert.ok(await page.isDisabled('#download'));
  assert.ok(await poster(page).count());
  await page.click('.type-btn[data-type="sabah"]');
  await page.fill('#time', 'abc');
  assert.ok(await poster(page).count());
  assert.deepEqual(page.errors, []);
});
