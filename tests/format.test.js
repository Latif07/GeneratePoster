const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../js/format.js');

test('formatTime pads and uses colon style', () => {
  assert.equal(F.formatTime('6:45', 'colon'), '06:45');
});
test('formatTime keeps dot style', () => {
  assert.equal(F.formatTime('06.10', 'dot'), '06.10');
  assert.equal(F.formatTime('6:10', 'dot'), '06.10');
});
test('formatTime rejects bad input', () => {
  assert.equal(F.formatTime('6.5', 'colon'), null);
  assert.equal(F.formatTime('25:00', 'colon'), null);
  assert.equal(F.formatTime('07:60', 'colon'), null);
  assert.equal(F.formatTime('', 'dot'), null);
  assert.equal(F.formatTime(undefined, 'dot'), null);
});
test('dateParts gives Turkish day and date', () => {
  const p = F.dateParts('2026-10-25');
  assert.equal(p.dayName, 'Pazar');
  assert.equal(p.dayUpper, 'PAZAR');
  assert.equal(p.dateUpper, '25 EKİM 2026');
});
test('dateParts rejects impossible dates', () => {
  assert.equal(F.dateParts('2026-02-30'), null);
  assert.equal(F.dateParts(''), null);
  assert.equal(F.dateParts('25/10/2026'), null);
});
test('fileNameFor builds dated png name', () => {
  assert.equal(F.fileNameFor('2026-10-25'), 'sabah-namazi-2026-10-25.png');
});
test('escapeHtml escapes markup characters', () => {
  assert.equal(F.escapeHtml('<b>"A&B"</b>'), '&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;');
  assert.equal(F.escapeHtml("it's"), 'it&#39;s');
});
test('lengthClass picks size by length', () => {
  assert.equal(F.lengthClass('a'.repeat(110)), 'len-l');
  assert.equal(F.lengthClass('a'.repeat(111)), 'len-m');
  assert.equal(F.lengthClass('a'.repeat(200)), 'len-m');
  assert.equal(F.lengthClass('a'.repeat(201)), 'len-s');
});

test('nextSunday returns the coming Sunday, or today when it is Sunday', () => {
  assert.equal(F.nextSunday(new Date(2026, 10, 26)), '2026-11-29'); // Perşembe
  assert.equal(F.nextSunday(new Date(2026, 10, 29)), '2026-11-29'); // Pazar
  assert.equal(F.nextSunday(new Date(2026, 11, 28)), '2027-01-03'); // yıl dönümü
});

test('formatTime accepts HHMM and comma so phone number keypads work', () => {
  assert.equal(F.formatTime('0645', 'colon'), '06:45');
  assert.equal(F.formatTime('645', 'dot'), '06.45');
  assert.equal(F.formatTime('6,45', 'colon'), '06:45');
  assert.equal(F.formatTime('12345', 'colon'), null);
  assert.equal(F.formatTime('6.5', 'colon'), null);
});

test('fileNameFor takes an optional slug and keeps the old default', () => {
  assert.equal(F.fileNameFor('2026-11-29', 'kermes'), 'kermes-2026-11-29.png');
  assert.equal(F.fileNameFor('2026-11-29'), 'sabah-namazi-2026-11-29.png');
});
