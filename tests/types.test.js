const test = require('node:test');
const assert = require('node:assert/strict');
const TY = require('../js/types.js');
const TH = require('../js/theme.js');

const ok = (id, vals, ctx) => { const r = TY.buildEventState(id, vals, ctx); assert.equal(r.ok, true, JSON.stringify(r)); return r.state; };
const bad = (id, vals) => { const r = TY.buildEventState(id, vals, {}); assert.equal(r.ok, false); return r.errors; };
const D = '2026-11-29';

test('TYPES: five types in order with slugs and a default-values helper', () => {
  assert.deepEqual(TY.TYPES.map((t) => t.id), ['sabah', 'bayram', 'bayramlasma', 'kermes', 'etkinlik']);
  assert.deepEqual(TY.TYPES.map((t) => t.slug), ['sabah-namazi', 'bayram-namazi', 'bayramlasma', 'kermes', 'etkinlik']);
  assert.deepEqual(TY.getType('sabah').fields, []);
  assert.equal(TY.getType('nope').id, 'sabah');
  assert.deepEqual(TY.TYPES.map((t) => t.maxRows), [1, 3, 2, 3, 3]);
  const dv = TY.defaultValues('bayram');
  assert.equal(dv.bayram, 'Ramazan Bayramı'); assert.equal(dv.tebrik, 'Bayramınız mübarek olsun.');
  assert.equal(dv.slots.length, 1);
});
test('bayram: title from the select, default script and tebrik, two slots', () => {
  const s = ok('bayram', { bayram: 'Kurban Bayramı', date: D, slots: [{ time: '6:10', place: 'Ana salon' }, { label: '2. namaz', time: '0730' }] });
  assert.equal(s.title, 'Kurban Bayramı'); assert.equal(s.script, 'Namazı');
  assert.equal(s.tebrik, 'Bayramınız mübarek olsun.');
  assert.equal(s.motif, 'mosque'); assert.equal(s.bismillah, true);
  assert.equal(s.slots.length, 2);
  assert.deepEqual(s.slots[0], { label: '', timeColon: '06:10', timeDot: '06.10', place: 'Ana salon' });
  assert.equal(s.slots[1].timeDot, '07.30'); assert.equal(s.slots[1].label, '2. namaz');
  assert.equal(s.dateUpper, '29 KASIM 2026'); assert.equal(s.dayUpper, 'PAZAR');
});
test('bayram: unknown bayram falls back to the first option', () => {
  assert.equal(ok('bayram', { bayram: 'x', date: D, slots: [{ time: '7:00' }] }).title, 'Ramazan Bayramı');
});
test('notes lines are clipped to 40 characters, tebrik to 50 and benefit to 40', () => {
  assert.equal(ok('bayramlasma', { date: D, slots: [{ time: '10:00' }], notes: 'n'.repeat(90), tebrik: 't'.repeat(90) }).notes[0].length, 40);
  assert.equal(ok('bayramlasma', { date: D, slots: [{ time: '10:00' }], tebrik: 't'.repeat(90) }).tebrik.length, 50);
  assert.equal(ok('kermes', { date: D, slots: [{ time: '10:00' }], benefit: 'b'.repeat(90) }).benefit.length, 40);
});
test('bayramlasma: defaults, notes capped at 4 lines, empty lines dropped', () => {
  const s = ok('bayramlasma', { date: D, slots: [{ time: '10:00' }], notes: 'a\n\n b \nc\nd\ne\nf' });
  assert.equal(s.title, 'Bayramlaşma'); assert.equal(s.script, 'Buluşması');
  assert.deepEqual(s.notes, ['a', 'b', 'c', 'd']);
  assert.equal(s.motif, 'hilal'); assert.equal(s.bismillah, true);
});
test('kermes: time range, notes up to 8, badge and benefit', () => {
  const s = ok('kermes', { date: D, slots: [{ label: 'Cumartesi', time: '10:00', timeTo: '18:00', place: 'Salon' }], notes: Array.from({ length: 12 }, (_, i) => 'n' + i).join('\n'), benefit: 'Cami yararına', badge: true });
  assert.equal(s.title, 'Kermes'); assert.equal(s.script, 'Şenliği');
  assert.equal(s.slots[0].timeColon, '10:00 – 18:00'); assert.equal(s.slots[0].timeDot, '10.00 – 18.00');
  assert.equal(s.notes.length, 8); assert.equal(s.badge, true); assert.equal(s.benefit, 'Cami yararına');
  assert.equal(s.motif, 'kermes'); assert.equal(s.bismillah, false);
});
test('etkinlik: title required, description capped at 240, guest passes through', () => {
  assert.deepEqual(bad('etkinlik', { date: D, slots: [{ time: '19:00' }], title: '  ' }), ['Başlık gerekli.']);
  const s = ok('etkinlik', { title: 'Gençlik Gecesi', date: D, slots: [{ time: '19:00' }], description: 'x'.repeat(300) }, { guestName: 'Ali', guestPhotoUrl: 'data:image/png;base64,AA' });
  assert.equal(s.description.length, 200); assert.equal(s.guestName, 'Ali'); assert.equal(s.guestPhotoUrl, 'data:image/png;base64,AA');
  assert.equal(s.script, ''); assert.equal(s.motif, 'yildiz');
});
test('error messages are exact Turkish strings', () => {
  assert.deepEqual(bad('bayram', { date: '', slots: [{ time: '6:10' }] }), ['Lütfen geçerli bir tarih seçin.']);
  assert.deepEqual(bad('bayram', { date: D, slots: [{ time: '7:5' }] }), ['Saat geçersiz (satır 1). Örnek: 06:45']);
  assert.deepEqual(bad('bayram', { date: D, slots: [{ time: '6:10' }, { time: '25:00' }] }), ['Saat geçersiz (satır 2). Örnek: 06:45']);
  assert.deepEqual(bad('kermes', { date: D, slots: [{ time: '10:00', timeTo: 'zz' }] }), ['Saat geçersiz (satır 1). Örnek: 06:45']);
  assert.deepEqual(bad('bayram', { date: D, slots: [{ place: 'Salon' }] }), ['Saat gerekli (satır 1).']);
  assert.deepEqual(bad('bayram', { date: D, slots: [{}, { time: '' }] }), ['En az bir saat girin.']);
  assert.deepEqual(bad('bayram', { date: D }), ['En az bir saat girin.']);
});
test('several errors are reported together, date first', () => {
  assert.deepEqual(bad('etkinlik', { title: '', date: '', slots: [{ time: 'x' }] }), ['Lütfen geçerli bir tarih seçin.', 'Başlık gerekli.', 'Saat geçersiz (satır 1). Örnek: 06:45']);
});
test('rows beyond maxRows are dropped and long texts are clipped', () => {
  const rows = Array.from({ length: 6 }, (_, i) => ({ time: '0' + (i + 1) + ':00', place: 'p'.repeat(90), label: 'l'.repeat(40) }));
  const s = ok('bayram', { date: D, slots: rows });
  assert.equal(s.slots.length, 3); assert.equal(s.slots[0].place.length, 40); assert.equal(s.slots[0].label.length, 20);
  assert.equal(ok('bayramlasma', { date: D, slots: rows }).slots.length, 2);
  assert.equal(ok('etkinlik', { title: 't'.repeat(80), script: 's'.repeat(50), date: D, slots: [{ time: '19:00' }] }).title.length, 40);
});
test('markup in texts is kept verbatim (escaped by the templates)', () => {
  const s = ok('etkinlik', { title: '<b>A&B</b>', date: D, slots: [{ time: '19:00', place: '<i>x</i>' }] });
  assert.equal(s.title, '<b>A&B</b>'); assert.equal(s.slots[0].place, '<i>x</i>');
});
test('ctx: theme, photo, dim and address flow into the state', () => {
  const siyah = TH.PRESETS.find((p) => p.id === 'siyah');
  const s = ok('bayram', { date: D, slots: [{ time: '6:10' }] }, { theme: siyah, bgPhotoUrl: 'u', bgDim: 5, address: ' Adres ' });
  assert.ok(s.themeStyle.includes('--primary:#17181b;'));
  assert.equal(s.bgPhotoUrl, 'u'); assert.equal(s.bgDim, 0.8); assert.equal(s.address, 'Adres');
  const d = ok('bayram', { date: D, slots: [{ time: '6:10' }] }, {});
  assert.ok(d.themeStyle.includes('--primary:#0d5c46;')); assert.equal(d.bgPhotoUrl, null); assert.equal(d.bgDim, 0.5);
});
test('the sabah type is not an event type', () => {
  assert.deepEqual(bad('sabah', { date: D, slots: [{ time: '6:10' }] }), ['Bu poster türü etkinlik biçimini kullanmaz.']);
});
