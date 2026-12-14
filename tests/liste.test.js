const test = require('node:test');
const assert = require('node:assert/strict');
const TY = require('../js/types.js');
require('../js/type-program.js');
const L = require('../js/type-liste.js');
const PL = require('../js/templates/pl-liste.js');
const HF = require('../js/templates/hf-liste.js');

const pl = (o) => TY.buildEventState('plist', { ...TY.defaultValues('plist'), date: '2026-12-10', ...o }, {});
const hf = (o) => TY.buildEventState('haftalik', { ...TY.defaultValues('haftalik'), ...o }, {});

test('plist and haftalik are registered program-group types', () => {
  for (const id of ['plist', 'haftalik']) { const t = TY.getType(id); assert.equal(t.id, id); assert.equal(t.group, 'program'); }
  assert.deepEqual(PL.types, ['plist']); assert.deepEqual(HF.types, ['haftalik']);
});
test('plist defaults build and render the date bar, items and place', () => {
  const r = pl({}); assert.ok(r.ok, r.errors);
  assert.equal(r.state.items.length, 5);
  const h = PL.render(r.state);
  assert.ok(h.includes('10 ARALIK 2026') && h.includes('PERŞEMBE') && h.includes('Tesbih Namazı') && h.includes('footer-strip'));
});
test('plist picks icons from keywords', () => {
  assert.equal(L.iconFor("19:00 Kur'an-ı Kerim Tilaveti"), 'kitap');
  assert.equal(L.iconFor('Kandil Özel Sohbeti'), 'sohbet');
  assert.equal(L.iconFor('Çay ve İkram'), 'fincan');
  assert.equal(L.iconFor('Tesbih Namazı'), 'tesbih');
  assert.equal(L.iconFor('İlahi dinletisi'), 'nota');
  assert.equal(L.iconFor('Açılış'), 'yildiz');
});
test('plist validates date, title and line count', () => {
  assert.ok(!pl({ date: '' }).ok);
  assert.ok(!pl({ baslik: '' }).ok);
  assert.ok(!pl({ baslik: 'a\nb\nc\nd' }).ok);
  assert.equal(pl({ maddeler: 'a\nb\nc\nd\ne\nf\ng\nh\ni' }).state.items.length, 7);
  assert.ok(!pl({ qrUrl: 'x'.repeat(201) }).ok);
});
test('plist escapes user text', () => {
  const h = PL.render(pl({ baslik: '<b>x</b>', maddeler: '<img src=x>', yer: '"><script>' }).state);
  assert.ok(!h.includes('<script>') && !h.includes('<img src=x>') && !h.includes('<b>x</b>'));
});
test('haftalik defaults give 4 sections / 9 rows and render times with an en dash', () => {
  const r = hf({}); assert.ok(r.ok, r.errors);
  assert.equal(r.state.sections.length, 4); assert.equal(r.state.total, 9);
  const h = HF.render(r.state);
  assert.ok(h.includes('19:30 – 21:30') && h.includes('Namaz vaktinde') && h.includes('hf-sec s4 hl') && h.includes('footer-strip'));
});
test('haftalik hides empty sections and reports bad rows', () => {
  const r = hf({ s2: '', s3: '' }); assert.ok(r.ok); assert.deepEqual(r.state.sections.map((s) => s.n), [1, 4]);
  const bad = hf({ s1: 'sadece iki | alan' }); assert.ok(!bad.ok); assert.match(bad.errors[0], /1\. bölüm, satır 1/);
  assert.ok(!hf({ s1: '', s2: '', s3: '', s4: '' }).ok);
  const many = hf({ s1: 'a|b|c|d|1\na|b|c|d|1\na|b|c|d|1\na|b|c|d|1\na|b|c|d|1', s2: 'a|b|c|d|1\na|b|c|d|1\na|b|c|d|1\na|b|c|d|1\na|b|c|d|1', s3: 'a|b|c|d|1\na|b|c|d|1' });
  assert.ok(!many.ok); assert.match(many.errors.join(' '), /en fazla 12/);
});
test('haftalik time parsing', () => {
  assert.equal(L.parseTime('9.30-18.15'), '09:30 – 18:15');
  assert.equal(L.parseTime('7:00'), '07:00');
  assert.equal(L.parseTime('Namaz vaktinde'), 'Namaz vaktinde');
  assert.equal(L.parseTime(''), '');
});
test('program types drop the "QR kodu okutun" call-to-action when there is no QR link', () => {
  const v = { ...TY.defaultValues('egitim'), date: '2026-12-10' };
  const no = TY.buildEventState('egitim', v, {});
  assert.ok(no.ok); assert.equal(no.state.cta, '');
  const yes = TY.buildEventState('egitim', { ...v, qrUrl: 'https://a.example/k' }, {});
  assert.match(yes.state.cta, /QR/);
});
