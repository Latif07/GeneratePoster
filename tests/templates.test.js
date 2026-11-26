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
