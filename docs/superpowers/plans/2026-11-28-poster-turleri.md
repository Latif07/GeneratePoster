# Poster Türleri Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native, chosen by the user's "Başla"). Steps use checkbox syntax.

**Goal:** Üstte poster türü seçimi (Sabah namazı, Bayram namazı, Bayramlaşma, Kermes, Ekstra etkinlik); türe özel form, 1–3 saat/yer satırı, 3 genel etkinlik tasarımı, mevcut görünüm sistemiyle PNG çıktı.

**Architecture:** `js/types.js` tür tanımları + alan şeması + saf `buildEventState`; şablonlar `types` alanıyla türlere bağlanır; `parts.js` motif/saat-bloğu yardımcıları; arayüz formu şemadan üretir. Sabah akışı değişmez.

**Tech Stack:** Mevcut (vanilla JS, UMD-lite, `node --test`, Playwright). Yeni bağımlılık yok.

**Spec:** `/home/user/sabah-namazi-poster/docs/superpowers/specs/2026-11-28-poster-turleri-design.md`

## Global Constraints
- Derleme yok, klasik `<script>`, UMD-lite, `file://` çalışmalı, Türkçe arayüz, kullanıcı girdisi her yerde `escapeHtml`.
- Sabah namazı akışı ve 5 tasarımı değişmez: `node tests/golden.mjs check` her görevde geçmeli.
- Yeni şablonlar tema değişkenlerini kullanır (sabit hex yok; logo yüzeyleri hariç), `rootStyle` ile basılır, satır içi SVG kimlikleri `P.uid()` ile benzersiz.
- Saat/yer satırı sayısı 1–3; saat biçimi `formatTime` (06:45, 6.10, 0645, 6,45); kermes/etkinlikte saat aralığı (`timeTo`).
- Sınırlar (Task 5'te daraltıldı, düzen testi sonucu): başlık ≤40, vurgu kelimesi ≤24, tebrik ≤50, yarar ≤40, açıklama ≤200, yer ≤40, etiket ≤20, not satırı ≤40 (en fazla 8 satır; bayramlaşmada 4). İçerik yoğunluğuna göre yazılar küçülür (d0/d1/d2).
- Dosya adı: `<slug>-YYYY-MM-DD.png` (`sabah-namazi`, `bayram-namazi`, `bayramlasma`, `kermes`, `etkinlik`).
- Boyutlar: A4 düzen 1414×2000, diğerleri 1500×2000; dışa aktarma `exportPng` aynı.

## Review Focus
1. 1 ve 3 saat satırı, uzun yer/not metinleri, 240 karakterlik açıklama: hiçbir düzende alt şeride/yan öğelere binmemeli (Task 5 düzen testi).
2. Geçersiz/boş saat, boş tarih, boş etkinlik başlığı, yarım doldurulmuş satır: Türkçe hata, indirme kapalı (Task 1, 4).
3. `<`, `&`, tırnak içeren başlık/yer/not/konuk adı: her yerde düz metin (Task 3, 4).
4. Tür değiştirince önceki türün girdileri kaybolmamalı, sabah akışı bozulmamalı (Task 4).
5. Konuk fotoğrafı yokken etkinlik düzeni düzgün görünmeli (Task 3).

### Task 1: Tür tanımları ve `buildEventState` (`js/types.js`)
**Files:** Create `js/types.js`, `tests/types.test.js`; Modify `js/format.js` (`fileNameFor(iso, slug?)`), `tests/format.test.js`.
**Interfaces — Produces (`Poster.types`):**
- `TYPES: TypeDef[]`, `TypeDef = {id, label, slug, fields: Field[], motif: 'mosque'|'hilal'|'kermes'|'yildiz', bismillah: boolean, maxNotes: number, maxRows: number, range: boolean, guest: boolean}`; sıra: `sabah, bayram, bayramlasma, kermes, etkinlik`; `sabah.fields = []`.
- `Field = {key, kind: 'text'|'textarea'|'select'|'date'|'slots'|'lines'|'checkbox', label, max?, options?, def?, hint?}`.
- `getType(id): TypeDef` (bilinmeyen → sabah).
- `buildEventState(typeId, values, ctx): {ok:true, state: EventState} | {ok:false, errors: string[]}`; `values = {bayram?, title?, script?, date, slots?: {label?,time,timeTo?,place?}[], notes?: string (satır satır), description?, tebrik?, benefit?, badge?: boolean}`, `ctx = {theme?, bgPhotoUrl?, bgDim?, address?, guestName?, guestPhotoUrl?}`; `EventState = {type, title, script, motif, bismillah, dayName, dayUpper, dateUpper, slots: {label, timeColon, timeDot, place}[], notes: string[], description, tebrik, benefit, badge, guestName, guestPhotoUrl, address, themeStyle, bgPhotoUrl, bgDim}` (`themeStyle/bgDim` mevcut `buildState` ile aynı kurallar). `timeColon/timeDot` aralıkta `10:00 – 18:00` / `10.00 – 18.00`.
- Kurallar: bayram başlığı `values.bayram` ∈ {`Ramazan Bayramı`,`Kurban Bayramı`} (aksi → ilki), `script` varsayılanı `Namazı`; bayramlaşma başlık `Bayramlaşma`/vurgu `Buluşması`; kermes `Kermes`/`Şenliği`; etkinlik başlık zorunlu (`Başlık gerekli.`), vurgu boş. Tebrik varsayılanı (bayram, bayramlaşma) `Bayramınız mübarek olsun.`. Boş satırlar atılır; saat dolu ama geçersiz → `Saat geçersiz (satır N). Örnek: 06:45`; aralık sonu geçersiz → aynı; saat boş ama yer/etiket dolu → `Saat gerekli (satır N).`; hiç saat yok → `En az bir saat girin.`; geçersiz tarih → `Lütfen geçerli bir tarih seçin.`; fazla satır/sınır aşımı kırpılır.
- [ ] Step 1 (RED): `tests/types.test.js`: sıra/kimlikler; her tür için geçerli girdiyle `ok:true` ve beklenen `title/script/motif/bismillah`; bayram `slots` 2 satır → `state.slots.length===2`, `timeDot==='06.10'`; kermes aralık `10:00`–`18:00` → `timeColon==='10:00 – 18:00'`; hata durumları (yukarıdaki 6 mesaj, tam metin); 4 satır `notes` kırpma (bayramlaşma ≤4), 300 karakter açıklama → 240; `<b>` metinleri olduğu gibi (kaçış şablonda); `fileNameFor('2026-11-29','kermes')==='kermes-2026-11-29.png'` ve varsayılan eski adla aynı. `npm test` FAIL.
- [ ] Step 2: implement; `npm test` PASS; commit `feat: poster types and event state`.

### Task 2: Motifler ve saat bloğu (`js/templates/parts.js`)
**Files:** Modify `js/templates/parts.js`, `css/posters.css`, `tests/templates.test.js`.
**Interfaces — Produces:** `archFrame(uid, inner: string): string` (mevcut kemer çerçevesi + zemin; `archSvg(uid)` bunu kullanır, çıktısı değişmez), `motifArt(kind, uid): string` (`svg.arch`; `mosque` = `archSvg`, `hilal` hilal+yıldızlar, `kermes` çadır+bayrak dizisi, `yildiz` sekizgen yıldız), `medallion(kind): string` (küçük yuvarlak sembol SVG, `fill:var(--sand)`), `slotsBlock(s: EventState, style: 'colon'|'dot'): string` → `<div class="slots n-{1|2|3}">` içinde her satır `<div class="slot"><span class="s-label">…</span><b class="s-time">…</b><span class="s-place">…</span></div>` (boş etiket/yer yazılmaz; hepsi `escapeHtml`), `notesBlock(s): string` (`.notes` madde listesi veya `.desc` açıklama; ikisi de yoksa `''`).
- [ ] Step 1 (RED): testler: `archSvg('a')` çıktısı değişmedi (mevcut test + `archSvg` altın karşılaştırması golden ile); her motif `<svg class="arch"`, `var(--primary)` içerir, sabit hex içermez, `mask` içermez, kimlikler `uid` önekli; `slotsBlock` 1/2/3 satır → `n-1/n-2/n-3`, `style` seçimi nokta/iki nokta; `<b>` kaçışlı; `notesBlock` boşken `''`.
- [ ] Step 2: implement (motifler elle çizilir, görsel kontrol Task 3'te); `npm test && node tests/golden.mjs check` PASS; commit `feat: event motifs and slots block`.

### Task 3: Üç genel etkinlik tasarımı
**Files:** Create `js/templates/ev-cerceve.js`, `ev-kemer.js`, `ev-serit.js`; Modify `css/posters.css`, `index.html` (script etiketleri), `tests/preview.html` (`ev=<json>` ve `type=` parametresi), `tests/events.test.js`.
**Interfaces:** her şablon `{id, name, size, types: ['bayram','bayramlasma','kermes','etkinlik'], guest?: boolean, bgPhoto?: boolean, render(state: EventState)}`: `ev-cerceve` (1414×2000, çerçeveli A4, saat bloğu iki nokta, `bgPhoto: true`, logo şeridi), `ev-kemer` (1500×2000, kemerli panel + yuvarlak (konuk fotoğrafı varsa o, yoksa `medallion`), saat bloğu nokta, alt şerit), `ev-serit` (1500×2000, silüet düzeni: başlık, tarih hapı, `motifArt`, saat bloğu, notlar, alt şerit). Ortak: `bismillah` doğruysa Arapça satır, `tebrik` varsa vurgulu satır, `badge` → `GİRİŞ ÜCRETSİZ` rozeti, `benefit` → `… yararına` satırı, tema `rootStyle`.
- [ ] Step 1 (RED, `tests/events.test.js`): her şablon × 4 tür için örnek durumla render: başlık, tüm saatler, tarih (`dateUpper`) içerir; `<script>` başlıkta kaçışlı; 3 satırda `n-3`; `badge`/`benefit`/tebrik koşullu; `ev-kemer` konuksuz `class="medallion"` var, konuk fotoğrafıyla `<img class="guest-photo"`; `types` alanı; kök `style` `--primary:` içerir.
- [ ] Step 2: implement; `npm test` PASS. Step 3: görsel kontrol (preview ile 4 tür × 3 düzen ekran görüntüsü, tema Zümrüt + bir koyu tema); sorunları düzelt. Step 4: `node tests/golden.mjs check` PASS; commit `feat: three generic event layouts`.

### Task 4: Tür seçici ve şemadan form
**Files:** Modify `index.html`, `css/app.css`, `js/app.js`, `js/export.js` (yok), `tests/e2e.mjs` (sabah akışı bozulmamış kontrolü), Create `tests/types.e2e.mjs`.
**Interfaces:** sayfa: `#typeBar` içinde `.type-btn[data-type]` (5 düğme, `aria-pressed`), `#eventCard` (şemadan üretilen form; alan kimlikleri `ev-<key>`; satırlar `#evSlots .slot-row` içinde `input[data-f="label|time|timeTo|place"]`, `#addSlot`, `[data-del-slot]`), sabah kartları `#dateTimeCard`, `#itemsCard` yalnızca sabah türünde; `#guestBox` sabah konuklu düzeninde ve etkinlik türünde; tasarım kartları yalnızca seçili türe uygun şablonları gösterir (`tpl.types` yoksa yalnızca sabah); adım numaraları CSS sayaçla görünür kartlara göre. Girdiler tür başına `poster.events` içinde saklanır; son seçilen tür ve tür başına son tasarım saklanır. İndirme dosya adı `fileNameFor(date, type.slug)`.
- [ ] Step 1 (RED, `tests/types.e2e.mjs`, http+file): 5 tür düğmesi; her yeni türde form alanları görünür ve sabah kartları gizli; bayram: 1 satır → saat gir → indir (1414×2000 veya 1500×2000 beklenen boyut, ad `bayram-namazi-<tarih>.png`); `#addSlot` ile 2. ve 3. satır, 4. eklenemez; satır silinir; geçersiz saat → hata + `#download` kapalı; kermes aralık; etkinlikte boş başlık → hata; başlıkta `<img onerror>` düz metin; tür değiştirip geri dönünce girdiler korunur; sabah türüne dönünce eski akış çalışır (mevcut `tests/e2e.mjs` geçer); görünüm değişimi etkinlik önizlemesine uygulanır; arka plan fotoğrafı yalnızca `bgPhoto` düzeninde görünür.
- [ ] Step 2: implement. Step 3: `npm test && node tests/e2e.mjs && node tests/theme.e2e.mjs && node tests/types.e2e.mjs && node tests/golden.mjs check` PASS; 390 px'te yatay taşma yok; commit `feat: poster type selector and schema-driven forms`.

### Task 5: Düzen regresyonu, belge, inceleme
**Files:** Create `tests/events-layout.e2e.mjs`; Modify `README.md`.
- [ ] Step 1 (RED→GREEN): 4 tür × 3 düzen × satır sayısı {1,3} × en uzun metinler (başlık 40, vurgu 24, yer 60, etiket 24, 8 not × 60, açıklama 240, tebrik 60, uzun konuk adı) × tüm hazır temalar: metin alt şeride/logo şeridine/diğer bloklara binmez, başlıklar güvenli alanda kalır (Range ile ölçülür), logo yüzeyleri beyaz; yanlışsa CSS düzelt; test başarısız olabilirliği için bir mutasyon denemesi (devasa yazı) yap.
- [ ] Step 2: README "Poster türleri" bölümü; 4 tür × 3 düzen önizleme görüntüsü (`dist/`); tam test seti; bağımsız inceleme (en yetkin model), bulguların Önemli olanları tek turda düzeltilir; commit, push.
