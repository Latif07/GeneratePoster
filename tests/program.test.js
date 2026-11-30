const test = require('node:test');
const assert = require('node:assert');
const TY = require('../js/types.js');
require('../js/type-konferans.js');
const PG = require('../js/type-program.js');
const G = require('../js/templates/pg-parts.js');

const build = (id, over, assets) => { const v = { ...TY.defaultValues(id), date: '2026-06-05', ...over }; return TY.buildEventState(id, v, { assets: assets || {} }); };

test('on hazır program türü kayıtlı ve düzenlere bağlı', () => {
  assert.deepStrictEqual(PG.IDS, ['egitim', 'kahvalti', 'ksohbet', 'kapanis', 'cenaze', 'genclik', 'ev', 'okamp', 'gkamp', 'hgece']);
  for (const id of PG.IDS) { assert.strictEqual(TY.getType(id).group, 'program'); assert.ok(typeof TY.getType(id).build === 'function'); }
  const kart = require('../js/templates/pg-kart.js'), serit = require('../js/templates/pg-serit.js');
  assert.deepStrictEqual(kart.types, PG.IDS); assert.deepStrictEqual(serit.types, PG.IDS);
});
test('her tür varsayılanlarıyla geçerli durum üretir ve şablon çizer', () => {
  for (const id of PG.IDS) {
    const r = build(id, id.endsWith('kamp') ? { dateEnd: '2026-06-07' } : {});
    assert.ok(r.ok, id + ' ' + (r.errors || []).join());
    for (const t of ['../js/templates/pg-kart.js', '../js/templates/pg-serit.js']) assert.match(require(t).render(r.state), /class="poster tpl-pg/);
  }
});
test('kamplarda tarih aralığı kartı', () => {
  const r = build('gkamp', { dateEnd: '2026-06-07' });
  assert.strictEqual(r.state.cards[0].value, '5–7 Haziran');
  assert.strictEqual(r.state.cards[0].sub, 'Cuma – Pazar');
  assert.ok(!build('gkamp', { dateEnd: '2026-06-01' }).ok);
});
test('gerekli alanlar: başlık, tarih; saat doğrulanır', () => {
  assert.ok(!build('kahvalti', { baslik: '  ' }).ok);
  assert.ok(!build('kahvalti', { date: '' }).ok);
  const bad = build('kahvalti', { saat: '25:99' });
  assert.ok(!bad.ok); assert.match(bad.errors.join(), /Saat geçersiz/);
  assert.ok(build('ev', { date: '' }).ok, 'ev sohbetinde tarih yok');
});
test('kolaj: fotoğraf yoksa kahraman gizlenir, varsa yuvalara dolar', () => {
  assert.strictEqual(build('kapanis').state.hero.kind, 'none');
  const r = build('kapanis', {}, { f1: 'data:a', f2: 'data:b', f3: 'data:c' });
  assert.strictEqual(r.state.hero.kind, 'trio');
  assert.deepStrictEqual(r.state.hero.photos, ['data:a', 'data:b', 'data:c']);
  const html = G.hero(r.state);
  assert.strictEqual((html.match(/<img/g) || []).length, 3);
  const d = build('genclik', { t1: 'MAÇ', t2: 'NAMAZ' }, { f1: 'data:a' });
  assert.strictEqual(d.state.hero.kind, 'diag2'); assert.deepStrictEqual(d.state.hero.labels, ['MAÇ', 'NAMAZ']);
  assert.match(G.hero(d.state), /ph-empty/);
});
test('eğitime kayıt: dersler en fazla 6, başlık en fazla 3 satır, HTML kaçırılır', () => {
  const r = build('egitim', { dersler: Array.from({ length: 9 }, (_, i) => 'Ders ' + i).join('\n'), baslik: 'a\nb\nc\nd', bant: '<b>x</b>' });
  assert.strictEqual(r.state.lessons.length, 6);
  assert.strictEqual(r.state.title.split('\n').length, 3);
  const html = require('../js/templates/pg-kart.js').render(r.state);
  assert.ok(!html.includes('<b>x</b>'));
});
test('QR bağlantısı çok uzunsa hata; kısaysa QR çıkar', () => {
  assert.ok(!build('ev', { qrUrl: 'x'.repeat(201) }).ok);
  assert.match(G.body(build('ev', { qrUrl: 'https://a.b' }).state, true), /pg-qr/);
});
test('yoğunluk sınıfı içerik arttıkça sıkılaşır', () => {
  const light = G.density(build('ev', { alinti: '', cta: '' }).state);
  const heavy = G.density(build('egitim', { qrUrl: 'https://a.b', baslik: 'a\nb\nc' }, { foto: 'x' }).state);
  assert.ok(['dx', 'd0'].includes(light) || light.startsWith('d'));
  assert.notStrictEqual(heavy, 'dx');
});
