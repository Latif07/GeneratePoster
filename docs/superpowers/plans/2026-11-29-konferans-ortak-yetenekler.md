# Konferans + Ortak Yetenekler Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native, kullanıcı onayıyla). Adımlar onay kutusu sözdizimi kullanır.

**Goal:** QR kod, simge kütüphanesi, fotoğraf/logo alanları ve tür kayıt sistemi; bunların üstünde 3 tasarımlı Konferans türü.
**Architecture:** `js/qr.js` + `js/icons.js` (saf, testli); `Poster.types.register` ile tür dosyaları; şemadan üretilen form yeni `photo`/`image` alan türlerini destekler; şablonlar mevcut `render(state)` sözleşmesi.
**Tech Stack:** Mevcut + `qrcode-generator@2.0.4` (vendor). Test: `node --test`, Playwright, `jsqr` (yalnızca geliştirme testi için geçici dizinde).
**Spec:** `/home/user/sabah-namazi-poster/docs/superpowers/specs/2026-11-29-konferans-ortak-yetenekler-design.md`

## Global Constraints
- Derleme yok, klasik `<script>`, UMD-lite, `file://` çalışmalı, Türkçe arayüz, kullanıcı girdisi `escapeHtml`.
- Mevcut akışlar değişmez: `node tests/golden.mjs check` (15) ve eski 4 türün testleri her görevde geçer.
- QR her zaman siyah modül + beyaz zemin + 4 modül sessiz bölge; temadan renk almaz; link ≤200 karakter.
- Fotoğraflar oturumluktur, `localStorage`'a yazılmaz; fotoğraf 1200 px, logo 600 px'e küçülür; logo (PNG/SVG) şeffaflığını korur.
- Yeni şablonlar tema değişkenlerini kullanır (sabit hex yok; QR ve logo yüzeyleri hariç), `rootStyle` ile basılır, SVG kimlikleri `P.uid()`.
- Sınırlar: başlık 60, alt başlık 40, açıklama 80, seri adı 50, etiket 20, mekân 60, adres 80, QR notu 40, rozet 24, unvan 24, ad 40, konuşmacı notu 60.
- Dosya adı `konferans-YYYY-MM-DD.png`; boyut 1414×2000.

## Review Focus
1. Çok uzun başlık/ad/mekân, 2 saat satırı, QR + rozet + ek logo hep birlikte: hiçbir tasarımda taşma/örtüşme yok (Task 5 düzen testi, tüm temalar).
2. QR gerçekten taranıyor: URL, Türkçe karakterli metin, 200 karakter sınırı; boş/çok uzun/bozuk link güvenli (Task 1).
3. Konuşmacı fotoğrafı yok / çok geniş / çok uzun; logo şeffaf PNG; resim olmayan dosya reddedilir (Task 3, 5).
4. Başlık, ad, mekân, not alanlarında `<`, `&`, tırnak: her yerde düz metin (Task 3, 4).
5. Kayıtlı (bozuk) `poster.events` içinde konferans girdisi: uygulama açılır (Task 5).

### Task 1: QR kod (`js/qr.js`)
**Files:** Create `vendor/qrcode.js`, `js/qr.js`, `tests/qr.test.js`, `tests/qr.e2e.mjs`.
**Interfaces — Produces (`Poster.qr`):** `qrSvg(text: string, opts?: {quiet?: number}): string | null` → `<svg class="qr" viewBox="0 0 N N" shape-rendering="crispEdges">` beyaz zemin `<rect>` + tek `<path>` (siyah modüller); boş/yalnız boşluk metin → `null`; 200 karakterden uzun → `null`; hata düzeltme `M`; `quiet` varsayılan 4. `maxLength = 200`.
- [ ] Step 1 (RED): unit testler: `qrSvg('')===null`, `qrSvg('   ')===null`, 201 karakter → `null`, 200 karakter → string; çıktı `<svg class="qr"` ile başlar, `viewBox="0 0 ` içerir, `fill="#000"` ve `fill="#fff"` var, kaçış gerektiren hex yok (`var(`/tema değişkeni yok); aynı girdi aynı çıktı; farklı girdi farklı yol; Türkçe metin (`'çğıöşü İ'`) hata atmaz. `npm test` FAIL.
- [ ] Step 2: `npm i qrcode-generator@2.0.4` geçici dizinde, `dist/qrcode.js`'i `vendor/qrcode.js` olarak kopyala; `js/qr.js` yaz (UTF-8 için kütüphanenin UTF8 modunu kullan). `npm test` PASS.
- [ ] Step 3 (e2e): `tests/qr.e2e.mjs`: sayfada `qrSvg` çıktısını canvas'a çizip `jsqr` ile çöz; `https://education.icmg.org.uk/kayit?x=1` ve `Köklerinden Kopmadan çğıöşü` aynen çıkmalı (jsqr'ı geçici dizinden `addScriptTag` ile yükle). PASS.
- [ ] Step 4: commit `feat: offline QR code`.

### Task 2: Simge kütüphanesi (`js/icons.js`)
**Files:** Create `js/icons.js`, `tests/icons.test.js`.
**Interfaces — Produces (`Poster.icons`):** `ICON_IDS: string[]` (≥ 20: `takvim, saat, konum, telefon, eposta, web, mikrofon, kisiler, kitap, kuran, yemek, cay, tatli, cocuk, top, mangal, kalp, yildiz, hilal, cami, hediye, muzik`), `ICON_LABELS: Record<id,string>` (Türkçe ad), `iconSvg(id: string, cls?: string): string` → `<svg class="ic [cls]" viewBox="0 0 24 24" ...>` çizgi simge, `stroke:currentColor` (renk CSS'ten), bilinmeyen kimlik → `''`.
- [ ] Step 1 (RED): her `ICON_IDS` için `iconSvg` `<svg class="ic`, `viewBox="0 0 24 24"` içerir, sabit hex içermez, `ICON_LABELS` dolu, bilinmeyen kimlik `''`, `cls` eklenir. FAIL.
- [ ] Step 2: simgeleri çiz; PASS; bir kontrol sayfası (tüm simgeler ızgarada) üretip gözle kontrol et; commit `feat: icon library`.

### Task 3: Tür kaydı, fotoğraf/logo alanları ve Konferans türü
**Files:** Modify `js/types.js` (`register`, `build` kancası, `photo`/`image` alan türleri, `ctx.assets`), `js/photo.js` (`downscaleImage(file, max, {keepAlpha})`), Create `js/type-konferans.js`, `tests/konferans.test.js`; Modify `tests/types.test.js`.
**Interfaces:** `Poster.types.register(def: TypeDef & {build?: (values, ctx) => {ok, state}|{ok:false, errors}})` — mevcut `buildEventState(typeId, values, ctx)` tanımda `build` varsa onu çağırır; `ctx.assets: Record<string, string>` (oturumluk veri URL'leri). Konferans `TypeDef`: `id:'konferans', label:'Konferans', slug:'konferans', fields:[…]`; durum:
`KonferansState = {type:'konferans', eyebrow, tag, title, script, subtitle, speaker:{label,title,name,note,photoUrl|null}, dayName, dayUpper, dateUpper, slots:{label,timeColon,timeDot}[], venue, venueAddress, qrUrl, qrNote, badge, partnerLogoUrl|null, themeStyle, bgPhotoUrl, bgDim, address}`; `speaker` adı ve fotoğrafı yoksa `null`. Hatalar: `Lütfen geçerli bir tarih seçin.`, `Başlık gerekli.`, saat hataları mevcut mesajlarla (`Saat geçersiz (satır N). Örnek: 06:45`, `Saat gerekli (satır N).`, `En az bir saat girin.`). Alan türleri `photo` (`key: speakerPhoto`) ve `image` (`key: partnerLogo`) `ctx.assets`'ten okunur. `downscaleImage(file, 600, {keepAlpha:true})` PNG/SVG için `data:image/png` döndürür (JPEG değil).
- [ ] Step 1 (RED): `tests/konferans.test.js`: geçerli girdiyle durum alanları (başlık, alt başlık, `speaker.title/name`, `slots` 2 satır, `qrUrl`, `badge`); fotoğraf `ctx.assets.speakerPhoto` ile `speaker.photoUrl`; ad ve fotoğraf yoksa `speaker===null`; tüm sınırlar kırpılır; 6 hata mesajı tam metin; `<b>` korunur; QR notu varsayılanı; `register` ile `getType('konferans')` döner, eski 4 tür etkilenmez. `npm test` FAIL.
- [ ] Step 2: implement; `npm test` PASS. Step 3 (tarayıcı): `downscaleImage` şeffaf PNG testi (`tests/photo.e2e.mjs` genişletilir): 4000×3000 şeffaf PNG → 600 px, çıktı `data:image/png` ve köşe pikseli alfa 0. commit `feat: type registry, photo/logo fields, konferans type`.

### Task 4: Üç konferans tasarımı
**Files:** Create `js/templates/kf-buyuk.js`, `kf-kart.js`, `kf-sade.js`, `tests/kf-templates.test.js`; Modify `js/templates/parts.js` (`qrSvg`, `iconRow`), `css/posters.css`, `index.html`, `tests/preview.html`.
**Interfaces:** her şablon `{id, name, size:{w:1414,h:2000}, types:['konferans'], bgPhoto?: boolean, render(state)}`: `kf-buyuk` ("Büyük konuşmacı"), `kf-kart` ("Fotoğraf ve kartlar"), `kf-sade` ("Başlık odaklı", çerçeveli, `bgPhoto:true`). Ortak: tema `rootStyle`; seri adı üstte; etiket; başlık (`tl-l/m/s` boyut sınıfları, en çok 3 satır); `script`; açıklama; konuşmacı bloğu (fotoğraf yoksa baş harf dairesi/simge); tarih (takvim simgesi), saat satırları (saat simgesi), mekân + adres (konum simgesi); QR kutusu (`P.qrSvg`, not, yalnızca `qrUrl` varsa); rozet; alt logo şeridi (beyaz) + `partnerLogoUrl` varsa ek logo; yoğunluk sınıfı `d0/d1/d2`.
- [ ] Step 1 (RED): her şablon için: başlık/ad/tarih/saatler/mekân içerir; `<script>` kaçışlı; QR yalnız `qrUrl` ile; rozet yalnız doluyken; konuşmacı yokken blok yok; ek logo `<img class="partner-logo"`; `rootStyle`; benzersiz SVG kimlikleri; boyut sınıfları. FAIL.
- [ ] Step 2: implement + CSS; `npm test && node tests/golden.mjs check` PASS. Step 3: görsel kontrol (3 tasarım × 2 tema, fotoğraflı/fotoğrafsız); düzelt. commit `feat: three conference layouts`.

### Task 5: Arayüz, düzen testi, belge, inceleme
**Files:** Modify `js/app.js`, `index.html`, `css/app.css`, `README.md`; Create `tests/kf.e2e.mjs`, `tests/kf-layout.e2e.mjs`.
- [ ] Step 1 (RED, `tests/kf.e2e.mjs`, http+file): tür düğmesi "Konferans"; form alanları (başlık, konuşmacı, fotoğraf girişi, QR, rozet, logo); 3 tasarım kartı; boş başlık → hata + indirme kapalı; doldurunca indirme `konferans-<tarih>.png` 1414×2000; fotoğraf yükleme önizlemede görünür; resim olmayan dosya Türkçe hata; logo yükleme (şeffaf PNG) önizlemede; QR linki girilince önizlemede QR; tür değiştirip dönünce metinler korunur (fotoğraflar oturumluk); tema uygulanır; bozuk `poster.events` ile açılır; 390 px'te taşma yok. FAIL.
- [ ] Step 2: implement (`photo`/`image` alan türleri formda dosya girişi + "kaldır", `eventAssets` oturum nesnesi, `ctx.assets`). PASS.
- [ ] Step 3 (`tests/kf-layout.e2e.mjs`): 3 tasarım × uç içerikler (kısa / orta / en uzun, 2 saat satırı, QR+rozet+logo+fotoğraf; başlık 15/24/60 karakter) × 8 tema × ölçek {1,1.05}: taşma/örtüşme yok; mutasyon denemesi.
- [ ] Step 4: README "Konferans" bölümü + önizleme görüntüsü; tüm test seti; bağımsız inceleme; Önemli bulgular tek turda; push.
