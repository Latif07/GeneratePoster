const test = require('node:test');
const assert = require('node:assert/strict');
const { buildState } = require('../js/state.js');
const { CONTENT } = require('../js/content.js');
const sade = require('../js/templates/sade.js');
const ayetli = require('../js/templates/ayetli.js');

const base = { date: '2026-10-25', time: '6.10', itemIds: [] };
const stateOf = (over) => buildState({ ...base, ...over }).state;
const ayet = CONTENT.find((x) => x.id === 'isra-78');
const hadis = CONTENT.find((x) => x.id === 'hadis-himaye');

test('buildState returns both time formats and date parts', () => {
  const r = buildState(base);
  assert.equal(r.ok, true);
  assert.equal(r.state.timeColon, '06:10');
  assert.equal(r.state.timeDot, '06.10');
  assert.equal(r.state.dayName, 'Pazar');
  assert.equal(r.state.dateUpper, '25 EKİM 2026');
});
test('buildState reports empty date and bad time', () => {
  const r = buildState({ date: '', time: '7:5', itemIds: [] });
  assert.equal(r.ok, false);
  assert.equal(r.errors.length, 2);
});
test('buildState keeps id order, drops unknown ids, caps at two', () => {
  const s = stateOf({ itemIds: ['hadis-himaye', 'nope', 'isra-78', 'kaf-39'] });
  assert.deepEqual(s.items.map((x) => x.id), ['hadis-himaye', 'isra-78']);
});
test('buildState resolves ids against a custom content list', () => {
  const custom = [{ id: 'c1', type: 'hadis', tr: 'Özel', source: 'Ben' }];
  const s = stateOf({ itemIds: ['c1'], content: custom });
  assert.equal(s.items[0].tr, 'Özel');
});

test('sade shows day title and colon time', () => {
  const h = sade.render(stateOf({ itemIds: ['hadis-himaye'] }));
  assert.ok(h.includes('Pazar Sabah Namazı'));
  assert.ok(h.includes('06:10'));
  assert.ok(h.includes('Allah’ın himayesindedir'));
  assert.ok(h.includes('(Müslim)'));
});
test('sade renders without items and has no quote box', () => {
  const h = sade.render(stateOf({}));
  assert.ok(!/class="quote[ "]/.test(h));
});
test('sade escapes item text', () => {
  const s = stateOf({ itemIds: ['x'], content: [{ id: 'x', type: 'hadis', tr: '<script>a</script>', source: 'A&B' }] });
  const h = sade.render(s);
  assert.ok(h.includes('&lt;script&gt;a&lt;/script&gt;'));
  assert.ok(!h.includes('<script>'));
  assert.ok(h.includes('A&amp;B'));
});
test('sade marks very long text with len-s', () => {
  const s = stateOf({ itemIds: ['x'], content: [{ id: 'x', type: 'hadis', tr: 'a'.repeat(300), source: 's' }] });
  assert.ok(sade.render(s).includes('len-s'));
});
test('sade shrinks title for long day names', () => {
  const s = buildState({ date: '2026-10-24', time: '6:10', itemIds: [] }).state; // Cumartesi
  assert.ok(sade.render(s).includes('title-long'));
  assert.ok(!sade.render(stateOf({})).includes('title-long'));
});

test('ayetli shows Arabic block when an ayet is selected', () => {
  const h = ayetli.render(stateOf({ itemIds: ['isra-78'] }));
  assert.ok(h.includes(ayet.ar));
  assert.ok(/class="ar[ "]/.test(h));
  assert.ok(h.includes('06:10'));
  assert.ok(!h.includes('Pazar Sabah')); // başlıkta gün yok
});
test('ayetli puts the hadis under the ayet box', () => {
  const h = ayetli.render(stateOf({ itemIds: ['isra-78', 'hadis-himaye'] }));
  assert.ok(h.includes(hadis.tr) && h.includes('class="extra'));
});
test('ayetli without any ayet has no Arabic block', () => {
  const h = ayetli.render(stateOf({ itemIds: ['hadis-himaye'] }));
  assert.ok(!/class="ar[ "]/.test(h));
  assert.ok(h.includes(hadis.tr));
});
test('ayetli renders without items', () => {
  assert.doesNotThrow(() => ayetli.render(stateOf({})));
});

// ---- Task 5: tema altyapısı ----
const TH = require('../js/theme.js');
const parts = require('../js/templates/parts.js');

test('buildState puts the default theme into themeStyle', () => {
  assert.ok(stateOf({}).themeStyle.includes('--primary:#0d5c46;'));
});
test('buildState applies a given theme and survives a broken one', () => {
  const siyah = TH.PRESETS.find((p) => p.id === 'siyah');
  assert.ok(stateOf({ theme: siyah }).themeStyle.includes('--primary:#17181b;'));
  assert.doesNotThrow(() => stateOf({ theme: { colors: 'x' } }));
  assert.ok(stateOf({ theme: { colors: 'x' } }).themeStyle.includes('--primary:#0d5c46;'));
});
test('buildState clamps bgDim and defaults the background photo to null', () => {
  assert.equal(stateOf({}).bgPhotoUrl, null);
  assert.equal(stateOf({}).bgDim, 0.5);
  assert.equal(stateOf({ bgDim: 5 }).bgDim, 0.8);
  assert.equal(stateOf({ bgDim: 0 }).bgDim, 0.35);
  assert.equal(stateOf({ bgDim: 'abc' }).bgDim, 0.5);
});
test('rootStyle starts with the poster size and carries the theme variables', () => {
  const s = parts.rootStyle(stateOf({}), 1414, 2000);
  assert.ok(s.startsWith('width:1414px;height:2000px;'));
  assert.ok(s.includes('--ink:#12302a;'));
});
test('archSvg is inline, themed and has per-poster ids', () => {
  const a = parts.archSvg('a'), b = parts.archSvg('b');
  assert.ok(a.startsWith('<svg') && a.includes('var(--primary)') && a.includes('var(--sand)'));
  assert.ok(a.includes('id="a-arch"') && a.includes('url(#a-arch)'));
  assert.ok(b.includes('id="b-arch"') && !a.includes('b-arch'));
  assert.ok(!/(fill|stroke):#/.test(a), 'no hard-coded theme colours');
  assert.ok(!a.includes('<mask') && !a.includes('mask='), 'html-to-image drops svg masks: draw the crescent as a path');
});
test('bgPhotoLayers is empty without a photo and escapes the url', () => {
  assert.equal(parts.bgPhotoLayers(stateOf({})), '');
  const h = parts.bgPhotoLayers({ bgPhotoUrl: 'x"y', bgDim: 0.6 });
  assert.ok(h.includes('class="bg-photo"') && h.includes('class="bg-dim"'));
  assert.ok(h.includes('&quot;') && !h.includes('x"y'));
  assert.ok(h.includes('opacity:0.6'));
});

// ---- Task 6: şablonlar temadan beslenir ----
const allTemplates = () => ['sade', 'ayetli', 'siluet-serit', 'siluet-hap', 'konuklu'].map((n) => require('../js/templates/' + n + '.js'));
test('every template root carries the theme variables in its style', () => {
  for (const t of allTemplates()) {
    const h = t.render(stateOf({ itemIds: ['hadis-himaye'] }));
    assert.ok(/^<div class="poster [^"]*" style="width:\d+px;height:\d+px;--bg:/.test(h), t.id);
    assert.ok(h.includes('--primary:#0d5c46;'), t.id);
  }
});
test('arch templates draw the mosque inline and konuklu has no hard-coded theme colours', () => {
  for (const n of ['siluet-serit', 'siluet-hap']) {
    const h = require('../js/templates/' + n + '.js').render(stateOf({}));
    assert.ok(!h.includes('<img class="arch"'), n);
    assert.ok(h.includes('<svg class="arch"'), n);
  }
  const k = require('../js/templates/konuklu.js').render(stateOf({ guestName: 'Ali' }));
  assert.ok(!/(fill|stroke)="#(?!fff|000)/.test(k.replace(/<style[^>]*>[^<]*<\/style>/g, '').replace(/--[a-z-]+:#[0-9a-f]{6};/g, '')));
  assert.ok(k.includes('var(--bg)') && k.includes('var(--line)') && k.includes('var(--sand)'));
});
test('two posters on one page never share svg ids', () => {
  const s = require('../js/templates/siluet-serit.js');
  const ids = (h) => [...h.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  const a = ids(s.render(stateOf({}))), b = ids(s.render(stateOf({})));
  assert.ok(a.length > 0 && a.every((x) => !b.includes(x)));
});

// ---- Task 9: arka plan fotoğrafı ----
test('only sade and ayetli support a background photo', () => {
  const t = (n) => require('../js/templates/' + n + '.js');
  assert.equal(t('sade').bgPhoto, true);
  assert.equal(t('ayetli').bgPhoto, true);
  for (const n of ['siluet-serit', 'siluet-hap', 'konuklu']) assert.ok(!t(n).bgPhoto, n);
});
test('sade and ayetli render the photo and dim layers only when a photo is given', () => {
  for (const n of ['sade', 'ayetli']) {
    const tpl = require('../js/templates/' + n + '.js');
    const withPhoto = tpl.render(stateOf({ itemIds: ['hadis-himaye'], bgPhotoUrl: 'data:image/jpeg;base64,AAAA', bgDim: 0.6 }));
    assert.ok(withPhoto.includes('class="bg-photo"') && withPhoto.includes('class="bg-dim"'), n);
    assert.ok(withPhoto.includes("url('data:image/jpeg;base64,AAAA')") && withPhoto.includes('opacity:0.6'), n);
    assert.ok(withPhoto.indexOf('class="bg-photo"') < withPhoto.indexOf('class="frame-outer"'), n + ' photo sits below the frame');
    assert.ok(!tpl.render(stateOf({})).includes('bg-photo'), n);
    assert.ok(!tpl.render(stateOf({ bgPhotoUrl: 'x"onload="y' })).includes('onload="y'), n + ' url escaped');
  }
});

// ---- inceleme bulgusu: kubbe simgesi temadan renk almalı ----
test('the dome icon uses theme variables, not hard-coded colours', () => {
  const d = parts.domeIcon();
  assert.ok(d.includes('var(--accent)') && d.includes('var(--primary)'));
  assert.ok(!/#[0-9a-fA-F]{6}/.test(d));
});
