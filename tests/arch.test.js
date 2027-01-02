const test = require('node:test');
const assert = require('node:assert/strict');
const { CONTENT, HELD } = require('../js/content.js');
const { buildState } = require('../js/state.js');
const serit = require('../js/templates/siluet-serit.js');
const hap = require('../js/templates/siluet-hap.js');
const konuklu = require('../js/templates/konuklu.js');

const ADDR = '197–205 High Street, Ponders End, EN3 4DZ';
const mk = (over) => buildState({ date: '2026-10-25', time: '6.10', itemIds: ['hadis-nur'], content: CONTENT.concat(HELD), address: ADDR, ...over }).state;

test('siluet-serit shows date pill, SAAT label, dot time and address', () => {
  const h = serit.render(mk({}));
  for (const t of ['SAAT', '06.10', '25 EKİM 2026', 'PAZAR', 'Buluşması', '197–205 High Street', 'Ponders End, EN3 4DZ']) assert.ok(h.includes(t), t);
  assert.ok(h.includes('Hadis-i Şerif · Ebû Dâvûd, Salât 50; Tirmizî, Salât 51'));
});
test('siluet-hap puts day and time together in the top pill', () => {
  const h = hap.render(mk({}));
  assert.ok(/class="pill"[^]*PAZAR[^]*06\.10/.test(h));
  assert.ok(h.includes('197–205 High Street'));
});
test('arch templates render without items and without address', () => {
  for (const t of [serit, hap, konuklu]) {
    const h = t.render(mk({ itemIds: [], address: '' }));
    assert.ok(!/class="hadis[ "]/.test(h), t.id);
  }
});
test('an ayet in an arch template prints meal without the Hadis prefix', () => {
  const h = serit.render(mk({ itemIds: ['isra-78'] }));
  assert.ok(h.includes('Çünkü sabah namazı şahitlidir.'));
  assert.ok(!h.includes('Hadis-i Şerif · İsrâ'));
});
test('konuklu is a guest template and escapes the guest name', () => {
  assert.equal(konuklu.guest, true);
  const h = konuklu.render(mk({ guestName: '<b>Dr. A&B</b>' }));
  assert.ok(h.includes('&lt;b&gt;Dr. A&amp;B&lt;/b&gt;'));
  assert.ok(!h.includes('<b>Dr'));
});
test('konuklu uses a placeholder without photo and the photo when given', () => {
  const none = konuklu.render(mk({ guestName: 'Ali' }));
  assert.ok(none.includes('class="guest-placeholder"'));
  assert.ok(!none.includes('class="guest-photo"'));
  const withPhoto = konuklu.render(mk({ guestName: 'Ali', guestPhotoUrl: 'data:image/jpeg;base64,AAAA' }));
  assert.ok(withPhoto.includes('<img class="guest-photo" src="data:image/jpeg;base64,AAAA"'));
  assert.ok(!withPhoto.includes('guest-placeholder"'));
});
test('konuklu hides the guest label when no name is given', () => {
  assert.ok(!konuklu.render(mk({ guestName: '' })).includes('ÖZEL KONUĞUMUZ'));
  assert.ok(konuklu.render(mk({ guestName: 'Ali' })).includes('ÖZEL KONUĞUMUZ'));
});
test('konuklu shows the time with dot style in the bottom bar', () => {
  const h = konuklu.render(mk({ guestName: 'Ali' }));
  assert.ok(h.includes('SAAT') && h.includes('06.10'));
});

test('every template declares how many texts it shows (maxItems)', () => {
  const sade = require('../js/templates/sade.js');
  const ayetli = require('../js/templates/ayetli.js');
  assert.equal(sade.maxItems, 1);
  assert.equal(ayetli.maxItems, 2);
  for (const t of [serit, hap, konuklu]) assert.equal(t.maxItems, 1, t.id);
});

test('konuklu sizes the guest name by its length', () => {
  const cls = (name) => /class="who-name (n-[lms])"/.exec(konuklu.render(mk({ guestName: name })))[1];
  assert.equal(cls('Ali Veli'), 'n-l');
  assert.equal(cls('Prof. Dr. Halis Aydemir'), 'n-l');
  assert.equal(cls('Prof. Dr. Muhammed Yılmazoğlu'), 'n-m');
  assert.equal(cls('Prof. Dr. Muhammed Abdurrahman Yılmazoğlu'), 'n-s');
});
