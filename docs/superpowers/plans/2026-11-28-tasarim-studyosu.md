# Tasarım Stüdyosu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Düzen ile görünümü (tema) ayırmak; kullanıcı temayı düzenleyebilsin, sistem benzer/rastgele tema üretsin, temalar kaydedilip dosyayla taşınsın.

**Architecture:** Tema bir veri nesnesidir (renk rolleri, yazı tipi kimlikleri, desen, metin ölçeği). `themeToStyle` onu CSS değişkenleri olarak poster kök elemanına satır içi `style` ile basar; poster CSS'i `var(--…)` kullanır; arch/placeholder çizimleri satır içi SVG olur. Dışa aktarma poster HTML'ini kullandığı için tema otomatik taşınır.

**Tech Stack:** Mevcut: derleme adımsız HTML/CSS/JS, klasik `<script>`, UMD-lite, `node --test`, Playwright. Yeni bağımlılık yok (yazı tipleri `@fontsource/*` paketlerinden bir kez kopyalanır).

**Spec:** `/home/user/sabah-namazi-poster/docs/superpowers/specs/2026-11-28-tasarim-studyosu-design.md`

## Global Constraints

- Derleme adımı yok; klasik `<script>`; her JS dosyası UMD-lite (`module.exports` veya `window.Poster.<ad>`); `file://` ile açılınca da çalışmalı; arayüz Türkçe.
- Metin/arka plan kontrastı: normal metin en az **4.5:1**, büyük metin (≥24 px) en az **3:1** (WCAG AA); `checkReadable` bunu uygular; düzenleyici uyarır, indirmeyi engellemez; üretici ve hazır temalar her zaman geçer.
- Metin ölçeği `0.90–1.05` aralığında kırpılır.
- Tema adı en fazla 30 karakter; en fazla 30 kayıtlı tema.
- Arka plan fotoğrafı yüklemede 1600 px'e küçültülür, **kayıtlı temaya ve JSON'a girmez** (oturumluk); yalnızca `sade` ve `ayetli` düzenlerinde kullanılır, üstünde koyulaştırma katmanı (varsayılan 0.5, aralık 0.35–0.8).
- Logo yüzeyleri (`.footer-strip`, `.tpl-siluet-hap .foot`) tema belirteci değildir, her temada sabit beyaz kalır.
- Yeni yazı tipleri ğ ş ı İ ö ü ç karakterlerini tam desteklemeli, `latin-ext` alt kümesi olmalı; `css/fonts.css` + `js/embedded.js` (`python3 scripts/build-embedded.py`) ile gömülür.
- Varsayılan tema, mevcut 5 düzenin bugünkü görünümünü piksel eşiği içinde aynen üretmeli (Task 1 altın görüntüleri).
- Poster dışa aktarma boyutları ve dosya adı değişmez (1414×2000 / 1500×2000, `sabah-namazi-YYYY-MM-DD.png`).
- Yapay zekâ üretimi, yerleşim düzenleme, hesap/sunucu yok.

## Review Focus

1. Bozuk veya eksik tema JSON'u (içe aktarma, `localStorage`): uygulama açılmalı, eksik alanlar varsayılanla tamamlanmalı (Task 2, 8).
2. Kullanıcı düşük kontrastlı renk seçerse: görünür uyarı, poster yine çizilir/indirilir (Task 2, 10).
3. Metin ölçeği 1.05 ile en uzun hadis, tüm hazır temalarda tüm düzenlerde alt şeride/yan öğelere binmemeli (Task 11).
4. Çok parlak/koyu arka plan fotoğrafı: koyulaştırma ile yazı okunur kalır; resim olmayan dosya reddedilir (Task 9).
5. Tema adında `<`, `&`, tırnak, çok uzun ad, 31. kayıt, depolama erişilemezken kaydetme (Task 8, 10).

---

### Task 1: Altın görüntüler (refaktörden önce)

**Files:**
- Create: `tests/golden.mjs`, `tests/golden/*.png` (15 dosya)

**Interfaces:**
- Produces: `node tests/golden.mjs update` altın PNG'leri yazar; `node tests/golden.mjs check` karşılaştırır, fark varsa çıkış kodu 1 ve fark yüzdesini yazar. Durum kümesi sabit: 5 düzen (`sade, ayetli, siluet-serit, siluet-hap, konuklu`) × 3 içerik (`A`: ids=`hadis-himaye`, `B`: ids=`hadis-hac-umre`, `C`: ids=`isra-78,hadis-himaye` ve konuk adı `Prof. Dr. Muhammed Abdurrahman Yılmazoğlu`), tarih `2026-11-29`, saat `06:45` (sade/ayetli) / `06.10` (diğerleri). Görüntüler yarı ölçekte (`deviceScaleFactor: 0.5`) alınır. Eşik: piksellerin en fazla %0,3'ü kanal başına 24'ten fazla farklı olabilir.

- [ ] **Step 1: Write `tests/golden.mjs`** (`update` ve `check` kipleri; karşılaştırmayı sayfa içinde canvas ile yap, ek bağımlılık yok).
- [ ] **Step 2: Run** `python3 -m http.server 8765 &` sonra `node tests/golden.mjs check` — Expected: FAIL (altın dosya yok).
- [ ] **Step 3: Run** `node tests/golden.mjs update` ardından `node tests/golden.mjs check` — Expected: `ALL 15 GOLDEN CASES MATCH`; görüntüleri bir kez gözle kontrol et (örneklerle uyumlu).
- [ ] **Step 4: Commit** `test: golden screenshots of current designs`

### Task 2: Tema modeli (`js/theme.js`)

**Files:** Create `js/theme.js`, `tests/theme.test.js`

**Interfaces — Produces (`Poster.theme`):**
- `ROLE_KEYS: string[]` = `bg, paper, primary, primaryDeep, primarySoft, primaryText, ink, inkSoft, accent, bronze, line, sand, sandText, warmMuted, onPrimary, onPrimarySoft, placeholder`; `MAIN_KEYS = ['bg','primary','accent','bronze','ink','sand']`.
- `type Theme = {id: string, name: string, colors: Record<RoleKey, '#rrggbb'>, fonts: {display: string, body: string, script: string, arabic: string}, pattern: 'none'|'star', textScale: number}`.
- `DEFAULT_THEME: Theme` (`id:'zumrut'`, `name:'Zümrüt'`) — renkler tam olarak: bg `#f6f1e6`, paper `#fbf6ee`, primary `#0d5c46`, primaryDeep `#073f2f`, primarySoft `#157350`, primaryText `#0d7a58`, ink `#12302a`, inkSoft `#4e6a62`, accent `#c9a24a`, bronze `#a8714f`, line `#c49a77`, sand `#e3c6a2`, sandText `#8a5a3c`, warmMuted `#8a6a50`, onPrimary `#ffffff`, onPrimarySoft `#dbe8e1`, placeholder `#1b8f76`; fonts `{display:'playfair', body:'montserrat', script:'pinyon', arabic:'amiri'}`; `pattern:'star'`, `textScale:1`.
- `FONT_OPTIONS: {display: FontOpt[], body: FontOpt[], script: FontOpt[], arabic: FontOpt[]}`, `FontOpt = {id: string, label: string, family: string}`; bu görevde yalnızca varsayılan dört seçenek (`family` CSS yığını, örn. `'PlayfairDisplay', serif`).
- `themeToStyle(theme: Theme): string` — `--bg:#f6f1e6;--paper:…;` (rol anahtarı camelCase → kebab: `--primary-deep`), `--f-display:…;--f-body:…;--f-script:…;--f-arabic:…;--ts:1;--pattern:<url("data:image/svg+xml,…") veya none>;`.
- `patternUri(color: string, opacity?: number): string` → `url("data:image/svg+xml,…")` (`#` → `%23`, mevcut `assets/star-pattern.svg` şekli, varsayılan opaklık 0.22).
- `validateTheme(obj: unknown): Theme` asla hata atmaz; her eksik/bozuk alanı `DEFAULT_THEME`'den tamamlar (geçersiz hex, bilinmeyen yazı tipi kimliği, bilinmeyen desen); `textScale` `[0.9,1.05]`'e kırpılır; `name` 30 karaktere kesilir; `id` yoksa `'ozel'`.
- `contrastRatio(a: string, b: string): number`; `checkReadable(theme: Theme): string[]` — Türkçe uyarı cümleleri; çiftler: normal (≥4.5) `ink/bg`, `ink/paper`, `warmMuted/bg`, `inkSoft/paper`, `onPrimary/primary`, `onPrimarySoft/primary`, `sandText/sand`; büyük (≥3) `primaryText/paper`, `bronze/bg`, `primary/bg`, `accent/primary`.
- `deriveRoles(main: {bg,primary,accent,bronze,ink,sand: string}): Theme['colors']` ve `applyMainColors(theme: Theme, patch: Partial<main>): Theme` — bağımlı roller (`paper`, `primaryDeep`, `primarySoft`, `primaryText`, `inkSoft`, `line`, `sandText`, `warmMuted`, `onPrimary`, `onPrimarySoft`, `placeholder`) ana renklerden hesaplanır (açıklaştır/koyulaştır/karıştır; `onPrimary` beyaz veya `#12302a`, hangisi `primary` üzerinde daha yüksek kontrastsa).

- [ ] **Step 1: Write failing tests** (`tests/theme.test.js`): `themeToStyle(DEFAULT_THEME)` içinde `--primary:#0d5c46;`, `--primary-deep:#073f2f;`, `--ts:1;`, `--f-display:'PlayfairDisplay'` bulunur; `validateTheme(null)`, `validateTheme({})`, `validateTheme('x')`, `validateTheme({colors:{primary:'red'},fonts:{display:'nope'},textScale:9,name:'a'.repeat(99)})` hepsi geçerli Theme döndürür (`primary === '#0d5c46'`, `fonts.display === 'playfair'`, `textScale === 1.05`, `name.length === 30`); `contrastRatio('#000000','#ffffff') === 21` (±0.01); `checkReadable(DEFAULT_THEME)` boş dizi (geçmezse bkz. Step 3); `checkReadable` açık gri-üzeri-krem ink ile bir temada ≥1 uyarı verir; `deriveRoles` ana renkleri aynen korur ve tüm 17 rolü hex olarak döndürür; `applyMainColors(DEFAULT_THEME,{primary:'#1a237e'}).colors.primaryDeep !== '#073f2f'`; `patternUri('#c9a24a')` `url("data:image/svg+xml,` ile başlar ve `%23c9a24a` içerir.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL (modül yok).
- [ ] **Step 3: Implement** `js/theme.js`. Varsayılan temanın bir çifti eşiğin altında kalırsa o çifti kullanıldığı yerin boyutuna göre "büyük" listesine taşı ve defterde `Ruling:` ile kaydet; varsayılan görünümü değiştirme.
- [ ] **Step 4: Run** `npm test` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: theme model`

### Task 3: Ek yazı tipleri

**Files:** Modify `js/theme.js` (`FONT_OPTIONS`), `css/fonts.css`, `scripts/build-embedded.py` (gerekirse), `js/embedded.js` (üretilir), `assets/fonts/*`; Test: `tests/fonts.e2e.mjs`, `tests/theme.test.js`

**Interfaces:** Produces `FONT_OPTIONS` genişler: en az 3 başlık (varsayılan `playfair` dahil; serif, kalın), 2 gövde (`montserrat` dahil), 2 el yazısı (`pinyon` dahil), 2 Arapça (`amiri` dahil) seçenek; her `id` benzersiz, her `family` `css/fonts.css`'te tanımlı. Her yeni yazı tipinin `latin` ve `latin-ext` dosyaları vardır.

- [ ] **Step 1: Write failing tests:** `tests/theme.test.js`: `FONT_OPTIONS` her grubun id'leri benzersiz, `DEFAULT_THEME.fonts` değerleri listede, sayı alt sınırları sağlanır. `tests/fonts.e2e.mjs`: her `FONT_OPTIONS` ailesi için sayfa `document.fonts.load('700 40px <family>', 'ğşıİöüç')` sonrası `document.fonts.check(...)` true (Arapça aileler için `'بسم'`).
- [ ] **Step 2: Run** `npm test && node tests/fonts.e2e.mjs` — Expected: FAIL.
- [ ] **Step 3: Add** fonts: `@fontsource/*` paketlerinden (Task 3 öncesi geçici dizinde `npm i`) Türkçe destekli seçilir; woff2'ler `assets/fonts/`, `@font-face` kuralları `css/fonts.css`'e (mevcut şablonla, `unicode-range` dahil); `FONT_OPTIONS` güncellenir; `python3 scripts/build-embedded.py`.
- [ ] **Step 4: Run** `npm test && node tests/fonts.e2e.mjs && node tests/golden.mjs check` — Expected: hepsi PASS (görünüm değişmedi).
- [ ] **Step 5: Commit** `feat: additional fonts for themes`

### Task 4: Hazır temalar

**Files:** Modify `js/theme.js` (`PRESETS`), `tests/theme.test.js`

**Interfaces:** Produces `PRESETS: Theme[]` — ilk eleman `DEFAULT_THEME`; toplam ≥ 8: `zumrut` (Zümrüt), `safak` (Şafak), `gece` (Gece Mavisi), `bordo` (Bordo-Altın), `cini` (Çini Turkuazı), `toprak` (Toprak), `siyah` (Siyah-Altın), `lavanta` (Lavanta); her biri `deriveRoles` ile türetilmiş, anahtarı farklı yazı tipi/desen kombinasyonlu.

- [ ] **Step 1: Write failing tests:** `PRESETS.length >= 8`; `PRESETS[0] === DEFAULT_THEME`; id'ler benzersiz; her presetin `validateTheme(p)` sonucu `p` ile derin eşit; her biri için `checkReadable(p)` boş; en az bir koyu zeminli preset (`siyah`) için `contrastRatio(ink, bg) >= 4.5`.
- [ ] **Step 2: Run** `npm test` — FAIL. **Step 3: Implement** paletleri (ana 6 renk seçilip `deriveRoles` ile tamamlanır; kontrast geçmeyen ton düzeltilir). **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat: 8 preset themes`

### Task 5: Temayı posterlere taşıyan altyapı

**Files:** Modify `js/state.js`, `js/templates/parts.js`, `tests/templates.test.js`

**Interfaces:**
- Consumes: `Poster.theme.{DEFAULT_THEME, validateTheme, themeToStyle}`.
- Produces: `buildState(form)` artık `form.theme?: Theme`, `form.bgPhotoUrl?: string`, `form.bgDim?: number` kabul eder; `PosterState` şu alanları ekler: `themeStyle: string` (`themeToStyle(validateTheme(form.theme || DEFAULT_THEME))`), `bgPhotoUrl: string|null`, `bgDim: number` (0.35–0.8'e kırpılır, varsayılan 0.5). `parts.rootStyle(s: PosterState, w: number, h: number): string` → `width:{w}px;height:{h}px;` + `s.themeStyle`. `parts.archSvg(uid: string): string` — `assets/arch-mosque.svg` çiziminin satır içi karşılığı; renkler `style="fill:var(--primary)"` vb. (kemer zemini `--primary`, hale `--primary-soft`, minare/kubbe `--primary-deep`, hilal/kapı `--sand`, ince kenar çizgisi `--line`, yıldızlar `--on-primary`); `uid` clip/mask kimliklerine eklenir (aynı sayfada birden çok poster). `parts.bgPhotoLayers(s: PosterState): string` — `bgPhotoUrl` yoksa `''`, varsa `<div class="bg-photo" style="background-image:url('…')"></div><div class="bg-dim" style="opacity:{bgDim}"></div>` (URL `escapeHtml`'lenir).

- [ ] **Step 1: Write failing tests:** `buildState({...base}).state.themeStyle` `--primary:#0d5c46;` içerir; `form.theme = PRESETS[6]` ile `themeStyle` o presetin `--primary` değerini içerir; bozuk `form.theme` (`{colors:'x'}`) hata atmaz; `bgDim: 5` → `0.8`, `bgDim: 0` → `0.35`; `rootStyle(state, 1414, 2000)` `width:1414px;height:2000px;` ile başlar ve `--ink:` içerir; `archSvg('a')` `<svg`, `var(--primary)` içerir ve `archSvg('a')`/`archSvg('b')` farklı kimlikler (`id="a-…"` / `id="b-…"`) üretir; `bgPhotoLayers` boşken `''`, `"` içeren URL `&quot;` olarak çıkar.
- [ ] **Step 2: Run** `npm test` — FAIL. **Step 3: Implement.** **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat: theme plumbing in state and parts`

### Task 6: Şablon CSS'i değişkenlere taşı (görünüm değişmez)

**Files:** Modify `css/posters.css`, `js/templates/{sade,ayetli,siluet-serit,siluet-hap,konuklu}.js`, `index.html` (yeni script sırası), `tests/preview.html`, `js/export.js`

**Interfaces:** Consumes Task 5. Her şablon kök elemanında `style="' + P.rootStyle(s, w, h) + '"` kullanır; `siluet-serit`/`siluet-hap` `<img class="arch">` yerine `P.archSvg(...)`; `konuklu` panel SVG'si `fill:var(--bg)` / `stroke:var(--line)`, yer tutucu siluet `fill:var(--sand)`; `sade`/`ayetli` `P.bgPhotoLayers(s)` kök içinde ilk çocuk olarak (Task 9'da etkin olur).
**Renk → değişken eşlemesi** (posters.css'te hex yerine): `#f6f1e6`/`#f7f2e8`→`var(--bg)`, `#fbf6ee`→`var(--paper)`, `#0d5c46`→`var(--primary)`, `#073f2f`→`var(--primary-deep)`, `#157350`→`var(--primary-soft)`, `#0d7a58`→`var(--primary-text)`, `#12302a`→`var(--ink)`, `#4e6a62`→`var(--ink-soft)`, `#c9a24a`→`var(--accent)`, `#a8714f`→`var(--bronze)`, `#c49a77`→`var(--line)`, `#e3c6a2`→`var(--sand)`, `#8a5a3c`→`var(--sand-text)`, `#8a6a50`→`var(--warm-muted)`, `#dbe8e1`→`var(--on-primary-soft)`, `#1b8f76`→`var(--placeholder)`, `#fff` üzeri-ana-renk metinleri→`var(--on-primary)`, `rgba(255,255,255,.78/.82)`→`color-mix(in srgb, var(--on-primary) 78%/82%, transparent)`. **Sabit kalanlar:** `.footer-strip` ve `.tpl-siluet-hap .foot` içindeki beyaz/gri tonlar. Yazı tipleri: `'PlayfairDisplay', serif`→`var(--f-display)`, `'Montserrat', sans-serif`→`var(--f-body)`, `'Script', cursive`→`var(--f-script)`, `'Amiri', serif`→`var(--f-arabic)`. Arka plan deseni: `background-image: url('../assets/star-pattern.svg')`→`background-image: var(--pattern)`. Metin ölçeği: `.q-text`, `.x-text`, `.h-text`, `.who-name` boyutları `calc(<px> * var(--ts, 1))`. `export.js`'teki `pattern`/`tpl-` özel durumu kaldırılır (desen artık satır içi değişkende).

- [ ] **Step 1: Write failing test:** `tests/templates.test.js`: her şablonun `render(state)` çıktısı kök `style` içinde `--primary:` içerir; `siluet-serit.render` çıktısında `<img class="arch"` yok, `<svg` var; `konuklu.render` çıktısında `fill="#f6f1e6"` yok (sabit renk kalmadı).
- [ ] **Step 2: Run** `npm test` — FAIL. **Step 3: Implement** yukarıdaki eşlemeyle (`grep -n "#[0-9a-fA-F]\{6\}" css/posters.css` kalan sabit renklerin yalnızca logo yüzeylerinde olduğunu göstermeli).
- [ ] **Step 4: Run** `npm test && node tests/golden.mjs check && node tests/layout.e2e.mjs && node tests/e2e.mjs` — Expected: hepsi PASS (görünüm aynı, indirme çalışıyor, `file://` dahil).
- [ ] **Step 5: Commit** `refactor: poster CSS driven by theme variables`

### Task 7: Tema üretici (`js/theme-gen.js`)

**Files:** Create `js/theme-gen.js`, `tests/theme-gen.test.js`

**Interfaces:** Consumes `Poster.theme.{deriveRoles, checkReadable, validateTheme, FONT_OPTIONS, contrastRatio, DEFAULT_THEME}`. Produces (`Poster.themeGen`): `FONT_PAIRS: Array<{display,body,script,arabic: string}>` (≥ 6, hepsi `FONT_OPTIONS` kimlikleri); `generateTheme(seed: number, base?: Theme): Theme` — saf (mulberry32 tohumlu); sonuç `validateTheme` altında değişmez, `checkReadable(sonuç)` boş, `id === 'uretilen-' + seed`, `name === 'Üretilen ' + (seed % 1000)`; `base` verilirse ana renklerin tonu (hue) `base`'e en çok ±35° uzaklıkta, `base` yoksa tamamen rastgele ton; yazı tipi ikilisi `base` varken %30 olasılıkla değişir, yoksa her zaman rastgele çift; `pattern` ve `textScale: 1`; `randomSeed(): number`.

- [ ] **Step 1: Write failing tests:** aynı `(seed, base)` iki çağrıda derin eşit; farklı tohumlar (1..50) en az 20 farklı `colors.primary` verir; 500 tohum için `checkReadable(generateTheme(s))` boş ve `validateTheme(t)` derin eşit; `base = PRESETS[1]` ile 100 tohumda `primary` tonu farkı ≤ 35° (hue yardımcısı testte tanımlı); `FONT_PAIRS` kimlikleri `FONT_OPTIONS`'ta var.
- [ ] **Step 2: Run** `npm test` — FAIL. **Step 3: Implement** (ana renkler HSL'den türetilir: zemin çok açık/çok koyu, ana renk orta-koyu, vurgu sıcak; `deriveRoles`; kontrast geçmezse `ink`/`onPrimary` düzeltilir, hâlâ geçmezse yeni ton denenir, en çok 20 deneme, sonra `DEFAULT_THEME` renkleri). **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat: seeded theme generator`

### Task 8: Tema saklama, dışa/içe aktarma (`js/theme-store.js`)

**Files:** Create `js/theme-store.js`, `tests/theme-store.test.js`

**Interfaces:** Consumes `Poster.theme.validateTheme`. Produces (`Poster.themeStore`): `MAX_THEMES = 30`, `MAX_NAME = 30`; `createStore(storage: {getItem(k): string|null, setItem(k, v): void}|null)` → `{list(): Theme[], save(theme: Theme): {ok: true, theme: Theme} | {ok: false, error: string}, remove(id: string): void, current(): Theme | null, setCurrent(theme: Theme): void}`; anahtarlar `poster.themes`, `poster.theme`; `storage` `null` ya da hata atıyorsa bellekte çalışır, asla hata fırlatmaz; bozuk JSON veya dizi olmayan değer → boş liste; `save` adı kırpar, boş adı reddeder (`'Tema adı gerekli.'`), 31. kaydı reddeder (`'En fazla 30 tema kaydedebilirsiniz.'`), aynı `id` varsa üzerine yazar, yeni temaya `id: 'k-' + Date.now().toString(36)`; `exportThemes(themes: Theme[]): string` → `{"format":"sabah-poster-temalari","version":1,"themes":[…]}` (girintili); `importThemes(text: string): {themes: Theme[], error?: string}` — geçersiz JSON/biçim → `{themes: [], error: 'Dosya geçerli bir tema dosyası değil.'}`, geçerliyse her tema `validateTheme`'den geçer, çakışan `id`'ler yeniden üretilir, en fazla 30.

- [ ] **Step 1: Write failing tests:** sahte `storage` ile kaydet→listele→sil; `getItem` her zaman hata atan storage ile `save`/`list` çalışır (bellek); `storage.getItem` `'{"a":1}'` döndürünce `list()` `[]`; ad `'<b>x</b>'` olduğu gibi saklanır (kaçış gösterimde yapılır); ad `''` reddedilir; 31. kayıt reddedilir; `importThemes('not json').error` tanımlı; `importThemes(exportThemes([PRESETS[2]])).themes[0].colors.primary === PRESETS[2].colors.primary`; içe aktarılan tema `{colors:{primary:'zzz'}}` ile bozuk alanları varsayılana düşer.
- [ ] **Step 2: Run** `npm test` — FAIL. **Step 3: Implement.** **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Commit** `feat: theme store with import/export`

### Task 9: Arka plan fotoğrafı (sade, ayetli)

**Files:** Modify `js/templates/{sade,ayetli}.js` (`bgPhoto: true` alanı), `css/posters.css`, `tests/templates.test.js`

**Interfaces:** Consumes `parts.bgPhotoLayers`, `state.bgPhotoUrl/bgDim`. Produces `Template.bgPhoto?: boolean` (yalnızca `sade` ve `ayetli` `true`). CSS: `.bg-photo` poster boyunca `background-size: cover`, `.bg-dim` `var(--bg)` renginde üst katman (`opacity` satır içi), çerçeve ve metinler üstte.

- [ ] **Step 1: Write failing tests:** `sade.render` `bgPhotoUrl: 'data:image/jpeg;base64,AAAA'` verilince `class="bg-photo"` ve `class="bg-dim"` içerir, `bgPhotoUrl: null` iken içermez; `ayetli` aynı; diğer üç şablonun `bgPhoto` alanı `undefined`/`false`; `"` içeren URL kaçışlı.
- [ ] **Step 2: Run** `npm test` — FAIL. **Step 3: Implement** (katmanlar `.poster` içinde `.frame-outer`'dan önce; yazı rengi temadan gelir, koyulaştırma `--bg` ile okunabilirliği korur). **Step 4: Run** `npm test && node tests/golden.mjs check` — PASS (fotoğrafsız görünüm aynı).
- [ ] **Step 5: Visual check:** Playwright ile parlak (beyaz) ve koyu (siyah) sentetik fotoğrafla `sade` ve `ayetli` ekran görüntüsü al; en uzun hadis okunuyor mu kontrol et.
- [ ] **Step 6: Commit** `feat: background photo layer for sade and ayetli`

### Task 10: "Görünüm" arayüzü

**Files:** Modify `index.html`, `css/app.css`, `js/app.js`; Create `tests/theme.e2e.mjs`

**Interfaces:** Consumes `Poster.theme.*`, `Poster.themeGen.*`, `Poster.themeStore.createStore`, `Poster.photo.downscaleImage(file, 1600)`, `buildState({theme, bgPhotoUrl, bgDim})`. Sayfa öğeleri (kimlikler sabit): `#themeCards` içinde `.theme-card[data-id]` (ad + 3 renk noktası, seçili olan `aria-pressed="true"`), `<details id="editBox">` ("Görünümü düzenle", varsayılan kapalı) içinde `input[type=color][data-role="bg|primary|accent|bronze|ink|sand"]`, `select[data-font="display|body|script|arabic"]`, `#pattern` (`none|star`), `#textScale` (range 90–105), `#bgPhoto` (file) + `#bgDim` (range 35–80) yalnızca seçili düzen `bgPhoto` ise görünür; `#themeWarn` (`aria-live="polite"`, `checkReadable` uyarılarını listeler), `#genSimilar` ("Benzerini üret", mevcut temadan), `#genRandom` ("Şaşırt beni"), `#themeReset` ("Varsayılana dön"), `#themeName` + `#themeSave` ("Kaydet"), `#savedThemes` (her satırda seç ve `[data-del-theme]` sil), `#themeExport` (JSON indirir: `sabah-poster-temalari.json`), `#themeImport` (file input) ve hata/başarı iletisi için `#themeMsg`. Tema, `poster.theme` içinde saklanır (sayfa yenilenince düzenleme korunur); önizleme ve tasarım küçük resimleri anlık yeni temayla çizilir.

- [ ] **Step 1: Write failing e2e** (`tests/theme.e2e.mjs`, http ve file:// iki kipte): `.theme-card[data-id="siyah"]` tıklanınca `#scaler .poster` `style`'ında `--primary:` değeri `PRESETS` içindeki siyah presetin değeriyle eşleşir; `input[data-role="primary"]` değeri `#1a237e` yapılınca önizleme stilinde `--primary:#1a237e`; `#genSimilar` iki kez tıklanınca `--primary` değişir ve `#themeWarn` boş; `#genRandom` sonrası da boş; ink'i krem zeminin açık tonuna çekince `#themeWarn` görünür ve `#download` hâlâ etkin; ad `Cuma <b>x</b>` ile `#themeSave` → `#savedThemes` metni `<b>x</b>`'i düz metin gösterir (işaretleme çalışmaz); sayfa yenilenince kayıtlı tema listede; `#themeExport` indirmesi geçerli JSON; `#themeImport` ile bozuk dosya → `#themeMsg` hata, uygulama çalışır; dışa aktarılan PNG (`sade`, `siyah` preset) 1414×2000 ve sayfa hatası yok; `bgPhoto` yalnızca `sade/ayetli` seçiliyken görünür, geçersiz dosya (`.txt`) Türkçe hata gösterir.
- [ ] **Step 2: Run** `node tests/theme.e2e.mjs` — FAIL. **Step 3: Implement** (düzenleyici varsayılan kapalı; kullanıcı girdisi her yerde `escapeHtml`; ana renk değişince `applyMainColors`; depolama `createStore(window.localStorage)` try/catch içinde).
- [ ] **Step 4: Run** `npm test && node tests/theme.e2e.mjs && node tests/e2e.mjs && node tests/golden.mjs check` — PASS; 390 px genişlikte yatay taşma yok (Playwright ile doğrula).
- [ ] **Step 5: Commit** `feat: theme studio UI`

### Task 11: Tüm temalar × yerleşim regresyonu ve kullanım notu

**Files:** Modify `tests/layout.e2e.mjs`, `tests/preview.html` (`theme` ve `scale` sorgu parametreleri), `README.md`

**Interfaces:** `preview.html?tpl=…&theme=<presetId>&scale=1.05` seçili preseti ve `textScale`'i uygular.

- [ ] **Step 1: Write failing test:** `layout.e2e.mjs` döngüsü şablon × içerik × **tüm `PRESETS`** × `scale ∈ {1, 1.05}` olacak şekilde genişletilir; mevcut taşma/örtüşme denetimleri aynen; ek: koyu presetlerde `.footer-strip`/`.foot` arka planı beyaz kalır (`getComputedStyle` `rgb(255, 255, 255)`).
- [ ] **Step 2: Run** `node tests/layout.e2e.mjs` — Expected: bazı vakalarda FAIL (ölçek 1.05 veya yeni yazı tipi genişliği); **Step 3:** CSS/ölçek payını düzelt (taşan yerde `len-*` boyutlarını veya ölçek hesabını küçült) — varsayılan tema + ölçek 1 altın görüntülerle uyumlu kalmalı.
- [ ] **Step 4: Run** `npm test && node tests/layout.e2e.mjs && node tests/theme.e2e.mjs && node tests/e2e.mjs && node tests/golden.mjs check && node tests/photo.e2e.mjs && node tests/fonts.e2e.mjs` — Expected: hepsi PASS.
- [ ] **Step 5:** README'ye "Görünüm (tema)" bölümü: hazır temalar, düzenleme, "Benzerini üret/Şaşırt beni", kaydetme ve dosyayla taşıma, kalıcı hazır tema ekleme (dışa aktarılan JSON'u `js/theme.js` `PRESETS`'e yapıştırma), arka plan fotoğrafı oturumluk, kontrast uyarısı. 5 düzen × 8 tema önizleme görüntüsünü (`dist/`) yeniden üret.
- [ ] **Step 6: Commit** `test: layout regression across all themes; docs`
