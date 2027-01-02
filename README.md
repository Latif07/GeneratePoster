# Poster Hazırlayıcı

**Etkinlik posterini dakikalar içinde hazırlayan tek sayfalık web aracı.** Sabah namazı, bayram namazı, bayramlaşma, kermes, etkinlik ve konferans posterleri: türü ve tasarımı seç, bilgileri yaz, PNG olarak indir. Sunucu, hesap, kurulum yok.

ICMG Enfield Eğitim Merkezi için geliştirildi.

**[▶ Tarayıcıda dene](https://latif07.github.io/GeneratePoster/)**

*In short: a single-page tool that makes event posters and exports them as PNG. No server, no account.*

![Poster Hazırlayıcı ekranı](docs/ekran.jpg)

## Nasıl açılır
- **En kolayı:** `index.html` dosyasına çift tıklayın (Chrome/Safari/Edge). İnternet gerekmez.
- **Telefondan kullanmak için:** klasörü ücretsiz bir yere (örn. GitHub Pages) yükleyin, linki açın.

## Haftalık kullanım (2 dakika)
1. **Tarih ve saat:** tarih (varsayılan: gelecek Pazar) ve namaz saatini yazın (`06:45`).
2. **Tasarım:** küçük önizlemelerden birini seçin. Sağdaki büyük önizleme anında değişir.
3. **Ayet / hadis:** en fazla 2 tane seçin (arama kutusu ve Ayet/Hadis filtresi var).
4. **Özel konuk** tasarımında: konuğun adını yazın, fotoğrafını yükleyin.
5. **PNG olarak indir.** Boyut (A4, Instagram, Story) ve baskı için "2× baskı kalitesi", düğmenin yanındaki boyut seçeneklerinde.

Seyrek kullanılan ayarlar (Görünüm, Kimlik ve alt bilgi, Adres ve tarih) ile Hazır programlar kapalı başlar; başlığına dokununca açılır.

Kendi ayet/hadisinizi "Kendi ayet/hadisini ekle" bölümünden ekleyebilirsiniz (bu tarayıcıda saklanır).

## Görünüm (tema)
Tasarım (düzen) ile görünüm (renk, yazı tipi, desen) ayrıdır: 5 düzen × istediğiniz kadar görünüm.
- **Hazır görünümler:** "Görünüm" bölümünden seçin (Zümrüt, Şafak, Gece Mavisi, Bordo-Altın, Çini Turkuazı, Toprak, Siyah-Altın, Lavanta).
- **Benzerini üret / Şaşırt beni:** seçili görünüme yakın ya da tamamen yeni bir görünüm çıkarır; yazı her zaman okunur kalır.
- **Görünümü düzenle:** 6 ana renk, 4 yazı tipi, desen, metin boyutu (%90–105). Yazı okunmaz hale gelirse uyarı çıkar (indirme yine de yapılır).
- **Kaydet:** bu tarayıcıda en fazla 30 görünüm saklanır. **Dışa aktar / İçe aktar (.json)** ile başka cihaza veya gönüllüye taşıyın.
- **Kalıcı hazır görünüm eklemek:** dışa aktarılan `.json` dosyasındaki tema nesnesini `js/theme.js` içindeki `PRESETS` listesine ekleyin.
- **Arka plan fotoğrafı** yalnızca "Sade" ve "Ayetli" tasarımlarda kullanılır, yalnız bu cihazda saklanır (görünüm dosyasına girmez); koyu fotoğrafta koyulaştırma otomatik artar.
- Logolu alt şeritler her görünümde beyaz kalır (logolar marka dosyasıdır).

## Poster türleri
Sayfanın üstünden poster türünü seçin: **Sabah namazı**, **Bayram namazı**, **Bayramlaşma**, **Kermes**, **Ekstra etkinlik**. Türe göre alanlar değişir:
- **Saat/yer satırları** (bayram namazı en çok 3, bayramlaşma 2, kermes ve etkinlik 3): her satırda etiket (örn. "1. namaz"), saat ve yer. Kermes ve etkinlikte saat aralığı (başlangıç–bitiş). "+ Satır ekle" ile satır eklenir, ✕ ile silinir.
- **Bayram namazı:** Ramazan/Kurban Bayramı seçimi, bayramın 1. günü, tebrik satırı. **Bayramlaşma:** başlık, program/ikram notları (en çok 4). **Kermes:** "Neler var?" listesi (en çok 8), kimin yararına, "Giriş ücretsiz" rozeti. **Ekstra etkinlik:** serbest başlık, açıklama, isteğe bağlı konuk adı ve fotoğrafı.
- Bayram, bayramlaşma, kermes ve etkinlik ortak düzenleri kullanır: **Gün doğumu**, **Kandilli gece**, **Bayraklı şenlik**, **Hilalli panel**, **Altın medalyon**, **Kemerli pencere**, **Kemerli**, **Çerçeveli**, **Çini pano**. Sahne türe göre değişir: bayramda cami, kermeste tezgâhlar, etkinlikte ağaçlı bahçe (`js/templates/ev-sahne.js`, ortak çizimler `js/templates/sahne.js`). **Yıldız rozet** ve **Gece ve hilal** listeden kaldırıldı (`hidden: true`). Görünüm ve arka plan fotoğrafı (Çerçeveli) aynı çalışır.
- Sınırlar: başlık 40, vurgulu kelime 24, etiket 20, yer 40, not satırı 40, tebrik 50, yarar 40, açıklama 200 karakter. İçerik çoksa yazılar otomatik küçülür.
- Bayram tarihleri hesaplanmaz, tarihi siz girersiniz. Girdileriniz tür başına tarayıcıda saklanır.
- İndirilen dosya adı: `bayram-namazi-2027-03-09.png`, `kermes-2026-12-12.png` gibi.
- Yeni tür eklemek: `js/types.js` içine alan listesiyle bir tür tanımı ekleyin; yeni görünüm eklemek için `js/templates/ev-*.js` dosyalarını örnek alın.

## Konferans
Poster türü **Konferans**, konuşmacılı programlar içindir (referans: Konferans afişi).
- **Alanlar:** seri adı, etiket ("KONFERANS"), başlık (zorunlu), vurgulu alt başlık, açıklama satırı, konuşmacı (etiket, unvan, ad, not, **fotoğraf**), tarih, saat (en çok 2 satır, aralık olabilir), mekân ve adres, **QR kod** (link yazın, çevrimdışı üretilir ve taranabilirliği test edilmiştir; not metni değiştirilebilir), rozet (örn. ÜCRETSİZ), isteğe bağlı **ek kurum logosu** (şeffaf PNG en iyisi).
- **3 tasarım:** Büyük konuşmacı, Fotoğraf ve kartlar, Başlık odaklı (arka plan fotoğrafı destekler). Görünüm (renkler, yazı tipleri, düzenleyici) hepsinde çalışır; QR her zaman siyah-beyaz kalır.
- Fotoğraf ve logo da yazılar gibi **yalnız bu cihazda** saklanır (aşağıda "Kalıcılık"). Fotoğraf 1200 px, logo 600 px'e küçültülür.
- Sınırlar: başlık 60, alt başlık 40, açıklama 80, seri adı 50, etiket 20, mekân 60, adres 80, QR bağlantısı 200, QR notu 40, rozet 24, unvan 24, ad 40, konuşmacı notu 60 karakter. İçerik çoksa yazılar otomatik küçülür.
- Dosya adı: `konferans-2026-10-17.png`.

### Ortak yetenekler (sonraki etkinlik türleri de kullanır)
- `js/qr.js` (QR), `js/icons.js` (22 çizgi simge: takvim, saat, konum, telefon, e-posta, web, mikrofon, kişiler, kitap, Kur'an, yemek, çay, tatlı, çocuk, top, mangal, kalp, yıldız, hilal, cami, hediye, müzik), `Poster.types.register` (yeni tür = kendi dosyasında alan listesi + `build`), şemada `photo` ve `image` alan türleri.

## Alt banner (zorunlu)
Her posterin en altında standart ICMG logo bandı bulunur (beyaz şerit, "Islamic Community Millî Görüş", logo; etkinlik Kemerli/Silüetli tasarımlarında ortada adres). Silüetli (saat altta) ve Özel konuklu tasarımlarında renkli saat çubuğu bandın hemen üstündedir. Yeni bir tasarım yazarken `Poster.parts.footerStrip(ekLogo, {address, compact})` kullanın; `tests/banner.e2e.mjs` banda sahip olmayan her tasarımı yakalar.

## Önemli: metinlerin kontrolü
`js/content.js` içindeki ayet ve hadis metinleri hazırlanırken derlenmiştir ve **hepsi `verified: false`** işaretlidir.
Posterde kullanmadan önce hocanızın/imamınızın Arapça metni, mealini ve kaynağı kontrol etmesini rica ediyoruz.
Kontrol edilen kaydın `verified` değerini `true` yapın, hatalı olanı düzeltin.
Kaynağı doğrulanamayan 5 hadis aynı dosyadaki `HELD` listesinde bekler ve sitede görünmez; doğrulananı `CONTENT` listesine taşıyın.

## Logo
Logo, gönderilen örnek posterlerden kırpıldı (`assets/logo-icmg-egitim-merkezi.png`). Baskıda daha net çıkması için
SVG ya da büyük şeffaf PNG dosyasıyla değiştirin, sonra `python3 scripts/build-embedded.py` çalıştırın.

## Yeni tasarım eklemek
1. `js/templates/` altında mevcut bir şablonu kopyalayın (`id`, `name`, `size`, `guest`, `render(state)`).
2. `css/posters.css` içine `.tpl-<id>` kurallarını ekleyin.
3. `index.html` içine `<script src="js/templates/<dosya>.js">` satırını ekleyin.

`state` alanları: `dayName, dayUpper, dateUpper, timeColon, timeDot, items, guestName, guestPhotoUrl, address`.

## Geliştirme
```bash
npm test                          # birim testleri (tema, üretici, saklama, şablonlar)
python3 -m http.server 8765       # ayrı terminalde
node tests/e2e.mjs                # tarayıcı testi (Playwright gerekir)
node tests/theme.e2e.mjs          # görünüm arayüzü testi
node tests/layout.e2e.mjs         # tüm düzen × tema × metin boyutu taşma testi
node tests/golden.mjs check       # eski görünümün bozulmadığı (ekran görüntüsü) testi
node tests/banner.e2e.mjs         # her posterde alt logo bandı zorunlu testi (11 tasarım × 2 tema)
node tests/types.e2e.mjs          # poster türü seçici ve etkinlik formları
node tests/events-layout.e2e.mjs  # etkinlik düzenleri × tema × en uzun içerik taşma testi
node tests/kf.e2e.mjs             # konferans formu, fotoğraf/logo/QR, indirme
node tests/kf-layout.e2e.mjs      # konferans düzenleri × tema × uç içerik taşma testi
node tests/qr.e2e.mjs             # QR kodun gerçekten taranması (jsqr: npm i)
python3 scripts/build-embedded.py # font/logo değişince
```

## Kimlik ve alt bilgi
"Kimlik ve alt bilgi" kartından alt bandın logosu ve yazıları seçilir: şube adı (varsayılan Enfield; "Edmonton" yazarsanız banner ve üst yazı "EDMONTON ŞUBESİ" olur), teşkilat (Şube varsayılan: "ENFIELD ŞUBESİ"; ayrıca Kadınlar Kolları, Gençlik Kolları ve eski Eğitim Merkezi logosu), birim (Eğitim, İrşad, … veya kendi yazınız), web sitesi, sosyal medya, e-posta. Seçim tarayıcıda saklanır, "Varsayılana döndür" ile sıfırlanır. Siluet-hap düzeninde sol tarafta yalnız ICMG yazı logosu vardır, web/sosyal/e-posta satırları orada gösterilmez.

## Tarih ve QR
- **Hicri tarih:** "Adres ve tarih" kartındaki kutu açılınca tarih gösteren düzenlerde (silüetli, hap, etkinlik düzenleri, konferans) hicri tarih küçük bir satır olarak eklenir. Sade, ayetli ve konuklu düzenler tarih göstermediği için etkilenmez.
- **Tarih aralığı:** Kermes, ekstra etkinlik ve konferansta "Bitiş tarihi" doldurulursa "5–7 HAZİRAN 2026" gibi yazılır (bitiş başlangıçtan sonra olmalı).
- **QR kod:** Bayramlaşma, kermes ve ekstra etkinlikte bağlantı yazılırsa posterde QR kod ve not çıkar (konferansta zaten vardı). Bayram namazı ve sabah posterinde QR yoktur.

## Kalıcılık, sıfırlama, uyarı
- Yazdıklarınız (etkinlik formları, sabah saati, seçili ayet/hadis, konuk adı, kimlik, hicri tarih seçeneği) tarayıcıda saklanır; sayfa yenilenince kalır. Fotoğraflar, ek logo ve arka plan fotoğrafı yalnız bu cihazda (tarayıcının IndexedDB deposunda) saklanır, hiçbir yere gönderilmez; kaydedilemezse ekranda uyarı çıkar. Ortak bilgisayarda işiniz bitince kaldırın.
- "Bu posteri sıfırla" seçili türü varsayılana döndürür. Fotoğraf alanlarında yeni dosya seçmek değiştirir, "Varsayılana dön" (konuk ve arka planda "Fotoğrafı kaldır") kaldırır; sıfırlama da o posterin fotoğraflarını siler. Yüklenen fotoğraflar en fazla 2000 piksele küçültülür.
- İçerik alt banda binerse önizlemenin altında "Metni kısaltın" uyarısı çıkar.

## Program listesi ve Haftalık program
- **Program listesi** (Regaib kandili tarzı): büyük başlık, alt başlık, tarih çubuğu, simgeli program maddeleri (7'ye kadar; simge satırdaki sözcüğe göre seçilir: Kur'an→kitap, sohbet, çay/ikram→fincan, tesbih/dua/namaz→tesbih) ve yer çubuğu. Sağ üstte kendi fotoğrafınızı kullanabilirsiniz; boşsa hazır gece/cami çizimi çıkar. İsteğe bağlı QR kodu.
- **Haftalık program**: yeşil başlık ve renkli bölümler (Erkekler, Hanımlar & Genç Kızlar, Herkes, koyu vurgulu Çocuklar). Her satır `Gün | Yer | Etkinlik | Etiket | Saat` biçiminde yazılır (saat `19:30-21:30` ya da `Namaz vaktinde` gibi serbest metin); toplam en fazla 12 satır. Bölüm adı boşsa bölüm başlığı gizlenir; boş bölümler çizilmez.
- Kod: `js/type-liste.js`, `js/templates/lst-parts.js`, `pl-liste.js`, `hf-liste.js`. Testler: `tests/liste.test.js`, `tests/liste-layout.e2e.mjs`.

## Kandil geceleri
**Kandil geceleri** türü: Regaib, Miraç, Berat, Kadir ve Mevlid. Kandil seçilince başlık, alt söz ve "… bağlayan gece" satırı kendiliğinden yazılır; form sıradaki kandil ve tarihiyle açılır, tarih kandile uymuyorsa uyarır (Ümmülkura hesabı; basmadan önce takviminizden kontrol edin). Program boş bırakılırsa poster tebrik afişi olur. Üç düzen: **Mahya**, **Asma kandil**, **Hilal** (`js/type-kandil.js`, `js/templates/kandil.js`, ortak çizimler `js/templates/sahne.js`).

## Hazır programlar
**Şimdilik kapalı:** listede görünmez. Açmak için `js/types.js` içinde `PROGRAMS_ON = true`; yalnız denemek için adresin sonuna `?programlar=1`.

Tür çubuğunun altındaki "Hazır programlar": Eğitime kayıt, Hayır kahvaltısı, Kahvaltılı sohbet, Kapanış programı, Cenaze yıkama semineri, Gençlik buluşması, Ev sohbetleri, Ortaöğretim kampı, Gençlik kampı, Hayırlı gece. Her birinde kendi formu ve iki düzen (Çerçeveli, Renkli başlık) vardır.
- **Fotoğraf kolajı:** Kapanış (3 fotoğraf), Gençlik buluşması (çapraz 2 fotoğraf), kamplar (büyük + küçük) ve diğerlerinde tek fotoğraf yuvası. Yuva boşsa kolaj gizlenir; doldurdukça belirir. Fotoğraf üstüne etiket yazılabilir.
- Kamplarda başlangıç ve bitiş tarihi, her programda QR ve hicri tarih seçenekleri geçerlidir.
- Metin çoksa yazılar kademeli küçülür; yine de sığmazsa önizleme altında uyarı çıkar.

## Çıktı boyutları
"Boyut ve kalite" (telefonda "Boyut") seçeneklerinden A4 baskı (2480 px genişlik; "2×" kutusuyla daha büyük), Instagram 4:5 (1080×1350) ve Story / WhatsApp 9:16 (1080×1920) seçilir. Hazır programlar (Çerçeveli ve Renkli başlık düzenleri) üç boyutu da yerel olarak çizer; içerik boyuta göre yeniden yerleşir ve alt banner her zaman en altta kalır. Sabah, bayram, kermes/etkinlik ve konferans düzenleri yalnızca A4 çıktı verir (diğer boyut düğmeleri pasif görünür).

## Kahvaltı ve davet

Ana listedeki **Kahvaltı ve davet** türü kahvaltı, iftar ve ikram davetleri içindir. On üç düzeni var: Sabah sofrası (gün doğumu), Klasik (kemerli), Tam sayfa fotoğraf, Mozaik, Fotoğraf şeridi, Hatıra fotoğrafları (polaroid), İki sütun, İki fotoğraf (yan yana), Yatay (2000×1500), Daireler, Çerçeveli, Hikaye (1200×2133) ve Kare (1500×1500). Fotoğraf yüklenmeyen alanlarda çizilmiş kahvaltı sofrası görünür (`js/templates/sofra.js`). Fotoğraflar yalnız bu cihazda saklanır.

## Modern düzenler

Sabah namazı için **Şafak** (gün doğumu ve cami), **Safta yeriniz hazır** (seccadeler), **Büyük saat** ve **Hilal** (gece); hazır programlar için **Modern panel** ve **Koyu zemin**; konferans için **Koyu sahne** (perde ve spot ışıkları) ve **Editoryal** düzenleri vardır. Boş kalan alanlarda soluk yıldız filigranı görünür.

Süslü düzenler: sabah namazı için **Çini mihrap** (kandilli kemer), bayram namazı, bayramlaşma ve ekstra etkinlik için **Çini pano** (çini çerçeve). Kodları `js/templates/yeni-sik.js` içindedir.

## Testler
`npm ci && npx playwright install chromium && npm test` birim testlerini ve `tests/*.e2e.mjs` tarayıcı testlerini çalıştırır (8765 portunu kullanır); `js/` satır kapsamı %90'ın altındaysa başarısız olur. Yalnız birim testleri: `npm run test:unit`. `tests/golden.mjs` yerel kontroldür.

## Diğer uygulamalarımız

| Uygulama | Ne işe yarar? | Bağlantı |
|---|---|---|
| **Kur'an Yolum** | Kur'an okumayı ve tecvidi adım adım öğretir | [Tarayıcıda dene](https://latif07.github.io/tecvid-ogren/) · [Android APK](https://github.com/Latif07/tecvid-ogren/releases/latest/download/tecvid-ogren.apk) |
| **Siyer Yolum** | Peygamberimizin hayatı ve dört halife dönemi | [Tarayıcıda dene](https://latif07.github.io/siyer-yolum/) · [Android APK](https://github.com/Latif07/siyer-yolum/releases/latest/download/siyer-yolum.apk) |
| **Davetli** | Etkinlikler için oturma planı | [Tarayıcıda dene](https://latif07.github.io/davetli/) |
| **Emoji Dedektif** | Çocuklar için emoji bulmaca oyunu | [Tarayıcıda dene](https://latif07.github.io/emoji-dedektif/) |

Bütün çalışmalar: [LT Digital](https://ltdigital.pages.dev)
