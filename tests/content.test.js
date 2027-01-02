const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../js/content.js');

test('content has at least 10 entries; the 5 held back are kept apart, and no id is used twice', () => {
  const all = C.CONTENT.concat(C.HELD);
  assert.ok(C.CONTENT.length >= 10);
  assert.equal(C.HELD.length, 5);
  assert.equal(new Set(all.map((x) => x.id)).size, all.length);
});
test('every entry has tr text, source and a verified flag', () => {
  for (const x of C.CONTENT.concat(C.HELD)) {
    assert.ok(x.tr && x.tr.trim(), x.id + ' tr');
    assert.ok(x.source && x.source.trim(), x.id + ' source');
    assert.equal(typeof x.verified, 'boolean', x.id + ' verified');
    assert.ok(x.type === 'ayet' || x.type === 'hadis', x.id + ' type');
  }
});
test('every ayet has Arabic text', () => {
  for (const x of C.CONTENT.filter((x) => x.type === 'ayet')) assert.ok(x.ar && x.ar.trim(), x.id + ' ar');
});
test('filterContent finds by Turkish text case-insensitively', () => {
  const r = C.filterContent(C.CONTENT, { query: 'ŞAHİTLİDİR' });
  assert.ok(r.some((x) => x.source.includes('İsrâ')));
});
test('filterContent filters by type', () => {
  const r = C.filterContent(C.CONTENT, { type: 'hadis' });
  assert.ok(r.length > 0 && r.every((x) => x.type === 'hadis'));
});
test('filterContent returns empty for no match and all for empty query', () => {
  assert.deepEqual(C.filterContent(C.CONTENT, { query: 'zzzz' }), []);
  assert.equal(C.filterContent(C.CONTENT, { query: '' }).length, C.CONTENT.length);
});
test('mergeCustom lets custom win on id clash', () => {
  const base = [{ id: 'a', tr: 'old' }, { id: 'b', tr: 'b' }];
  const m = C.mergeCustom(base, [{ id: 'a', tr: 'new' }, { id: 'c', tr: 'c' }]);
  assert.equal(m.length, 3);
  assert.equal(m.find((x) => x.id === 'a').tr, 'new');
});
