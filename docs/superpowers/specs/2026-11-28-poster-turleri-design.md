# Poster Türleri (Bayram namazı, Bayramlaşma, Kermes, Ekstra etkinlik) — Kısa Tasarım

Kullanıcı soruları atlayıp "Başla" dedi; önerilen alanlar onaylanmış sayıldı, tek ek bilgi: **saat/yer birden fazla olabilir (1–2, bazen daha fazla)**.

## Amaç
Sayfanın en üstünde **Poster türü** seçimi: Sabah namazı (mevcut), Bayram namazı, Bayramlaşma, Kermes, Ekstra etkinlik. Tür seçilince altındaki alanlar o türe göre değişir; tasarım ve görünüm seçilir; poster PNG olarak iner.

## Hedefler
- Tür seçici + her türe özel form (şemadan üretilir).
- **Saat/yer satırları**: 1–3 satır, her satırda isteğe bağlı etiket, saat (kermes/etkinlikte saat aralığı), yer.
- 3 yeni **genel etkinlik tasarımı** (çerçeveli A4, kemerli panel, şeritli silüet); dört yeni türün hepsi bunları kullanır, türe göre başlık/motif/varsayılan metin değişir.
- Mevcut görünüm (tema) sistemi, arka plan fotoğrafı ve düzenleyici tüm türlerde aynen çalışır.
- Sabah namazı akışı ve 5 tasarımı değişmez (altın görüntüler korunur).

## Hedef olmayanlar
Bayram tarihlerini otomatik hesaplama (tarih elle girilir), yeni tema/yazı tipi, kandil türleri (sonraki iş; aynı sistemle eklenebilir), PDF.

## Türlere göre alanlar (yeni türler)
- **Bayram namazı:** bayram (Ramazan/Kurban), tarih, namaz saatleri (1–3: etiket, saat, yer), tebrik satırı.
- **Bayramlaşma:** başlık, tarih, saat/yer satırları (1–2), program/ikram notları (≤4 satır), tebrik.
- **Kermes:** başlık, tarih, saat aralığı satırları (1–3, gün etiketi + yer), "neler var" listesi (≤8), kimin yararına, "Giriş ücretsiz" rozeti.
- **Ekstra etkinlik:** başlık, vurgu kelimesi, tarih, satırlar (1–3), açıklama (≤200 karakter), isteğe bağlı konuk adı + fotoğraf.
Ortak: adres şeridi ve logo (değişmez), görünüm (tema).

## Yaklaşım (benim kararım)
Tür tanımları ve alan şeması `js/types.js`'te; `buildEventState` saf mantık (testli); şablonlar mevcut `render(state)` sözleşmesini kullanır, `types: [...]` alanıyla hangi türlere ait olduğunu söyler; arayüz formu şemadan üretir. Motifler (cami, hilal-yıldız, kermes çadırı/bayrakları, sekizgen yıldız) satır içi SVG, tema değişkenleriyle boyanır.
Elenen: her tür için ayrı sayfa/ayrı tasarım dosyaları (kopya kod, görünüm sistemini bölerdi).
