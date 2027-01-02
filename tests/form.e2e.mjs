// The short form: rarely used settings start folded, and there is one download button with its options
// behind it. Server: port 8765.
import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const URL_APP = 'http://localhost:8765/index.html?programlar=1';
let browser;
const contexts = [];
before(async () => { browser = await chromium.launch(); });
after(() => browser.close());
afterEach(async () => { for (const c of contexts.splice(0)) await c.close(); });

async function open({ width = 1280, height = 900, saved } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 900 });
  contexts.push(context);
  await context.route((u) => u.protocol.startsWith('http') && u.hostname !== 'localhost', (r) => r.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  if (saved) await page.addInitScript((s) => { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, saved);
  await page.goto(URL_APP);
  await page.waitForSelector('.type-btn');
  return page;
}
const isOpen = (page, selector) => page.locator(selector).evaluate((d) => d.open);
const height = async (page, selector) => (await page.locator(selector).boundingBox()).height;
const downloadButtons = (page) => page.getByRole('button', { name: 'PNG olarak indir' }).filter({ visible: true }).count();

test('desktop: essentials are open, the rest is folded and says what it holds', async () => {
  const page = await open();
  for (const id of ['#themeCard', '#identCard', '#addressCard', '#typeBar .programs', '#dlOptions']) {
    assert.equal(await isOpen(page, id), false, id);
    assert.ok(await height(page, id + ' > summary') >= 44, id + ' target');
  }
  for (const id of ['#date', '#time', '#cards', '#items', '#resetPoster']) assert.ok(await page.isVisible(id), id);
  for (const id of ['#themeCards', '#identSube', '#address', '#hq', '#fmtBar']) assert.ok(!(await page.isVisible(id)), id);
  assert.equal(await page.textContent('#themeSum'), 'Zümrüt');
  assert.equal(await page.textContent('#identSum'), 'Enfield');
  assert.match(await page.textContent('#addressSum'), /High Street/);
  assert.equal(await downloadButtons(page), 1);
  await page.click('#addressCard > summary');
  await page.click('#subeList [data-sube="Edmonton"]');
  assert.equal(await page.textContent('#identSum'), 'Edmonton');
  assert.match(await page.textContent('#addressSum'), /Claremont/);
  assert.deepEqual(page.errors, []);
});

test('the look summary follows generated and saved looks', async () => {
  const page = await open();
  await page.click('#themeCard > summary');
  await page.click('#genRandom');
  assert.equal(await page.textContent('#themeSum'), 'Özel');
  await page.fill('#themeName', 'Cuma');
  await page.click('#themeSave');
  assert.equal(await page.textContent('#themeSum'), 'Cuma');
});

test('size and quality are behind the download button and shown on their summary', async () => {
  const page = await open();
  await page.click('.tpl-card[data-id="sade"]');
  await page.click('#dlOptions > summary');
  await page.check('#hq');
  assert.equal(await page.textContent('#dlSum'), 'A4 · 2×');
  await page.click('#typeBar .programs > summary');
  assert.ok(await page.locator('.type-btn[data-type="okamp"] ').isVisible());
  assert.ok(await page.locator('.type-art').last().evaluate((b) => b.firstElementChild.style.transform.startsWith('scale(0.')), 'pictures are fitted on opening');
  await page.click('.type-btn[data-type="okamp"]');
  await page.click('[data-fmt="ig"]');
  assert.equal(await page.textContent('#dlSum'), '4:5 · 2×');
  assert.ok(await page.isVisible('#download'));
});

test('a saved program type, or a hard to read look, opens its section', async () => {
  const bad = { id: 'ozel', name: 'x', colors: { bg: '#ffffff', primary: '#ffffff', accent: '#ffffff', bronze: '#ffffff', ink: '#ffffff', sand: '#ffffff' } };
  const page = await open({ saved: { 'poster.type': 'okamp', 'poster.theme': bad } });
  assert.equal(await isOpen(page, '#typeBar .programs'), true);
  assert.ok(await page.isVisible('#themeWarn'));
  const other = await open();
  await other.$eval('input[data-role="ink"]', (i) => { i.value = '#ffffff'; i.dispatchEvent(new Event('input')); });
  assert.ok(await other.isVisible('#themeWarn'));
});

test('phone: one download button, options beside it, look open in its own tab', async () => {
  const page = await open({ width: 390, height: 844 });
  assert.equal(await downloadButtons(page), 1);
  assert.ok(await height(page, '#dlOptions > summary') >= 44);
  assert.ok(await page.locator('#dlOptions').evaluate((e) => !!e.closest('#mbar')));
  const before = await height(page, '#preview');
  await page.click('#dlOptions > summary');
  for (const id of ['#hq', '#fmtBar', '#mDl']) assert.ok(await page.isVisible(id), id);
  await page.waitForFunction((h) => document.querySelector('#preview').offsetHeight < h, before);   // poster refitted
  await page.click('#dlOptions > summary');
  await page.click('.tabs [data-tab="renk"]');
  assert.ok(await page.isVisible('#themeCards'));
  await page.click('.tabs [data-tab="bilgi"]');
  for (const id of ['#identCard', '#addressCard']) assert.ok(await height(page, id + ' > summary') >= 44, id);
  assert.ok(await page.isVisible('#resetPoster'));
  assert.ok(!(await page.isVisible('#address')));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForFunction(() => !document.querySelector('#themeCard').open && document.querySelector('#dlOptions').closest('.dock'));
  assert.deepEqual(page.errors, []);
});
