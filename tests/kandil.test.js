const test = require('node:test');
const assert = require('node:assert/strict');
const TY = require('../js/types.js');
require('../js/type-program.js');
require('../js/type-sbfoto.js');
const K = require('../js/type-kandil.js');
const A = require('../js/templates/sahne.js');
const T = require('../js/templates/kandil.js');
const SB = require('../js/templates/sb-modern.js');
const { buildState } = require('../js/state.js');
const build = (over) => TY.buildEventState('kandil', { ...TY.defaultValues('kandil'), date: '2027-01-04', kandil: 'Miraç Kandili', ...over }, {});

test('kandil akşamları hicrî takvimden bulunur', () => {
  const of = (ad, d) => K.nextNight(K.KANDILLER.find((k) => k.ad === ad), d);
  assert.equal(of('Miraç Kandili', '2027-01-01'), '2027-01-04');
  assert.match(of('Regaib Kandili', '2027-01-01'), /^2027-12-/);
  const r = new Date(of('Regaib Kandili', '2027-01-01') + 'T12:00:00Z');
  assert.equal(r.getUTCDay(), 4, 'Regaib bir Perşembe akşamıdır');
  assert.deepEqual(TY.getType('kandil').fresh('2027-01-01'), { kandil: 'Miraç Kandili', date: '2027-01-04' });
});
test('yanlış tarih uyarır, doğru tarih uyarmaz', () => {
  assert.deepEqual(build().warnings, []);
  assert.match(build({ date: '2027-01-20' }).warnings[0], /Miraç Kandili bu tarihe denk gelmiyor.*4 Ocak 2027 Pazartesi akşamı/);
});
test('başlık, gece satırı ve program; girilmeyen saat basılmaz', () => {
  const s = build({ program: "20.15 Kur'an tilaveti\nYatsı namazı" }).state;
  assert.equal(s.night, 'Pazartesiyi Salıya bağlayan gece');
  assert.deepEqual(s.program, [{ time: '20:15', text: "Kur'an tilaveti" }, { time: '', text: 'Yatsı namazı' }]);
  for (const t of Object.values(T)) {
    const h = t.render(s);
    for (const x of ['Miraç', '4 OCAK 2027', '19:30', '20:15', 'Yatsı namazı', 'footer-strip']) assert.ok(h.includes(x), t.id + ' ' + x);
    assert.ok(!/20:30|21:30/.test(h), t.id);
    assert.ok(t.render(build({ program: '', saat: '' }).state).includes('Kandiliniz mübarek olsun'), t.id);
    assert.ok(t.render(build({ program: '', kandil: 'Kadir Gecesi' }).state).includes('Kadir Geceniz mübarek olsun'), t.id);
  }
});
test('hatalı girişler', () => {
  assert.ok(!build({ date: '' }).ok);
  assert.ok(!build({ saat: '99:99' }).ok);
  assert.ok(!build({ program: '1\n2\n3\n4\n5\n6' }).ok);
  assert.ok(!build({ program: '<b>x</b>' }).state.program[0].text.includes('\n'));
  assert.ok(!T.mahya.render(build({ program: '<b>x</b>' }).state).includes('<b>x</b>'));
});
test('mahya her kandil adının bütün harflerini yazar', () => {
  K.KANDILLER.forEach((k) => [k.bir, k.iki].forEach((w) => Array.from(w.toLocaleUpperCase('tr')).forEach((ch) => assert.ok(A.DOTS[ch === 'Ç' ? 'C' : ch], k.ad + ' ' + ch))));
});
test('hazır programlar kapalı; kandil ve sabah buluşması açık', () => {
  const ids = TY.visibleTypes().map((t) => t.id);
  assert.ok(ids.includes('kandil') && ids.includes('sbfoto'));
  assert.ok(!ids.includes('egitim') && TY.TYPES.some((t) => t.id === 'egitim'));
});
test('yeni sabah düzenleri saat, tarih, adres ve konuğu basar', () => {
  const s = buildState({ date: '2026-10-25', time: '6.10', itemIds: ['hadis-nur'], content: require('../js/content.js').HELD, address: '197 High Street, EN3', guestName: 'A&B' }).state;
  for (const t of Object.values(SB)) { const h = t.render(s); for (const x of ['06:10', '25 EKİM 2026', 'PAZAR', 'A&amp;B', '197 High Street', 'class="hadis']) assert.ok(h.includes(x), t.id + ' ' + x); }
});
