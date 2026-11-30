const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/format.js');
const TY = require('../js/types.js');
require('../js/type-konferans.js');

test('hicri tarih dateParts içinde gelir', () => {
  assert.match(F.dateParts('2026-11-29').hijriUpper, /^\d{1,2} [A-ZÇĞİÖŞÜ]+ 14\d\d$/);
});
test('tarih aralığı: aynı ay, farklı ay, farklı yıl', () => {
  assert.strictEqual(F.dateRange('2026-06-05', '2026-06-07').dateUpper, '5–7 HAZİRAN 2026');
  assert.strictEqual(F.dateRange('2026-06-30', '2026-07-02').dateUpper, '30 HAZİRAN – 2 TEMMUZ 2026');
  assert.strictEqual(F.dateRange('2026-12-30', '2027-01-02').dateUpper, '30 ARALIK 2026 – 2 OCAK 2027');
  assert.strictEqual(F.dateRange('2026-06-05', '2026-06-07').dayUpper, 'cuma – pazar'.toLocaleUpperCase('tr-TR'));
});
test('bitiş başlangıçtan sonra değilse aralık yok', () => {
  assert.strictEqual(F.dateRange('2026-06-05', '2026-06-05'), null);
  assert.strictEqual(F.dateRange('2026-06-05', '2026-06-01'), null);
  assert.strictEqual(F.dateRange('2026-06-05', ''), null);
});
test('etkinlik türlerinde bitiş tarihi ve QR', () => {
  const base = { title: 'Kamp', date: '2026-06-05', slots: [{ time: '9:00' }] };
  const ok = TY.buildEventState('etkinlik', { ...base, dateEnd: '2026-06-07', qrUrl: 'https://a.b', qrNote: 'Kayıt' }, {});
  assert.ok(ok.ok); assert.strictEqual(ok.state.dateUpper, '5–7 HAZİRAN 2026'); assert.strictEqual(ok.state.qrUrl, 'https://a.b'); assert.strictEqual(ok.state.qrNote, 'Kayıt');
  const bad = TY.buildEventState('etkinlik', { ...base, dateEnd: '2026-06-01' }, {});
  assert.ok(!bad.ok); assert.match(bad.errors.join(), /Bitiş tarihi/);
  const long = TY.buildEventState('kermes', { date: '2026-06-05', slots: [{ time: '9:00' }], qrUrl: 'x'.repeat(201) }, {});
  assert.ok(!long.ok); assert.match(long.errors.join(), /QR/);
  const kf = TY.buildEventState('konferans', { title: 'K', date: '2026-06-05', dateEnd: '2026-06-06', slots: [{ time: '9:00' }] }, {});
  assert.ok(kf.ok); assert.strictEqual(kf.state.dateUpper, '5–6 HAZİRAN 2026');
});
test('bayram namazında QR ve bitiş tarihi alanı yok', () => {
  const keys = TY.getType('bayram').fields.map((f) => f.key);
  assert.ok(!keys.includes('dateEnd') && !keys.includes('qrUrl'));
  assert.ok(TY.getType('bayramlasma').fields.some((f) => f.key === 'qrUrl'));
});
