# Sabah Namazı Poster

ICMG Enfield Eğitim Merkezi için haftalık sabah namazı posterini hazırlayan tek sayfalık site.
Sunucu, hesap, kurulum yok. Çıktı: PNG resim.

## Nasıl açılır
- **En kolayı:** `index.html` dosyasına çift tıklayın (Chrome/Safari/Edge). İnternet gerekmez.
- **Telefondan kullanmak için:** klasörü ücretsiz bir yere (örn. GitHub Pages) yükleyin, linki açın.

## Haftalık kullanım (2 dakika)
1. **Tarih ve saat:** tarih (varsayılan: gelecek Pazar) ve namaz saatini yazın (`06:45`).
2. **Tasarım:** küçük önizlemelerden birini seçin. Sağdaki büyük önizleme anında değişir.
3. **Ayet / hadis:** en fazla 2 tane seçin (arama kutusu ve Ayet/Hadis filtresi var).
4. **Özel konuk** tasarımında: konuğun adını yazın, fotoğrafını yükleyin.
5. **PNG olarak indir.** Baskı için "2× baskı kalitesi" kutusunu işaretleyin.

Kendi ayet/hadisinizi "Kendi ayet/hadisini ekle" bölümünden ekleyebilirsiniz (bu tarayıcıda saklanır).

## Önemli: metinlerin kontrolü
`js/content.js` içindeki ayet ve hadis metinleri hazırlanırken derlenmiştir ve **hepsi `verified: false`** işaretlidir.
Posterde kullanmadan önce hocanızın/imamınızın Arapça metni, mealini ve kaynağı kontrol etmesini rica ediyoruz.
Kontrol edilen kaydın `verified` değerini `true` yapın, hatalı olanı düzeltin.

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
npm test                          # birim testleri
python3 -m http.server 8765       # ayrı terminalde
node tests/e2e.mjs                # tarayıcı testi (Playwright gerekir)
python3 scripts/build-embedded.py # font/logo değişince
```
