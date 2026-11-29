const test = require('node:test');
const assert = require('node:assert/strict');
const TY = require('../js/types.js');
require('../js/type-konferans.js');
const TH = require('../js/theme.js');

const base = { title: 'Köklerinden Kopmadan', script: 'Geleceğe Yürümek', subtitle: 'Seküler Dünya, Dijital Kültür ve İmânî Duruş Üzerine…', eyebrow: 'ALBERONIUS KONFERANSLAR SERİSİ - 2',
  speakerTitle: 'Prof. Dr.', speakerName: 'Halis Aydemir', date: '2026-10-17', slots: [{ label: 'Cumartesi', time: '19:00' }],
  venue: 'ICMG UK Bölge Merkezi Konferans Salonu', venueAddress: '399-401 High Road, London, N17 6QN', qrUrl: 'https://education.icmg.org.uk/kayit', badge: 'ÜCRETSİZ' };
const ok = (v, ctx) => { const r = TY.buildEventState('konferans', { ...base, ...v }, ctx || {}); assert.equal(r.ok, true, JSON.stringify(r)); return r.state; };
const bad = (v) => { const r = TY.buildEventState('konferans', v, {}); assert.equal(r.ok, false); return r.errors; };

test('register adds the konferans type after the five existing ones and leaves them intact', () => {
  assert.deepEqual(TY.TYPES.slice(0, 5).map((t) => t.id), ['sabah', 'bayram', 'bayramlasma', 'kermes', 'etkinlik']);
  const k = TY.getType('konferans');
  assert.equal(k.id, 'konferans'); assert.equal(k.label, 'Konferans'); assert.equal(k.slug, 'konferans');
  assert.ok(TY.TYPES.includes(k));
  assert.equal(TY.getType('bayram').label, 'Bayram namazı');
});
test('register replaces a type with the same id instead of duplicating it', () => {
  const n = TY.TYPES.length;
  TY.register({ ...TY.getType('konferans') });
  assert.equal(TY.TYPES.length, n);
});
test('the schema declares photo and image fields and hides the slot place input', () => {
  const k = TY.getType('konferans');
  assert.equal(k.fields.find((f) => f.key === 'speakerPhoto').kind, 'photo');
  assert.equal(k.fields.find((f) => f.key === 'partnerLogo').kind, 'image');
  assert.equal(k.slotPlace, false); assert.equal(k.maxRows, 2); assert.equal(k.range, true);
  const dv = TY.defaultValues('konferans');
  assert.equal(dv.tag, 'KONFERANS'); assert.equal(dv.speakerLabel, 'Konuşmacı'); assert.equal(dv.qrNote, 'QR kodu okut ve ücretsiz kayıt ol!');
  assert.equal(dv.slots.length, 1);
});
test('a full conference builds the expected state', () => {
  const s = ok({});
  assert.equal(s.type, 'konferans');
  assert.equal(s.title, 'Köklerinden Kopmadan'); assert.equal(s.script, 'Geleceğe Yürümek'); assert.equal(s.tag, 'KONFERANS');
  assert.equal(s.eyebrow, 'ALBERONIUS KONFERANSLAR SERİSİ - 2'); assert.equal(s.subtitle.startsWith('Seküler'), true);
  assert.deepEqual(s.speaker, { label: 'Konuşmacı', title: 'Prof. Dr.', name: 'Halis Aydemir', note: '', photoUrl: null });
  assert.equal(s.dayUpper, 'CUMARTESİ'); assert.equal(s.dateUpper, '17 EKİM 2026');
  assert.deepEqual(s.slots, [{ label: 'Cumartesi', place: '', timeColon: '19:00', timeDot: '19.00' }]);
  assert.equal(s.venue, 'ICMG UK Bölge Merkezi Konferans Salonu'); assert.equal(s.venueAddress, '399-401 High Road, London, N17 6QN');
  assert.equal(s.qrUrl, 'https://education.icmg.org.uk/kayit'); assert.equal(s.qrNote, 'QR kodu okut ve ücretsiz kayıt ol!');
  assert.equal(s.badge, 'ÜCRETSİZ'); assert.equal(s.partnerLogoUrl, null);
});
test('two time rows and a time range', () => {
  const s = ok({ slots: [{ label: 'Cumartesi', time: '19:00', timeTo: '21:00' }, { label: 'Pazar', time: '10:30' }] });
  assert.equal(s.slots.length, 2); assert.equal(s.slots[0].timeColon, '19:00 – 21:00'); assert.equal(s.slots[1].timeDot, '10.30');
  assert.equal(ok({ slots: [{ time: '1:00' }, { time: '2:00' }, { time: '3:00' }] }).slots.length, 2);
});
test('speaker photo and partner logo come from ctx.assets; no name and no photo means no speaker', () => {
  const s = ok({}, { assets: { speakerPhoto: 'data:image/jpeg;base64,AA', partnerLogo: 'data:image/png;base64,BB' } });
  assert.equal(s.speaker.photoUrl, 'data:image/jpeg;base64,AA'); assert.equal(s.partnerLogoUrl, 'data:image/png;base64,BB');
  assert.equal(ok({ speakerName: '', speakerTitle: '' }).speaker, null);
  const photoOnly = ok({ speakerName: '', speakerTitle: '' }, { assets: { speakerPhoto: 'data:image/jpeg;base64,AA' } });
  assert.equal(photoOnly.speaker.name, ''); assert.equal(photoOnly.speaker.photoUrl, 'data:image/jpeg;base64,AA');
});
test('every text field is clipped to its limit', () => {
  const L = (n) => 'x'.repeat(n);
  const s = ok({ title: L(90), script: L(90), subtitle: L(200), eyebrow: L(90), tag: L(40), venue: L(90), venueAddress: L(200), qrNote: L(90), badge: L(60), speakerTitle: L(60), speakerName: L(90), speakerNote: L(120), speakerLabel: L(60) });
  assert.deepEqual([s.title.length, s.script.length, s.subtitle.length, s.eyebrow.length, s.tag.length, s.venue.length, s.venueAddress.length, s.qrNote.length, s.badge.length, s.speaker.title.length, s.speaker.name.length, s.speaker.note.length, s.speaker.label.length],
    [60, 40, 80, 50, 20, 60, 80, 40, 24, 24, 40, 60, 20]);
});
test('a cleared QR note stays empty, an unset one gets the default; a cleared tag stays empty', () => {
  assert.equal(ok({ qrNote: '' }).qrNote, ''); assert.equal(ok({ qrNote: undefined }).qrNote, 'QR kodu okut ve ücretsiz kayıt ol!');
  assert.equal(ok({ tag: '' }).tag, ''); assert.equal(ok({ tag: undefined }).tag, 'KONFERANS');
});
test('errors use the exact Turkish messages, date first', () => {
  assert.deepEqual(bad({ ...base, date: '' }), ['Lütfen geçerli bir tarih seçin.']);
  assert.deepEqual(bad({ ...base, title: '  ' }), ['Başlık gerekli.']);
  assert.deepEqual(bad({ ...base, slots: [{ time: '7:5' }] }), ['Saat geçersiz (satır 1). Örnek: 06:45']);
  assert.deepEqual(bad({ ...base, slots: [{ label: 'x' }] }), ['Saat gerekli (satır 1).']);
  assert.deepEqual(bad({ ...base, slots: [{}] }), ['En az bir saat girin.']);
  assert.deepEqual(bad({ ...base, date: '', title: '', slots: [{ time: 'x' }] }), ['Lütfen geçerli bir tarih seçin.', 'Başlık gerekli.', 'Saat geçersiz (satır 1). Örnek: 06:45']);
});
test('markup in texts is kept verbatim (templates escape it) and odd inputs do not throw', () => {
  const s = ok({ title: '<b>A&B</b>', speakerName: '"><img onerror=1>' });
  assert.equal(s.title, '<b>A&B</b>'); assert.equal(s.speaker.name, '"><img onerror=1>');
  for (const v of [null, undefined, {}, { slots: 'x' }, { slots: [null, 5] }]) assert.doesNotThrow(() => TY.buildEventState('konferans', v, null));
});
test('theme, photo background and dim flow into the state', () => {
  const siyah = TH.PRESETS.find((p) => p.id === 'siyah');
  const s = ok({}, { theme: siyah, bgPhotoUrl: 'u', bgDim: 5, address: ' Adres ' });
  assert.ok(s.themeStyle.includes('--primary:#17181b;')); assert.equal(s.bgPhotoUrl, 'u'); assert.equal(s.bgDim, 0.8); assert.equal(s.address, 'Adres');
  assert.ok(ok({}).themeStyle.includes('--primary:#0d5c46;'));
});

test('a QR link over 200 characters is an error, not a silent cut; exactly 200 is fine', () => {
  const long = 'https://example.org/' + 'x'.repeat(181);   // 201
  assert.equal(long.length, 201);
  assert.deepEqual(bad({ ...base, qrUrl: long }), ['Bağlantı çok uzun (en fazla 200 karakter). Kısaltılmış bir bağlantı kullanın.']);
  const exactly = 'https://example.org/' + 'x'.repeat(180);
  assert.equal(ok({ qrUrl: exactly }).qrUrl, exactly);
  assert.equal(ok({ qrUrl: '  https://a.b  ' }).qrUrl, 'https://a.b');
  assert.equal(TY.getType('konferans').fields.find((f) => f.key === 'qrUrl').max, undefined, 'no maxlength: pasted links must not be cut silently');
  assert.deepEqual(bad({ ...base, date: '', title: '', slots: [{ time: 'x' }], qrUrl: long }).slice(-1), ['Bağlantı çok uzun (en fazla 200 karakter). Kısaltılmış bir bağlantı kullanın.']);
});
