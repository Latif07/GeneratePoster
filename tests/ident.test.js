const test = require('node:test');
const assert = require('node:assert');
const ID = require('../js/ident.js');

test('varsayılan kimlik: Enfield Şubesi bloğu, 2 satırlı sol metin', () => {
  assert.match(ID.lockupHtml(null), /ENFIELD ŞUBESİ/);
  assert.strictEqual(ID.lockupHtml({ teskilat: 'merkez' }), null);
  assert.strictEqual(ID.orgName(null), 'ICMG ENFIELD ŞUBESİ');
  assert.strictEqual(ID.orgName({ teskilat: 'merkez' }), 'ICMG ENFIELD EĞİTİM MERKEZİ');
  assert.deepStrictEqual(ID.footLines(null), ['Islamic Community Millî Görüş', 'www.icmg.org.uk']);
});
test('bozuk kimlik varsayılana düşer, alanlar kırpılır', () => {
  const v = ID.validateIdent({ teskilat: 'x', birim: 'a'.repeat(99), web: 5 });
  assert.strictEqual(v.teskilat, 'sube');
  assert.strictEqual(v.birim.length, 30);
  assert.strictEqual(v.web, 'www.icmg.org.uk');
});
test('teşkilat ve birim lockup üretir, HTML kaçırılır', () => {
  const h = ID.lockupHtml({ teskilat: 'kadin', birim: '<b>Eğitim</b>' });
  assert.match(h, /ENFIELD ŞUBESİ/);
  assert.match(h, /KADINLAR KOLLARI/);
  assert.match(h, /logo-kadin\.png/);
  assert.ok(!h.includes('<b>Eğitim</b>'));
  assert.match(ID.lockupHtml({ teskilat: 'merkez', birim: 'İrşad' }), /logo-sube\.png/);
});
test('sosyal medya ve e-posta tek satırda birleşir', () => {
  const l = ID.footLines({ web: 'icmg.org.uk', social: '@icmg', email: 'a@b.c' });
  assert.deepStrictEqual(l, ['Islamic Community Millî Görüş', 'icmg.org.uk', '@icmg · a@b.c']);
  assert.match(ID.footTextHtml({ social: '@x' }), /class="foot-left l3"/);
});
test('şube adı değiştirilebilir (Edmonton), boşsa Enfield', () => {
  assert.match(ID.lockupHtml({ sube: 'Edmonton' }), /EDMONTON ŞUBESİ/);
  assert.strictEqual(ID.orgName({ sube: 'Edmonton' }), 'ICMG EDMONTON ŞUBESİ');
  assert.strictEqual(ID.orgName({ sube: 'Enfield' }), 'ICMG ENFIELD ŞUBESİ');
  assert.strictEqual(ID.validateIdent({ sube: '   ' }).sube, 'Enfield');
  assert.match(ID.lockupHtml({ sube: '<i>x</i>' }), /&lt;I&gt;X&lt;\/I&gt;/);
});

test('the logo band is on unless it was explicitly switched off', () => {
  const ID = require('../js/ident.js');
  const parts = require('../js/templates/parts.js');
  assert.equal(ID.validateIdent(null).band, true);
  assert.equal(ID.validateIdent({ band: 'no' }).band, true);
  assert.equal(ID.validateIdent({ band: false }).band, false);
  assert.ok(parts.footerStrip().startsWith('<div class="footer-strip'));
  const off = parts.footerStrip('data:image/png;base64,AA', { ident: { band: false }, address: '<b>x</b>, N18' });
  assert.equal(off, '<div class="band-off has-addr"><span>&lt;b&gt;x&lt;/b&gt;</span><span>N18</span></div>');
  assert.equal(parts.footerStrip(null, { ident: { band: false } }), '<div class="band-off"></div>');
});
