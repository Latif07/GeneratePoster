# Sabah Namazı Poster Üretici — Tasarım

## Amaç
ICMG Enfield camisi her hafta sabah namazı posteri hazırlıyor. Haftadan haftaya sadece saat/tarih ve ayet/hadis değişiyor.
Hedef: saati girip ayet/hadis seçince, seçilen tasarımda hazır posteri resim olarak indirmek. Haftalık iş 2 dakikaya insin.

## Hedefler
- Tek sayfalık, sunucusuz site (tarayıcıda çalışır, telefondan da kullanılır).
- Çıktı: yüksek çözünürlüklü PNG (baskı/WhatsApp/Instagram için yeterli). PDF şimdilik yok.
- Birden çok tasarım; yan yana küçük önizlemeden seçilir.
- Ayet/hadis listesi: sabah namazı konulu, kaynaklı, aranabilir; 1-2 tane seçilebilir (ayet için Arapça + meal).
- Sabit kimlik: ICMG / Enfield Eğitim Merkezi logoları, isim, adres, web sitesi her tasarımda aynı.
- Konuklu poster: konuşmacı adı + fotoğraf yükleme.

## Hedef olmayanlar
PDF, kullanıcı hesabı, sunucu/veritabanı, namaz vakti hesaplama (saat elle girilir).

## Yaklaşım (seçilen: A)
A) Tek sayfa HTML/CSS/JS, poster tarayıcıda çizilir, PNG olarak iner. Seçildi: en basit, ücretsiz, bakımsız.
B) Sunucuda üretim (PNG/PDF). Elendi: haftalık poster için fazla ağır.

## Parçalar
1. **Form:** gün/tarih, saat, tasarım, ayet/hadis seçimi, (konuklu şablonda) konuşmacı adı ve foto, adres düzenleme.
2. **Şablonlar** (her biri bağımsız bir HTML/CSS bloğu, listeye yenisi eklenebilir):
   - Örneklerden 4 tasarım: sade çerçeve, ayetli, cami silüetli (saat alt şeritte / saat tarih kutusunda), özel konuklu.
   - Örneklerle sınırlı kalmamak için ek yeni tasarımlar (ör. koyu yeşil gece/şafak teması, ince desenli sade tasarım). Sayısı ve görünümü benim kararım, ilk sürümde gösteririm.
3. **İçerik listesi:** ayrı bir veri dosyası (ayet/hadis, Türkçe, Arapça, kaynak). Siteden eklenebilir/silinebilir, tarayıcıda saklanır.
4. **Dışa aktarma:** poster 1500×2000 (3:4) ve A4 oranı için ayrı boyutlar; PNG indirme düğmesi.
5. **Varlıklar:** yazı tipleri (serif başlık, el yazısı, Arapça) siteyle paketlenir, çevrimdışı da aynı görünür. Logolar: şimdilik gönderdiğiniz posterlerden kırpılır, daha net SVG/PNG gönderirseniz değiştirilir.

## Benim kararlarım (düzeltilebilir)
- Saat biçimi şablona göre 06:45 / 06.10 (örneklerdeki gibi), form tek biçim kabul eder.
- Ayet/hadis metinlerini ben derlerim; yayından önce sizin/hocanızın kontrolü gerekir.
- Renk paleti örneklerdeki gibi: krem, koyu yeşil, altın/bakır.
- Dosya adı: `sabah-namazi-2026-11-29.png` gibi tarihle.

## Builder'a bırakılanlar
Düzen ince ayarları, yeni şablonların görsel detayları, listenin ilk içeriği.
