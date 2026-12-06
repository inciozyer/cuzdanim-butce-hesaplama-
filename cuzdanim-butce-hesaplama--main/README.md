# Cüzdanım 👛 — Kişisel Finans ve Bütçe Takip Uygulaması

Cüzdanım; günlük harcamaları, gelirleri, aylık sabit giderleri ve birikim hedeflerini tek ekrandan yönetmeyi sağlayan, mobil öncelikli (mobile-first) bir React uygulamasıdır. Sunucu ya da veritabanı gerektirmez; tüm veriler tarayıcının yerel hafızasında (localStorage) saklanır.

## 🚀 Özellikler

**Takip**
- **📅 Aylık görünüm:** Bütçe her ay için geçerlidir; ay seçiciyle geçmiş aylara dönülebilir.
- **💸 Gelir + Gider:** Kalan = aylık bütçe + gelir − gider.
- **⚡ Hızlı ekleme:** Sık girilen işlemler (ör. Benzin) tek dokunuşla son tutarıyla forma dolar.
- **🗓️ Güne göre liste:** İşlemler "Bugün / Dün / 4 Aralık Cuma" başlıklarıyla gruplanır, her günün toplamı görünür.
- **🔍 Arama ve filtre:** İsim/notta arama, tür ve kategori filtresi, sıralama, "tüm aylarda göster".
- **✏️ Düzenleme ve geri alma:** Silinen işlem birkaç saniye içinde "Geri Al" ile kurtarılır.

**Planlama**
- **🚦 Kategori limitleri:** Her gider kategorisine aylık limit; %80'e gelince ve aşınca uyarı.
- **🧮 Günlük harcama limiti:** Ay sonuna kalan güne göre günde ne kadar harcanabileceği.
- **🔄 Düzenli işlemler:** Kira, fatura, abonelik gibi giderler ve maaş gibi gelirler her ay otomatik işlenir. Durdur/devam, sıradaki tarih, kaçırılan ayların geriye dönük işlenmesi, kısa aylarda doğru gün.
- **🎯 Kumbaralar:** Birikim hedefi, isteğe bağlı hedef tarihi ve "ayda ne kadar biriktirmeliyim" hesabı; para ekleme/çekme.

**Analiz**
- **📊 İstatistikler:** Kategori dağılımı, geçen aya göre değişim, günlük ortalama, limit durumu, son 6 ayın gelir/gider grafiği.

**Ayarlar ve veri**
- **🏷️ Kategori yönetimi:** Kategori ekleme, yeniden adlandırma (eski kayıtlar da güncellenir), silme (kayıtlar "Diğer"e taşınır).
- **🙈 Tutarları gizle:** Yanında biri varken tüm tutarlar bulanıklaşır.
- **💾 Yedekle / Geri yükle:** Tek JSON dosyası; 30 günü geçince yedek hatırlatıcısı.
- **📥 CSV dışa aktarma:** Excel'in Türkçe ayarlarıyla doğrudan açılır.
- **🌓 Koyu / açık tema** ve **📱 PWA** (telefona kurulur, çevrimdışı çalışır).

## 🛠️ Teknolojiler

- React 19 (useReducer, lazy/Suspense, useMemo, useDeferredValue)
- Vite + vite-plugin-pwa
- React Icons
- Saf CSS (CSS değişkenleri, Flexbox, Grid, animasyonlar)
- Grafikler: harici kütüphane olmadan saf SVG

## 📁 Klasör Yapısı

```
src/
  App.jsx                 Ana bileşen, sekmeler, state
  components/             Arayüz bileşenleri (BakiyeKarti, Kumbaralar, IslemFormu, AyarlarSekmesi, ...)
  hooks/useBugun.js       Gece yarısı / uygulamaya dönüşte güncellenen "bugün"
  lib/veri.js             Veri modeli, reducer, eski sürümden veri taşıma, abonelik mantığı
  lib/tarih.js            Yerel saate göre tarih yardımcıları
  lib/format.js           Para biçimi, Türkçe sayı girişi
  lib/disaAktar.js        CSV ve JSON yedek
  lib/kategori.js         Kategori renkleri
tests/                    Veri mantığının birim testleri (npm test)
.github/workflows/        CI ve GitHub Pages yayını
```

## 💻 Kurulum

```bash
npm install
npm run dev
```

Tarayıcıda http://localhost:5173/ adresini açın.

Testleri çalıştırmak için (ek paket gerekmez, Node'un kendi test aracı):

```bash
npm test
```

PWA'yı (kurulum ve çevrimdışı çalışma) denemek için:

```bash
npm run build
npm run preview
```

## 🌐 GitHub Pages'te yayınlama

Depoda `.github/workflows/deploy.yml` hazır. Bir kez GitHub'da **Settings → Pages → Source: GitHub Actions** seçildikten sonra `main` dalına her push'ta uygulama otomatik derlenip `https://KULLANICI_ADI.github.io/DEPO_ADI/` adresinde yayınlanır. `ci.yml` ise her push'ta lint, test ve derlemeyi kontrol eder.

## 🔁 Eski sürümden geçiş

Önceki sürümün kayıtları (`butce`, `harcamalar`, `kategoriler`, `abonelikler`, `hedefler`) ilk açılışta otomatik olarak yeni biçime (`cuzdanim_veri`) taşınır; eski anahtarlar silinmez. Eski "toplam bütçe" artık **aylık bütçe** olarak kullanılır.
