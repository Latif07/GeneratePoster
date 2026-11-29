const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../js/icons.js');

const WANT = ['takvim', 'saat', 'konum', 'telefon', 'eposta', 'web', 'mikrofon', 'kisiler', 'kitap', 'kuran', 'yemek', 'cay', 'tatli', 'cocuk', 'top', 'mangal', 'kalp', 'yildiz', 'hilal', 'cami', 'hediye', 'muzik'];

test('ICON_IDS has every planned icon exactly once', () => {
  for (const id of WANT) assert.ok(I.ICON_IDS.includes(id), id);
  assert.equal(new Set(I.ICON_IDS).size, I.ICON_IDS.length);
  assert.ok(I.ICON_IDS.length >= 20);
});
test('every icon has a Turkish label', () => {
  for (const id of I.ICON_IDS) assert.ok(typeof I.ICON_LABELS[id] === 'string' && I.ICON_LABELS[id].length >= 3, id);
});
test('iconSvg draws a themed stroke svg without hard-coded colours', () => {
  for (const id of I.ICON_IDS) {
    const s = I.iconSvg(id);
    assert.ok(s.startsWith('<svg class="ic"'), id);
    assert.ok(s.includes('viewBox="0 0 24 24"') && s.includes('aria-hidden="true"'), id);
    assert.ok(s.includes('stroke:currentColor') && s.includes('fill:none'), id);
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(s), id + ' has no hex colour');
    assert.ok((s.match(/<(path|circle|rect|ellipse|line|polyline)\b/g) || []).length >= 1, id + ' draws something');
  }
});
test('iconSvg adds an extra class and ignores unknown ids', () => {
  assert.ok(I.iconSvg('saat', 'big').startsWith('<svg class="ic big"'));
  assert.equal(I.iconSvg('nope'), '');
  assert.equal(I.iconSvg(undefined), '');
  assert.ok(I.iconSvg('saat', '"><x').includes('&quot;&gt;&lt;x'));
});
