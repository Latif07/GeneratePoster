// Picked photos and logos survive a reload, stay on this device and can be removed. Server: python3 -m http.server 8765
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { unfold } from './helpers/unfold.mjs';
const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1300, height: 1800 } });
const outside = [];
await c.route((u) => u.protocol.startsWith('http') && u.hostname !== 'localhost', (r) => { outside.push(r.request().url()); r.abort(); });
const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('dialog', (d) => d.accept());
const sent = []; p.on('request', (r) => { if (r.method() !== 'GET') sent.push(r.url()); });
let bad = 0; const check = (n, ok, x) => { console.log((ok ? 'PASS ' : 'FAIL ') + n + (ok ? '' : ' ' + (x || ''))); if (!ok) bad++; };
const ready = () => p.evaluate(() => document.fonts.ready);
const reload = async () => { await p.reload(); await ready(); await unfold(p); };
const shown = (sel) => p.waitForSelector(sel, { state: 'attached', timeout: 5000 }).then(() => true, () => false);
const stored = () => p.evaluate(async () => Object.keys(await Poster.photoStore.createStore(indexedDB).all()).sort().join());
const settle = (keys) => p.waitForFunction(async (k) => Object.keys(await Poster.photoStore.createStore(indexedDB).all()).sort().join() === k, keys, { timeout: 5000 }).then(() => true, () => false);
await p.goto('http://localhost:8765/index.html'); await ready(); await unfold(p);
const png = await p.evaluate(() => { const x = document.createElement('canvas'); x.width = x.height = 80; x.getContext('2d').fillRect(10, 10, 60, 60); return x.toDataURL().split(',')[1]; });
const file = { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') };

// guest photo (morning prayer)
await p.click('.tpl-card[data-id="konuklu"]');
check('no remove button without a photo', await p.locator('#guestClear').isHidden());
await p.setInputFiles('#guestPhoto', file);
await settle('guest'); await reload();
check('guest photo survives reload', await shown('#scaler img.guest-photo'));
await p.click('#guestClear');
check('guest photo removed', (await p.locator('#scaler img.guest-photo').count()) === 0 && await settle(''), await stored());
await p.setInputFiles('#guestPhoto', file); await settle('guest');
await p.click('#resetPoster');
check('reset removes the guest photo', await settle('') && await p.locator('#guestClear').isHidden(), await stored());

// background photo and its darkening
await p.click('.tpl-card[data-id="sade"]');
await p.click('#editBox summary');
await p.setInputFiles('#bgPhoto', file); await settle('bg');
await p.fill('#bgDim', '70');
await reload();
await p.waitForFunction(() => document.querySelector('#bgDim').value === '70', null, { timeout: 5000 }).catch(() => {});
check('background photo and darkening survive reload', (await p.inputValue('#bgDim')) === '70' && (await stored()) === 'bg', await stored());
await p.click('#editBox summary'); await p.click('#bgClear');
check('background photo removed', await settle(''), await stored());

// speaker photo and extra logo (conference)
await p.click('.type-btn[data-type="konferans"]');
const keys = await p.$$eval('#eventForm input[type=file]', (l) => l.map((i) => i.dataset.asset));
for (const k of keys) await p.setInputFiles('#evf-' + k, file);
const slots = keys.map((k) => 'asset:konferans:' + k).sort().join();
check('both pictures saved', keys.length >= 2 && await settle(slots), await stored());
await reload();
const visible = await Promise.all(keys.map((k) => p.waitForSelector('[data-clear-asset="' + k + '"]:not([hidden])', { timeout: 5000 }).then(() => true, () => false)));
check('speaker photo and logo survive reload', visible.every(Boolean) && (await p.locator('#scaler .speaker-photo').count()) === 1);
await p.click('[data-clear-asset="' + keys[0] + '"]');
await settle(slots.split(',').filter((s) => !s.endsWith(':' + keys[0])).join()); await reload();
check('a removed picture stays removed', await p.locator('[data-clear-asset="' + keys[0] + '"]').isHidden() && !(await stored()).includes(':' + keys[0]));
await p.click('#resetPoster');
check('reset removes the pictures of this poster', await settle(''), await stored());

// limits and broken storage: never an error, and no stale picture comes back
const limits = await p.evaluate(async () => {
  const S = Poster.photoStore, s = S.createStore(indexedDB), ok = 'data:image/png;base64,AAAA';
  await s.put('guest', ok);
  const big = await s.put('guest', ok + 'A'.repeat(S.MAX_CHARS)), junk = await s.put('x', 'javascript:alert(1)');
  const left = Object.keys(await s.all()).length;
  const none = S.createStore(null), refused = S.createStore({ open() { const r = { error: new Error('no') }; setTimeout(() => r.onerror()); return r; } });
  return { big, junk, left, none: await none.put('guest', ok), refused: await refused.put('guest', ok), empty: Object.keys(await refused.all()).length };
});
check('too big, not a picture and unavailable storage are refused', JSON.stringify(limits) === JSON.stringify({ big: false, junk: false, left: 0, none: false, refused: false, empty: 0 }), JSON.stringify(limits));
await c.addInitScript(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
await reload();
await p.click('.type-btn[data-type="konferans"]');
await p.setInputFiles('#evf-' + keys[0], file);
check('the user is told when a picture cannot be saved', await shown('#evm-' + keys[0] + ':not([hidden])') && /saklanamadı/.test(await p.locator('#evm-' + keys[0]).innerText()));
check('nothing is uploaded', outside.length === 0 && sent.length === 0, outside.concat(sent).join());
check('no page errors', errs.length === 0, errs.join('|'));
await b.close(); process.exit(bad ? 1 : 0);
