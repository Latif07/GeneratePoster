const test = require('node:test');
const assert = require('node:assert/strict');
const TY = require('../js/types.js');
require('../js/type-konferans.js');
const KF = { 'kf-buyuk': require('../js/templates/kf-buyuk.js'), 'kf-kart': require('../js/templates/kf-kart.js'), 'kf-sade': require('../js/templates/kf-sade.js') };
const kfp = require('../js/templates/kf-parts.js');

const BASE = { title: 'Köklerinden Kopmadan', script: 'Geleceğe Yürümek', subtitle: 'Seküler Dünya ve Dijital Kültür Üzerine', eyebrow: 'ALBERONIUS KONFERANSLAR SERİSİ - 2',
  speakerTitle: 'Prof. Dr.', speakerName: 'Halis Aydemir', date: '2026-10-17', slots: [{ label: 'Cumartesi', time: '19:00' }],
  venue: 'Konferans Salonu', venueAddress: '399-401 High Road, London, N17 6QN', qrUrl: 'https://education.icmg.org.uk/kayit', badge: 'ÜCRETSİZ' };
const mk = (over, ctx) => { const r = TY.buildEventState('konferans', { ...BASE, ...over }, ctx || {}); assert.equal(r.ok, true, JSON.stringify(r)); return r.state; };
const PHOTO = 'data:image/jpeg;base64,AAAA', LOGO = 'data:image/png;base64,BBBB';

test('three layouts declare id, name, A4 size, the konferans type and background-photo support', () => {
  assert.deepEqual(Object.keys(KF), ['kf-buyuk', 'kf-kart', 'kf-sade']);
  for (const [id, t] of Object.entries(KF)) { assert.equal(t.id, id); assert.ok(t.name.length > 3); assert.deepEqual(t.size, { w: 1414, h: 2000 }); assert.deepEqual(t.types, ['konferans']); assert.equal(typeof t.render, 'function'); }
  assert.equal(KF['kf-sade'].bgPhoto, true); assert.ok(!KF['kf-buyuk'].bgPhoto && !KF['kf-kart'].bgPhoto);
});
test('every layout shows the conference details and carries the theme', () => {
  for (const [id, t] of Object.entries(KF)) {
    const h = t.render(mk({}, { assets: { speakerPhoto: PHOTO } }));
    for (const want of ['Köklerinden Kopmadan', 'Geleceğe Yürümek', 'Seküler Dünya', 'ALBERONIUS', 'KONFERANS', 'Prof. Dr.', 'Halis Aydemir', 'Konuşmacı', '17 EKİM 2026', 'CUMARTESİ', '19:00', 'Konferans Salonu', '399-401 High Road', 'ÜCRETSİZ', 'QR kodu okut'])
      assert.ok(h.includes(want), id + ' lacks ' + want);
    assert.ok(/^<div class="poster tpl-kf tpl-kf-\w+ d[012]" style="width:1414px;height:2000px;--bg:/.test(h), id + ' root: ' + h.slice(0, 90));
    assert.ok(h.includes('--primary:#0d5c46;'), id);
    assert.ok(h.includes('<img class="speaker-photo" src="' + PHOTO + '"'), id);
  }
});
test('QR, badge, speaker, partner logo and photo placeholder appear only when they apply', () => {
  for (const [id, t] of Object.entries(KF)) {
    const noQr = t.render(mk({ qrUrl: '' }));
    assert.ok(!noQr.includes('<svg class="qr"') && !noQr.includes('QR kodu okut'), id + ' no QR');
    assert.ok(t.render(mk({})).includes('<svg class="qr"'), id);
    assert.ok(!t.render(mk({ badge: '' })).includes('kf-badge'), id + ' no badge');
    const noSp = t.render(mk({ speakerName: '', speakerTitle: '' }));
    assert.ok(!noSp.includes('class="speaker"') && !noSp.includes('Konuşmacı'), id + ' no speaker');
    const ph = t.render(mk({}));
    assert.ok(ph.includes('class="sp-ph"') && !ph.includes('speaker-photo'), id + ' placeholder when no photo');
    assert.ok(!ph.includes('partner-logo'), id);
    assert.ok(t.render(mk({}, { assets: { partnerLogo: LOGO } })).includes('<img class="partner-logo" src="' + LOGO + '"'), id + ' logo');
  }
});
test('two time rows both appear', () => {
  for (const [id, t] of Object.entries(KF)) {
    const h = t.render(mk({ slots: [{ label: 'Cumartesi', time: '19:00', timeTo: '21:00' }, { label: 'Pazar', time: '10:30' }] }));
    assert.ok(h.includes('19:00 – 21:00') && h.includes('10:30') && h.includes('Pazar'), id);
  }
});
test('every user text is escaped', () => {
  for (const [id, t] of Object.entries(KF)) {
    const h = t.render(mk({ title: '<script>x</script>', speakerName: '<b>N</b>', venue: '<i>V</i>', subtitle: '"><img onerror=1>', eyebrow: '<u>E</u>', badge: '<s>B</s>' }, { assets: { speakerPhoto: 'x"onerror="y', partnerLogo: 'z"onerror="w' } }));
    for (const bad of ['<script>', '<b>N', '<i>V', '<img onerror', '<u>E', '<s>B', 'onerror="y', 'onerror="w']) assert.ok(!h.includes(bad), id + ' leaked ' + bad);
    assert.ok(h.includes('&lt;script&gt;x&lt;/script&gt;'), id);
  }
});
test('no hard-coded colours except in the QR code and the painted scene', () => {
  for (const [id, t] of Object.entries(KF)) {
    const h = t.render(mk({}, { assets: { speakerPhoto: PHOTO } })).replace(/^<div class="poster [^"]*" style="[^"]*"/, '<div').replace(/<svg class="qr".*?<\/svg>/, '').replace(/<svg class="scene".*?<div class="grain"/, '');
    assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(h), id + ' ' + (h.match(/.{20}#[0-9a-fA-F]{3,6}\b.{10}/) || [''])[0]);
  }
});
test('title size classes and content density', () => {
  assert.equal(kfp.titleClass('a'.repeat(16)), 'tl-l'); assert.equal(kfp.titleClass('a'.repeat(17)), 'tl-m');
  assert.equal(kfp.titleClass('a'.repeat(30)), 'tl-m'); assert.equal(kfp.titleClass('a'.repeat(31)), 'tl-s');
  assert.equal(kfp.density(mk({ title: 'Kısa', script: '', subtitle: '', eyebrow: '', venueAddress: '', venue: 'Salon' })), 'd0');
  assert.equal(kfp.density(mk({ title: 'a'.repeat(60), subtitle: 'b'.repeat(80), eyebrow: 'c'.repeat(50), venue: 'd'.repeat(60), venueAddress: 'e'.repeat(80), speakerNote: 'f'.repeat(60), slots: [{ time: '1:00' }, { time: '2:00' }] })), 'd2');
  for (const t of Object.values(KF)) assert.ok(/ d2"/.test(t.render(mk({ title: 'a'.repeat(60), subtitle: 'b'.repeat(80), eyebrow: 'c'.repeat(50), venue: 'd'.repeat(60), venueAddress: 'e'.repeat(80), speakerNote: 'f'.repeat(60), slots: [{ time: '1:00' }, { time: '2:00' }] }))));
});
test('background photo layers only in the framed layout', () => {
  const s = mk({}, { bgPhotoUrl: PHOTO, bgDim: 0.6 });
  assert.ok(KF['kf-sade'].render(s).includes('class="bg-photo"'));
  assert.ok(!KF['kf-buyuk'].render(s).includes('bg-photo') && !KF['kf-kart'].render(s).includes('bg-photo'));
});
test('svg ids are unique per poster', () => {
  const ids = (h) => [...h.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  for (const t of Object.values(KF)) { const a = ids(t.render(mk({}))), b = ids(t.render(mk({}))); assert.equal(new Set(a).size, a.length); assert.ok(a.every((x) => !b.includes(x))); }
});

// ---- inceleme bulguları ----
test('speaker names and tags get size classes by length', () => {
  const nc = (n) => kfp.nameClass('a'.repeat(n));
  assert.deepEqual([nc(18), nc(19), nc(28), nc(29)], ['sn-l', 'sn-m', 'sn-m', 'sn-s']);
  const tc = (n) => kfp.tagClass('A'.repeat(n));
  assert.deepEqual([tc(10), tc(11), tc(14), tc(15), tc(20)], ['tg-l', 'tg-m', 'tg-m', 'tg-s', 'tg-s']);
  for (const [id, t] of Object.entries(KF)) {
    const h = t.render(mk({ speakerName: 'Muhammed Abdurrahman Yılmazoğlu', tag: 'GENÇLİK SEMİNERİ' }));
    assert.ok(/class="sp-name sn-s"/.test(h), id + ' name class'); assert.ok(/<span class="tg-s">GENÇLİK SEMİNERİ/.test(h), id + ' tag class');
  }
});
test('kf-kart keeps the name card and the info cards in one flow container', () => {
  const h = KF['kf-kart'].render(mk({}));
  assert.ok(/<div class="kart-lower"><div class="kart-name">[\s\S]*<div class="kart-cards">/.test(h));
  assert.ok(/<div class="kart-lower nosp"><div class="kart-cards">/.test(KF['kf-kart'].render(mk({ speakerName: '', speakerTitle: '' }))));
});
