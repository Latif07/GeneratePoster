# Tasarım Stüdyosu (tema sistemi + düzenleyici + otomatik varyasyon) — Tasarım

## Amaç ve neden
Poster sitesinde şimdilik 5 sabit tasarım var. Cami ekibi daha fazla çeşit istiyor; gönüllüler kendileri yeni görünümler çıkarabilsin, her yeni görünüm için bizden kod beklemesin.
Başlangıçta mevcut 5 tasarım "örnek" olarak kalır; kullanıcı onlardan yola çıkıp kendi görünümünü yapar veya sistemin ürettiği varyasyonlardan seçer.
Bu iş, sonraki proje olan **özel gün posterleri** (bayram, kandil) için de temel olacak: aynı tema sistemi orada da kullanılacak.

## Temel fikir
**Düzen** (yerleşim: sade, ayetli, silüetli…) ile **görünüm/tema** (renkler, yazı tipleri, arka plan) birbirinden ayrılır.
5 düzen × N tema = çok sayıda görünüm. Yeni tema eklemek kod yazmayı gerektirmez.

## Hedefler
1. **Tema** = ayar kümesi: renk belirteçleri (arka plan, panel, ana renk, vurgu 1, vurgu 2, metin, ana renk üstündeki metin, yumuşak metin), yazı tipi seçimleri (başlık, gövde, el yazısı, Arapça), arka plan deseni (yok / yıldız), isteğe bağlı arka plan fotoğrafı (+ koyulaştırma), metin ölçeği (%90–%105).
2. **Hazır temalar:** en az 8 (mevcut zümrüt = varsayılan; ek olarak şafak, gece mavisi, bordo-altın, çini turkuaz, toprak/bakır, siyah-altın, lavanta gibi). Varsayılan tema, bugünkü 5 tasarımı **birebir aynı** üretmeli.
3. **Düzenleyici (A):** "Görünümü düzenle" bölümü: renk seçiciler, yazı tipi listeleri, desen seçimi, fotoğraf yükleme, metin ölçeği; anlık önizleme; ad verip **kaydet**; "varsayılana dön".
4. **Otomatik varyasyon (B):** "Benzerini üret" düğmesi; her basışta okunabilir yeni bir tema üretir; beğenilen **kaydedilir**. Üretim rastgele ama tohumla (seed) yeniden üretilebilir.
5. **Kaydedilen temalar** tarayıcıda saklanır; ayrıca **dışa aktar / içe aktar (.json dosyası)** ile başka cihaza/gönüllüye taşınır. Seçilen temalar isterse depoya (`js/themes.js`) hazır tema olarak eklenebilir.
6. PNG dışa aktarma tema ile birlikte çalışır (yazı tipleri ve fotoğraf gömülü, `file://` dahil).

## Hedef olmayanlar
- Yapay zekâ ile "metinden tasarım" (C yolu): sunucu ve anahtar gerektirir, şimdilik yok.
- Yerleşimi düzenlemek (öğeleri sürükleyip taşımak), yeni düzen çizen bir araç.
- Hesap, bulut senkronu, sunucu, PDF.
- Özel gün posterleri (ayrı proje; bu işin üstüne kurulacak).
- Logoların renklendirilmesi: logolar marka olarak sabit kalır.

## Kötü sonuç sayılacak durumlar (anti-hedef)
- Üretilen/özelleştirilen temada yazının okunmaması (düşük kontrast).
- Mevcut 5 tasarımın görünümünün bozulması.
- Tema değişince metnin taşması/alt şeride binmesi.
- Arayüzün yavaşlaması veya karmaşıklaşıp haftalık kullanımı (2 dakika) uzatması: düzenleyici varsayılan olarak kapalı/katlı olmalı.

## Kısıtlar
- Mevcut yığın: derleme adımsız HTML/CSS/JS, klasik `<script>`, UMD-lite dosyalar, `file://` ile çalışmalı, Türkçe arayüz, `node --test` birim testleri + Playwright tarayıcı testleri.
- Tüm kaynaklar paketlenir (ağ yok). Yeni yazı tipleri `css/fonts.css` + `js/embedded.js` (`scripts/build-embedded.py`) yoluyla gömülür; yeni yazı tipleri Türkçe karakterleri (ğ ş ı İ ö ü ç) tam desteklemeli.
- Metin kontrastı: metin/arka plan çiftleri en az **4.5:1** (WCAG AA); üretici ve düzenleyici bunu uygular/uyarır.
- Fotoğraf yüklemesi 1600 px'e küçültülür; poster dışa aktarma süresi bugünkünü belirgin aşmamalı.

## Yaklaşım
Seçilen: **CSS değişkenleri + satır içi (inline) SVG.** Tema, poster kök elemanına satır içi `style="--bg:…; --primary:…"` olarak basılır; poster CSS'i sabit renkler yerine `var(--…)` kullanır. Dışa aktarma zaten poster HTML'ini kullandığı için tema otomatik taşınır.
Bunun gerektirdiği: `assets/arch-mosque.svg` gibi `<img>` ile yüklenen çizimler CSS değişkeni alamaz → çizimler şablon içinde **satır içi SVG** olarak üretilir; yıldız deseni de vurgu renginden türetilir.
Elenen yollar: (1) her tema için ayrı CSS dosyası: çeşit sayısıyla büyür, kullanıcı oluşturamaz; (2) renkleri JS ile metne gömmek: CSS'ten kopar, bakımı zor.
Kullanıcı yönü (A+B birlikte) **sizin seçiminiz**; teknik yaklaşım (CSS değişkenleri) **benim kararım**.

## Parçalar
1. **Tema modeli** (`js/theme.js`, saf mantık): `defaultTheme`, `PRESETS`, `themeToStyle(theme): string`, `validateTheme(obj)` (bozuk/eksik alanları varsayılanla tamamlar, bilinmeyen yazı tipini düşürür), `contrastRatio(hex1,hex2)`, `checkReadable(theme): string[]` (okunmayan çiftler).
2. **Üretici** (`js/theme-gen.js`, saf mantık): `generateTheme(seed): Theme` — hazır paletlerden veya bir ana tondan (HSL türetme) uyumlu palet; yazı tipi ikilisi sabit "güvenli çiftler" listesinden; kontrast sağlanmazsa metin rengi düzeltilir. Aynı tohum → aynı tema.
3. **Şablon refaktörü:** 5 şablonun CSS'i değişkenlere taşınır; varsayılan tema çıktısı bugünkü ekran görüntüleriyle (altın dosyalar) karşılaştırılarak korunur.
4. **Yazı tipleri:** başlık/gövde/el yazısı için bugünkülere ek 3–4 yazı tipi (Türkçe destekli), Arapça için 1 ek seçenek.
5. **Arayüz:** "Görünüm" kartı: tema listesi (küçük önizleme kartları), "Düzenle" (katlanır), "Benzerini üret", "Kaydet", "Dışa aktar/İçe aktar". Saklama: `localStorage` (`poster.themes`, `poster.theme`), hata olursa bellekte.
6. **Dışa aktarma:** gömülü yazı tipleri ve arka plan fotoğrafı için `export.js` güncellenir.

## Benim kararlarım (düzeltilebilir)
- Başlangıç hazır tema sayısı 8, otomatik üretimde "güvenli yazı tipi çifti" sayısı ~6.
- Metin ölçeği %90–%105 ile sınırlı (taşmayı önlemek için), mevcut yerleşim testi tüm temalar için çalıştırılır.
- Kaydedilen temalar tarayıcıya özeldir; paylaşım için JSON dosyası.
- Arka plan fotoğrafı yalnızca "kemerli/konuklu" ve "sade" düzenlerin arka planında kullanılır, üstüne koyulaştırma katmanı konur; okunabilirlik için üst sınır.
- Tema adı en fazla 30 karakter; en fazla 30 kayıtlı tema.

## İnceleme sonrası kararlar (benim kararlarım, hepsi düzeltilebilir)
1. **Belirteç sayısı sabit değil.** Hedefler'deki 8 renk, kullanıcıya gösterilen *ana* renklerdir; şablonlar bunlardan `color-mix()` ile türetilmiş ek tonlar (açık/koyu) ve her düzen kendi rol eşlemesini kullanabilir. Şemada gerekirse daha fazla belirteç tutulur (tahmini ~12). **Varsayılan tema, bugünkü her rengi açıkça tanımlar**; "birebir aynı" şartı altın ekran görüntüleriyle doğrulanır.
2. **Logo yüzeyleri sabit beyaz kalır** (`footer-strip`, siluet-hap `foot`), koyu temalarda da. Logolar marka dosyası olduğu için tema rengini almaz; şeridin kendisi tema belirteci değildir.
3. **Arka plan fotoğrafı kayıtlı temaya girmez, oturumluktur.** Tema JSON'unda ve `localStorage`'da yalnızca ayarlar tutulur (depolama sınırı ve dosya boyutu sorunu olmasın diye); sayfa yenilenince fotoğraf yeniden yüklenir. Sonraki sürümde IndexedDB ile kalıcı yapılabilir.
4. **"Benzerini üret" mevcut temadan başlar:** `generateTheme(seed, base?)`. `base` varsa ton/açıklık küçük kaydırılır ve yazı tipi ikilisi bazen değişir; `base` yoksa tamamen rastgele (ayrı "Şaşırt beni" düğmesi).
5. **Fotoğraf arka planı yalnızca "sade" ve "ayetli" düzenlerde** (koyulaştırma katmanıyla). Silüetli ve konuklu düzenlerin zaten çizimi/fotoğrafı var, onlarda fotoğraf arka planı yok.
6. **Tema genel (tek tema, hangi düzen seçiliyse ona uygulanır).** Hazır temalar `js/theme.js` içindeki `PRESETS`'te; kullanıcı temaları ayrı saklanır. Depoya ekleme: dışa aktarılan JSON'u geliştirici `js/themes.js` içine yapıştırır (arayüzde ek özellik yok).
7. **Altın ekran görüntüleri ilk görevdir:** refaktörden *önce*, mevcut koddan 5 düzen × sabit örnek içerik (kısa hadis, en uzun hadis, ayet+hadis, konuk adı/fotoğrafsız) ile `tests/golden/` altına alınır; refaktör sonrası piksel farkı kabul eşiğinin altında olmalı.

## Builder'a bırakılanlar
Hazır paletlerin tam renk değerleri, seçilecek yazı tipleri, düzenleyici arayüzünün görsel ayrıntıları, altın dosya (ekran görüntüsü) karşılaştırma toleransı.
