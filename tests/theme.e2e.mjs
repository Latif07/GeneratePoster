// Tema stüdyosu arayüz testi (http ve file://). Sunucu: python3 -m http.server 8765
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
import { unfold } from './helpers/unfold.mjs';
const T = require('../js/theme.js');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let failures = 0;
const check = (name, ok, extra) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  ' + (extra || ''))); if (!ok) failures++; };
const pngSize = (f) => { const b = fs.readFileSync(f); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); };
const PNG1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const b = await chromium.launch();

async function run(label, url) {
  const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  // Onaylanmamış metinle indirmede uygulama onay ister: yalnız o soru kabul edilir, başkası reddedilip testi düşürür.
  const confirms = [], otherDialogs = [];
  p.on('dialog', (d) => {
    if (d.type() === 'confirm' && d.message().includes('kontrol edilmedi')) { confirms.push(d.message()); return d.accept(); }
    otherDialogs.push(d.message()); return d.dismiss();
  });
  await p.goto(url);
  await unfold(p);
  await p.waitForSelector('#themeCards .theme-card');
  const style = () => p.getAttribute('#scaler .poster', 'style');
  check(label + ': ≥8 preset cards', (await p.locator('#themeCards .theme-card').count()) >= 8);
  check(label + ': editor is collapsed by default', !(await p.locator('#editBox').evaluate((d) => d.open)));

  await p.click('.theme-card[data-id="siyah"]');
  check(label + ': preset changes the poster theme', (await style()).includes('--primary:' + T.PRESETS.find((x) => x.id === 'siyah').colors.primary));
  check(label + ': selected card is pressed', (await p.getAttribute('.theme-card[data-id="siyah"]', 'aria-pressed')) === 'true');

  await p.click('#editBox summary');
  await p.fill('input[data-role="primary"]', '#1a237e');
  check(label + ': editing a colour updates the poster', (await style()).includes('--primary:#1a237e;'));
  await p.selectOption('select[data-font="display"]', 'lora');
  check(label + ': font choice updates the poster', (await style()).includes("--f-display:'Lora'"));
  await p.fill('#textScale', '95');
  check(label + ': text scale updates', (await style()).includes('--ts:0.95;'));
  await p.selectOption('#pattern', 'none');
  check(label + ': pattern none', (await style()).includes('--pattern:none;'));

  await p.click('#themeReset');
  check(label + ': reset returns to the default theme', (await style()).includes('--primary:#0d5c46;'));
  const before = (await style()).match(/--primary:(#[0-9a-f]{6})/)[1];
  await p.click('#genSimilar'); const g1 = (await style()).match(/--primary:(#[0-9a-f]{6})/)[1];
  await p.click('#genSimilar'); const g2 = (await style()).match(/--primary:(#[0-9a-f]{6})/)[1];
  check(label + ': "Benzerini üret" changes the colours', g1 !== before && g2 !== g1);
  check(label + ': generated themes are readable (no warning)', !(await p.isVisible('#themeWarn')));
  await p.click('#genRandom');
  check(label + ': "Şaşırt beni" gives a readable theme', !(await p.isVisible('#themeWarn')));

  await p.click('#themeReset');
  await p.fill('input[data-role="ink"]', '#e8e0cf');
  check(label + ': low contrast shows a warning', await p.isVisible('#themeWarn') && (await p.textContent('#themeWarn')).length > 5);
  check(label + ': warning does not block the download', !(await p.isDisabled('#download')));
  await p.click('#themeReset');

  await p.fill('#themeName', 'Cuma <b>x</b>');
  await p.click('#themeSave');
  const saved = await p.textContent('#savedThemes');
  check(label + ': saved theme listed with markup shown as text', saved.includes('<b>x</b>') && (await p.locator('#savedThemes b').count()) === 0);
  // kayıtlı temayı seçip adını değiştirerek kaydetmek yeni bir kayıt açar, eskisini ezmez; aynı adla kaydetmek günceller
  await p.click('#savedThemes [data-theme-id]');
  check(label + ': picking a saved theme fills its name', (await p.inputValue('#themeName')) === 'Cuma <b>x</b>');
  await p.fill('input[data-role="primary"]', '#1a237e').catch(async () => { await p.click('#editBox summary'); await p.fill('input[data-role="primary"]', '#1a237e'); });
  await p.fill('#themeName', 'Cuma bordo'); await p.click('#themeSave');
  check(label + ': a new name creates a second saved theme (the old one stays)', (await p.locator('#savedThemes li').count()) === 2);
  await p.fill('input[data-role="primary"]', '#2a3a8e');
  await p.click('#themeSave');
  check(label + ': the same name updates in place (still 2)', (await p.locator('#savedThemes li').count()) === 2);
  await p.click('#savedThemes li:nth-child(2) [data-del-theme]');
  check(label + ': extra theme removed again', (await p.locator('#savedThemes li').count()) === 1);
  await p.reload(); await unfold(p); await p.waitForSelector('#themeCards .theme-card');
  check(label + ': saved theme survives a reload', (await p.textContent('#savedThemes')).includes('Cuma'));

  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#themeExport')]);
  const ef = path.join(root, '.superpowers', 'themes-' + label + '.json'); await dl.saveAs(ef);
  const exported = JSON.parse(fs.readFileSync(ef, 'utf8'));
  check(label + ': export is a valid themes file', dl.suggestedFilename() === 'sabah-poster-temalari.json' && exported.format === 'sabah-poster-temalari' && exported.themes.length >= 1);
  await p.setInputFiles('#themeImport', { name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('nope') });
  await p.waitForFunction(() => document.querySelector('#themeMsg').textContent.includes('geçerli'));
  check(label + ': bad import shows an error and the app keeps working', (await p.textContent('#themeMsg')).includes('geçerli') && !(await p.isDisabled('#download')));
  const n0 = await p.locator('#savedThemes li').count();
  await p.setInputFiles('#themeImport', ef);
  await p.waitForFunction(() => document.querySelector('#themeMsg').textContent.includes('içe aktarıldı'));
  check(label + ': good import adds themes', (await p.locator('#savedThemes li').count()) > n0);
  await p.click('#savedThemes li [data-del-theme]');
  check(label + ': a saved theme can be deleted', (await p.locator('#savedThemes li').count()) === n0);

  await p.click('.tpl-card[data-id="sade"]');
  if (!(await p.locator('#editBox').evaluate((d) => d.open))) await p.click('#editBox summary');
  check(label + ': background photo control visible for sade', await p.isVisible('#bgPhoto'));
  await p.setInputFiles('#bgPhoto', { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  check(label + ': non-image background is rejected in Turkish', (await p.textContent('#bgMsg')).includes('resim'));
  await p.setInputFiles('#bgPhoto', { name: 'a.png', mimeType: 'image/png', buffer: PNG1 });
  await p.waitForSelector('#scaler .bg-photo', { state: 'attached' });
  check(label + ': background photo appears under the poster', true);
  await p.click('.tpl-card[data-id="siluet-serit"]');
  check(label + ': background photo control hidden for arch layouts', !(await p.isVisible('#bgPhoto')));
  await p.click('.tpl-card[data-id="sade"]');
  await p.click('.theme-card[data-id="siyah"]');
  await p.click('.item input[data-id="hadis-himaye"]').catch(() => {});
  const [pd] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('#download')]);
  const pf = path.join(root, '.superpowers', 'theme-export-' + label + '.png'); await pd.saveAs(pf);
  check(label + ': PNG export works with a theme and a photo (1414x2000)', pngSize(pf) === '1414x2000', pngSize(pf));
  check(label + ': unverified text asked for confirmation before the download', confirms.length >= 1);
  check(label + ': no unexpected dialogs', otherDialogs.length === 0, otherDialogs.join(' | '));
  check(label + ': no page errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
await run('http', 'http://localhost:8765/index.html');
await run('file', pathToFileURL(path.join(root, 'index.html')).href);

const mctx = await b.newContext({ viewport: { width: 390, height: 844 } });
const mp = await mctx.newPage();
await mp.goto('http://localhost:8765/index.html'); await mp.click('.tabs [data-tab="renk"]'); await mp.waitForSelector('#themeCards .theme-card');
check('mobile 390px: no horizontal overflow', !(await mp.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
await b.close();
console.log(failures ? failures + ' FAILED' : 'ALL PASSED');
process.exit(failures ? 1 : 0);
