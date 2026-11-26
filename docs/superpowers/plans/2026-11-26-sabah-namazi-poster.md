# Sabah Namazı Poster Üretici Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tek sayfalık, sunucusuz bir site: saat/tarih girilir, ayet/hadis ve tasarım seçilir, poster PNG olarak iner.

**Architecture:** Vanilla HTML/CSS/JS, build adımı yok. Saf mantık (`format`, `content`, `state`) Node'da test edilir; şablonlar `render(state) -> HTML string` döndürür ve sabit boyutlu (1414×2000 veya 1500×2000) bir `div` içine basılır; önizleme CSS `transform: scale` ile küçültülür, indirme `html-to-image` ile tam boyutta yapılır.

**Tech Stack:** HTML/CSS/JS (klasik `<script>`, `file://` ile de açılsın diye ES module yok), `node --test` (testler), `html-to-image@1.11.11` (vendor'lanır), yerel yazı tipleri (Playfair Display, Montserrat, Amiri, bir el yazısı fontu), Playwright (görsel/e2e doğrulama, ortamda hazır).

**Spec:** `/home/user/sabah-namazi-poster/docs/design.md`

## Global Constraints

- Çıktı yalnızca PNG; A4 şablonlar 1414×2000, 3:4 şablonlar 1500×2000 piksel. "2× baskı" kutusu işaretliyse pixelRatio 2.
- Sunucu, veritabanı, hesap, PDF yok. Tüm kaynaklar (font, kütüphane) siteyle paketlenir; çalışma anında dış ağ isteği yok.
- Tüm kullanıcı arayüzü ve poster metinleri Türkçe. Büyük harfe çevirme `toLocaleUpperCase('tr-TR')` ile (İ/ı doğru).
- Saat biçimi şablona bağlı: `06:45` (colon) veya `06.10` (dot); form tek biçim (`HH:MM` veya `H.MM`) kabul eder.
- Kullanıcı girdisi HTML'e her zaman `escapeHtml` ile girer.
- Dosya adı: `sabah-namazi-YYYY-MM-DD.png`.
- Palet: krem `#f7f2e8`, koyu yeşil `#0d5c46`, altın `#c9a24a`, bakır `#a8714f`, koyu metin `#12302a` (örnek posterlerden).
- Her JS dosyası "UMD-lite": sonunda `if (typeof module !== 'undefined') module.exports = X; else (window.Poster = window.Poster || {}).X = X;`
- Ayet/hadis içeriği yayından önce kullanıcı/hoca tarafından kontrol edilecek; `data` dosyasında `verified: false` bayrağı taşır.
- Tüm işler `/home/user/sabah-namazi-poster/` altında.

## Review Focus

1. Çok uzun hadis veya 2–3 öğe seçimi taşmasın: metin uzunluğuna göre `len-s|len-m|len-l` sınıfıyla yazı küçülür (Task 2, 4).
2. Geçersiz/boş saat (`7:5`, `25:99`, boş) ve boş tarih: hata mesajı, indirme kapalı (Task 1, 6).
3. Özel karakterler (`<script>`, `&`, tırnak, `İ`/`ı`) konuk adında/adreste bozulmadan, kaçışlı basılsın (Task 1, 5).
4. Hiç ayet/hadis seçilmemişse poster yine çizilsin (alan gizlenir), ayetli şablonda ayet yoksa Arapça blok çıkmasın (Task 4, 6).
5. Konuklu şablonda fotoğraf yoksa yer tutucu siluet; telefon fotoğrafı (12MP+) 1200px'e küçültülsün; resim olmayan dosya reddedilsin (Task 5).

---

### Task 1: İskelet ve biçim yardımcıları

**Files:**
- Create: `js/format.js`, `tests/format.test.js`, `package.json` (`"scripts": {"test": "node --test tests/"}`), `.gitignore`
- Run once: `git init`

**Interfaces:**
- Produces (`Poster.format`): 
  - `formatTime(input: string, style: 'colon'|'dot'): string | null` — kabul: `^(\d{1,2})[:.](\d{2})$`, saat 0–23, dakika 0–59; çıktı sıfır dolgulu (`06:45`/`06.10`); geçersizse `null`.
  - `dateParts(iso: string): {dayName, dayUpper, dateUpper} | null` — `2026-10-25` → `{dayName:'Pazar', dayUpper:'PAZAR', dateUpper:'25 EKİM 2026'}`; UTC ile hesaplanır (saat dilimi kayması yok); geçersizse `null`.
  - `fileNameFor(iso: string): string` → `sabah-namazi-2026-10-25.png`.
  - `escapeHtml(s: string): string` (`& < > " '`).
  - `lengthClass(text: string): 'len-s'|'len-m'|'len-l'` — ≤110 karakter `len-l` (büyük yazı), ≤200 `len-m`, üstü `len-s`.

- [ ] **Step 1: Write the failing tests** in `tests/format.test.js`: `formatTime('6:45','colon') === '06:45'`; `formatTime('06.10','dot') === '06.10'`; `formatTime('6.5','colon') === null`; `formatTime('25:00','colon') === null`; `formatTime('', 'dot') === null`; `dateParts('2026-10-25').dayUpper === 'PAZAR'` ve `.dateUpper === '25 EKİM 2026'`; `dateParts('2026-02-30') === null`; `escapeHtml('<b>"A&B"</b>') === '&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;'`; `lengthClass` üç sınır için.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL (modül yok).
- [ ] **Step 3: Implement** `js/format.js` yukarıdaki imzalarla (gün/ay adları Türkçe sabit dizi, `Date.UTC` ile).
- [ ] **Step 4: Run** `npm test` — Expected: tüm testler PASS.
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: format helpers"`

### Task 2: Ayet/hadis verisi ve filtre

**Files:**
- Create: `js/content.js`, `tests/content.test.js`

**Interfaces:**
- Consumes: —
- Produces (`Poster.content`):
  - `CONTENT: Array<{id: string, type: 'ayet'|'hadis', tr: string, ar?: string, source: string, verified: boolean}>`; başlangıçta ≥ 12 kayıt: örneklerdeki 3 metin (İsrâ 78; "İnsanlar yatsı ve sabah…" Buhârî-Müslim; "Sabah namazını kılan… himayesindedir" Müslim; "Karanlıklarda mescitlere… müjdele" Ebû Dâvûd/Tirmizî) + sabah namazı konulu diğer güvenilir ayet/hadisler (ör. Bakara 238, Hûd 114, Tâhâ 130, Kâf 39 ile "sabah namazını cemaatle kılan bütün geceyi ibadetle geçirmiş gibidir" Müslim vb.). Metinleri Diyanet meali/hadis kaynaklarıyla birebir kontrol et; emin olunmayan kayıt eklenmez. Hepsi `verified:false`.
  - `filterContent(list, {query?: string, type?: 'ayet'|'hadis'}): Array` — `query` tr-TR küçük harfe çevrilip `tr`+`source` içinde aranır; boş query hepsini döndürür.
  - `mergeCustom(base: Array, custom: Array): Array` — id çakışmasında custom kazanır.

- [ ] **Step 1: Write failing tests:** kayıtlar için `id` benzersiz; her kayıtta `tr` ve `source` dolu; `type==='ayet'` olanların hepsinde `ar` dolu; `filterContent(CONTENT,{query:'ŞAHİTLİDİR'})` İsrâ 78'i bulur; `{type:'hadis'}` yalnız hadis döndürür; `{query:'zzzz'}` boş dizi; `mergeCustom` çakışmada custom'u tutar.
- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement** `js/content.js`.
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat: content list and filter`

### Task 3: Varlıklar (font, logo, çizimler, kütüphane)

**Files:**
- Create: `assets/fonts/*` (woff2), `assets/logo-icmg-egitim-merkezi.png`, `assets/logo-icmg-subesi.png`, `assets/icmg-wordmark.png`, `assets/arch-mosque.svg`, `assets/star-pattern.svg`, `vendor/html-to-image.min.js`, `css/fonts.css`

**Interfaces:**
- Produces: CSS aileleri `PlayfairDisplay` (700, 700 italic), `Montserrat` (500, 700, 800), `Amiri` (400, 700), `Script` (el yazısı; "Buluşması" yazısına en yakın serbest font: Pinyon Script/Allura'dan görsel olarak yakın olanı seç); dosya yolları yukarıdaki gibi; `vendor/html-to-image.min.js` `window.htmlToImage.toBlob` sağlar.

- [ ] **Step 1:** Fontları `@fontsource/*` npm paketlerinden (Google Fonts'a ağ erişimi yoksa) woff2 olarak `assets/fonts/` içine kopyala, `css/fonts.css` içinde `@font-face` ile tanımla; Türkçe (latin-ext) ve Arapça alt kümelerini dahil et.
- [ ] **Step 2:** `npm pack html-to-image@1.11.11`, `dist/html-to-image.js`'i `vendor/html-to-image.min.js` olarak koy.
- [ ] **Step 3:** Logoları `/root/.claude/uploads/5f30d387-8d58-50c1-8e48-cf1167ad0340/` içindeki örneklerden (`8a9e03dc-image.png` alt şeridi; `39e0266d-image.png` "ENFIELD ŞUBESİ | ICMG" şeridi) Python Pillow ile kırp, arka planı krem/beyazdan şeffafa çevir, `assets/` altına kaydet. Not: çözünürlük sınırlı; kullanıcıdan daha net dosya istenecek (README'ye yaz).
- [ ] **Step 4:** `arch-mosque.svg` (sivri kemer içinde yeşil gece, hilal, minareler, kubbe; örnek 3/4'e benzer) ve `star-pattern.svg` (çok hafif sekiz köşeli yıldız deseni) elle çiz.
- [ ] **Step 5: Verify:** Playwright ile küçük bir sınama sayfası aç; her font ailesinin yüklendiğini (`document.fonts.check`) ve görsellerin `naturalWidth > 0` olduğunu doğrula. Expected: hepsi true.
- [ ] **Step 6: Commit** `feat: bundled fonts, logos, illustrations`

### Task 4: Şablon sistemi + iki A4 şablon (sade, ayetli)

**Files:**
- Create: `js/state.js`, `js/templates/registry.js`, `js/templates/sade.js`, `js/templates/ayetli.js`, `css/posters.css`, `tests/templates.test.js`

**Interfaces:**
- Consumes: `format.*` (Task 1), `CONTENT` item şekli (Task 2).
- Produces:
  - `Poster.buildState(form): {ok:true, state: PosterState} | {ok:false, errors: string[]}` (`js/state.js`); `form = {date: string, time: string, itemIds: string[], guestName?: string, guestPhotoUrl?: string, address?: string}`; `PosterState = {dayName, dayUpper, dateUpper, timeColon, timeDot, items: ContentItem[], guestName: string, guestPhotoUrl: string|null, address: string}`; hatalar: boş/geçersiz saat, boş/geçersiz tarih (Türkçe mesaj). Bilinmeyen `itemIds` yok sayılır. `items` sırası `itemIds` sırasıdır, en fazla 2.
  - `Template = {id: string, name: string, size: {w: number, h: number}, guest: boolean, render(state: PosterState): string}`; `Poster.templates: Template[]` (şablon dosyaları yükleyince kendini ekler); `Poster.getTemplate(id): Template | undefined`.
  - `sade`: 1414×2000, "CEMAATLE / {Gün} Sabah Namazı / {timeColon} / NAMAZ • ZİKİR • DUA • İKRAM", yeşil kutuda ilk öğenin `tr` + kaynağı, "TÜM CEMAATİMİZ DAVETLİDİR", altta logo şeridi. Kutu metni `lengthClass` sınıfını alır.
  - `ayetli`: 1414×2000, başlık "Sabah Namazı" (gün yok), `timeColon`, yeşil kutuda **ayet varsa** Arapça (altın) + meal + kaynak, altta ikinci öğe (hadis) italik. Ayet seçilmemişse kutuda ilk öğe düz gösterilir, Arapça blok çıkmaz.

- [ ] **Step 1: Write failing tests** (`tests/templates.test.js`): `buildState({date:'2026-10-25',time:'6.10',itemIds:[]})` → `ok:true`, `timeColon==='06:10'`, `timeDot==='06.10'`; `buildState({date:'',time:'7:5',itemIds:[]})` → `ok:false` ve 2 hata; `sade.render(state)` çıktısı `'PAZAR'`/`'Pazar Sabah Namazı'` ve `'06:10'` içerir; `<script>` içeren `address`/`guestName` çıktıda `&lt;script&gt;` olur; öğe yoksa `render` hata vermez ve `class="quote"` içermez; İsrâ 78 seçiliyken `ayetli.render` Arapça metni içerir, hiç ayet yokken `class="ar"` içermez; çok uzun metinde (300 karakter) `len-s` bulunur.
- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement** `state.js`, `registry.js`, iki şablon ve `css/posters.css` (poster kökü `.poster.tpl-<id>` ile kapsamlanır; `len-*` sınıfları yazı boyutunu belirler; Global Constraints paleti).
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Visual check:** Playwright ile her şablonu örnek posterle aynı veriyle çizip ekran görüntüsü al (`/tmp/claude-0/.../scratchpad/`), kullanıcının örnekleriyle yan yana karşılaştır; hizalama/boşluk farklarını düzelt.
- [ ] **Step 6: Commit** `feat: template system with sade and ayetli`

### Task 5: Cami silüetli şablonlar (2) ve özel konuklu şablon + fotoğraf yükleme

**Files:**
- Create: `js/templates/siluet-serit.js`, `js/templates/siluet-hap.js`, `js/templates/konuklu.js`, `js/photo.js`
- Modify: `css/posters.css`, `tests/templates.test.js`

**Interfaces:**
- Consumes: `Template`, `PosterState` (Task 4); `assets/arch-mosque.svg`, `star-pattern.svg`, `logo-icmg-subesi.png` (Task 3).
- Produces:
  - `siluet-serit` (1500×2000): "Bismillah (Arapça) / ICMG ENFIELD EĞİTİM MERKEZİ / Sabah Namazı *Buluşması* / {dateUpper} · {dayUpper} hap / kemer çizimi / NAMAZ · ZİKİR · DUA · İKRAM / hadis / alt yeşil şerit: SAAT {timeDot} | merkez adı + `state.address`".
  - `siluet-hap` (1500×2000): aynı, ama saat+gün/tarih üstteki hapta (`PAZAR 25 EKİM 2026 | SAAT {timeDot}`), alt şeritte logo + adres + web adresi.
  - `konuklu` (`guest: true`, 1500×2000): yeşil zemin, krem kemer üstünde başlık, yuvarlak fotoğraf (`state.guestPhotoUrl`; yoksa yer tutucu siluet), "ÖZEL KONUĞUMUZ / {guestName}", hadis, altın alt şerit `SAAT {timeDot}` + adres. `guestName` boşsa "ÖZEL KONUĞUMUZ" bloğu çıkmaz.
  - `Poster.photo.downscaleImage(file: File, maxSide?: number = 1200): Promise<string>` — dataURL (JPEG 0.9) döndürür; `file.type` `image/` ile başlamıyorsa `Error('Lütfen bir resim dosyası seçin')` ile reddeder. Tarayıcıya özel; EXIF yönünü `createImageBitmap(file, {imageOrientation:'from-image'})` ile uygular.

- [ ] **Step 1: Write failing tests:** `siluet-serit.render` `'SAAT'`, `'06.10'`, `state.address` içerir; `siluet-hap.render` hapta hem `'PAZAR'` hem `'06.10'` içerir; `konuklu.render` `guestName` kaçışlıdır (`<b>` → `&lt;b&gt;`); `guestPhotoUrl:null` iken `<img` yerine `class="guest-placeholder"` çıkar; `guestName:''` iken `'ÖZEL KONUĞUMUZ'` çıkmaz.
- [ ] **Step 2: Run** `npm test` — FAIL.
- [ ] **Step 3: Implement** üç şablon ve CSS.
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Implement `downscaleImage`** (canvas ile en uzun kenar `maxSide`) ve Playwright ile doğrula: 4000×3000 sentetik JPEG → çıktı 1200×900; `text/plain` dosya → reddedilir. Expected: ikisi de beklendiği gibi.
- [ ] **Step 6: Visual check** örnek 3, 4, 5 ile yan yana; düzelt.
- [ ] **Step 7: Commit** `feat: arch templates, guest template, photo upload`

### Task 6: Uygulama arayüzü ve PNG dışa aktarma

**Files:**
- Create: `index.html`, `css/app.css`, `js/app.js`, `js/export.js`, `tests/e2e.mjs`
- Modify: —

**Interfaces:**
- Consumes: `Poster.templates`, `Poster.getTemplate`, `Poster.buildState`, `Poster.content.{CONTENT,filterContent,mergeCustom}`, `Poster.photo.downscaleImage`, `format.fileNameFor`, `window.htmlToImage.toBlob`.
- Produces: `Poster.exportPng(node: HTMLElement, opts: {width: number, height: number, pixelRatio: 1|2}): Promise<Blob>` (`js/export.js`); sayfa öğeleri: tarih `<input type="date" id="date">` (varsayılan: bir sonraki Pazar), saat `<input id="time">`, şablon seçici (küçük canlı önizleme kartları), ayet/hadis listesi (arama kutusu + tür filtresi + en fazla 2 onay kutusu), "Özel konuk" bölümü (`#guestName`, `#guestPhoto` — yalnızca `guest:true` şablon seçiliyken görünür), `#address` (varsayılan "197–205 High Street, Ponders End, EN3 4DZ"), "Kendi metnini ekle" formu (tr, ar, kaynak, tür → `localStorage` `poster.custom` içinde, hata olursa sessizce bellekte kalır), `#hq` "2× baskı" kutusu, `#download` düğmesi.

- [ ] **Step 1: Write the e2e test** `tests/e2e.mjs` (Playwright, `python3 -m http.server` ile servis edilen klasör): sayfa açılır, `#time` = `06:45`, bir hadis seçilir, `sade` şablonu seçilir; `#download` tıklanınca bir indirme gelir, dosya adı `sabah-namazi-<tarih>.png`, PNG boyutu 1414×2000; `#hq` açıkken 2828×4000; `#time` = `7:5` iken `#download` devre dışı ve hata metni görünür; konuklu şablonda `<script>` içeren isim poster DOM'unda metin olarak görünür (çalışmaz).
- [ ] **Step 2: Run** `node tests/e2e.mjs` — Expected: FAIL (sayfa yok).
- [ ] **Step 3: Implement** `index.html`, `app.js` (form → `buildState` → seçili şablonun `render` çıktısını `#stage` içine bas; önizleme `transform: scale(containerWidth / size.w)`), `export.js` (poster düğümünü ölçeksiz klon üzerinden dışa aktar; fontlar yüklenene kadar `document.fonts.ready` bekle), indirme `<a download>` ile.
- [ ] **Step 4: Run** `node tests/e2e.mjs` — Expected: PASS; ardından 390px genişlikte (telefon) ekran görüntüsü alıp formun taşmadığını kontrol et.
- [ ] **Step 5: Commit** `feat: app UI and PNG export`

### Task 7: Kullanım notu ve son kontrol

**Files:**
- Create: `README.md` (Türkçe)

- [ ] **Step 1:** README: nasıl açılır (`index.html` çift tıkla ya da GitHub Pages), haftalık kullanım adımları, yeni şablon ekleme (3 satır), ayet/hadis ekleme, "içerik kontrol edilmedi" uyarısı ve `verified` bayrağı, logo yenileme isteği.
- [ ] **Step 2:** `npm test && node tests/e2e.mjs` — Expected: hepsi PASS. Beş şablonun PNG çıktısını örneklerle yan yana gösteren bir kontrol sayfası üret, kullanıcıya göster.
- [ ] **Step 3: Commit** `docs: usage readme`
