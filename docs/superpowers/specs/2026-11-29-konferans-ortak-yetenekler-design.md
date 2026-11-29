# Konferans türü + ortak yetenekler — Kısa Tasarım

Kullanıcı kararı: **her etkinlik için ayrı form ve ayrı tasarımlar** (blok sistemi seçilmedi). Sıra: 1 Konferans + ortak yetenekler, 2 Kurs/Eğitim kaydı, 3 Piknik/Program, 4 İftar daveti, 5 Kermes/Çarşı (fotoğraflı/simgeli yeni tasarımlar), 6 Yatay formatlar. Bu belge **birinci işi** kapsar ("Evet" ile onaylandı).

## Amaç
Referans konferans posterindeki gibi konuşmacılı programlar için ayrı bir tür; sonraki türlerin de kullanacağı ortak yetenekler.

## Ortak yetenekler (sonraki türler de kullanır)
- **QR kod:** link yazılınca çevrimdışı üretilir (satır içi SVG, her zaman siyah-beyaz ve sessiz bölgeli: taranabilirlik temaya bağlı değildir). Kütüphane: `qrcode-generator` (MIT), `vendor/` altında.
- **Simge kütüphanesi:** ~20 el çizimi satır içi SVG simge (takvim, saat, konum, telefon, e-posta, web, mikrofon, kişiler, kitap, Kur'an, yemek, çay, tatlı, çocuk, top, mangal, kalp, yıldız, hilal, cami…), tema renginde.
- **Fotoğraf ve logo yükleme alanları** şemada (`photo`, `image` alan türleri): oturumluk, tür başına anahtarla; fotoğraf 1200 px, logo 600 px'e küçülür, **logo PNG/SVG şeffaflığını korur**.
- **Tür kayıt sistemi:** `Poster.types.register(def)`; her tür kendi dosyasında alan şemasını ve kendi `build(values, ctx)` fonksiyonunu tanımlar (mevcut 4 tür aynen kalır).

## Konferans türü
- **Alanlar:** seri adı (isteğe bağlı), etiket (varsayılan "KONFERANS"), başlık (zorunlu, ≤60), vurgulu alt başlık (≤40), açıklama satırı (≤80), konuşmacı (etiket "Konuşmacı", unvan ≤24, ad ≤40, not ≤60, fotoğraf), tarih, saat satırları (1–2, aralık olabilir), mekân (≤60) ve mekân adresi (≤80), QR (link ≤200, not ≤40, varsayılan "QR kodu okut ve ücretsiz kayıt ol!"), rozet (≤24, örn. "ÜCRETSİZ"), ek kurum logosu (isteğe bağlı).
- **3 tasarım (A4 dikey 1414×2000):** `kf-buyuk` (büyük konuşmacı fotoğrafı, referans ruhunda), `kf-kart` (kare fotoğraf + bilgi kartları), `kf-sade` (başlık odaklı, çerçeveli).
- Görünüm (tema) sistemi, QR hariç tüm renklerde çalışır; logo yüzeyleri beyaz kalır; yazı sınırları aşılınca küçülür; düzen testi tüm temalar × uç içerik.

## Hedef olmayanlar
Arka planı silinmiş (kesme) konuşmacı fotoğrafı, çoklu konuşmacı (sonraki sürüm), yatay format (6. iş), diğer türler.

## Yaklaşım (benim kararım)
Her tür ayrı dosya (`js/type-<ad>.js`) + üç şablon (`js/templates/<kısa>-*.js`); ortak parçalar `parts.js`/`qr.js`/`icons.js`. Elenen: tek dev genel form (türler birbirinden çok farklı).
