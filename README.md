# Cüzdanım 👛

**Kişisel bütçe, gelir-gider ve birikim takip uygulaması.** Telefona uygulama gibi kurulur (PWA), internetsiz çalışır, hiçbir sunucuya veri göndermez.

🔗 **Canlı demo:** https://inciozyer.github.io/cuzdanim-butce-hesaplama-/

<p align="center">
  <img src="docs/ekran-goruntuleri/1-ana-ekran.png" width="230" alt="Ana ekran: aylık bütçe kartı, kumbaralar ve hızlı ekleme" />
  <img src="docs/ekran-goruntuleri/3-istatistik.png" width="230" alt="İstatistikler: kategori dağılımı halka grafiği" />
  <img src="docs/ekran-goruntuleri/5-koyu-tema.png" width="230" alt="Koyu tema" />
</p>

---

## 🚀 Özellikler

### Günlük takip
- **📅 Aylık görünüm:** Bütçe her ay yeniden başlar; ay seçiciyle geçmiş aylara dönülebilir.
- **💸 Gelir + gider:** Kalan bakiye = aylık bütçe + gelirler − giderler.
- **🧮 Günlük harcama limiti:** "Ay sonuna 26 gün var, günde ~398 ₺ harcayabilirsin."
- **⚡ Hızlı ekleme:** Sık girilen işlemler (Benzin, Kahve…) tek dokunuşla son tutarıyla forma dolar.
- **🗓️ Güne göre gruplanmış liste:** "Bugün / Dün / 4 Aralık Cuma" başlıkları ve günlük toplamlar.
- **🔍 Arama ve filtre:** İsim ve notlarda arama, tür/kategori filtresi, sıralama, "tüm aylarda göster".
- **✏️ Düzenleme ve geri alma:** Yanlışlıkla silinen işlem "Geri Al" ile kurtarılır.

### Planlama
- **🚦 Kategori limitleri:** Her kategoriye aylık limit; %80'e gelince ve aşınca uyarı.
- **🔄 Düzenli işlemler:** Kira, fatura, abonelik gibi giderler ve maaş gibi gelirler her ay otomatik işlenir. Durdur/devam ettir, sıradaki tarih, uygulama açılmasa bile kaçırılan ayların sonradan işlenmesi, 31'i olmayan aylarda ayın son günü.
- **🎯 Kumbaralar:** Birikim hedefleri, isteğe bağlı hedef tarihi ve "ayda ne kadar biriktirmelisin" hesabı.

### Analiz
- **📊 İstatistikler:** Kategori dağılımı, geçen aya göre değişim, günlük ortalama, limit durumu, son 6 ayın gelir/gider grafiği.

### Ayarlar ve veri güvenliği
- **🏷️ Kategori yönetimi:** Ekle, yeniden adlandır (eski kayıtlar da güncellenir), sil (kayıtlar "Diğer"e taşınır).
- **🙈 Tutarları gizle:** Yanında biri varken tüm tutarlar tek dokunuşla bulanıklaşır.
- **💾 Yedekle / geri yükle:** Tüm veriler tek bir JSON dosyasında; 30 günü geçince hatırlatma.
- **📥 Excel (CSV) dışa aktarma:** Türkçe Excel ayarlarıyla doğrudan açılır.
- **🌓 Koyu / açık tema**, **📱 PWA** (ana ekrana eklenir, çevrimdışı çalışır).

## 📸 Ekran Görüntüleri

| İşlem geçmişi | Limitler ve 6 aylık grafik | Limit uyarısı |
| :---: | :---: | :---: |
| <img src="docs/ekran-goruntuleri/2-islem-gecmisi.png" width="230" alt="Güne göre gruplanmış işlem geçmişi" /> | <img src="docs/ekran-goruntuleri/4-limitler-grafik.png" width="230" alt="Son 6 ay grafiği ve kategori limitleri" /> | <img src="docs/ekran-goruntuleri/8-limit-uyarisi.png" width="230" alt="Kategori limitine yaklaşınca çıkan uyarı" /> |

| Düzenli işlemler | Ayarlar |
| :---: | :---: |
| <img src="docs/ekran-goruntuleri/6-duzenli-islemler.png" width="230" alt="Otomatik sabit giderler ve düzenli gelirler" /> | <img src="docs/ekran-goruntuleri/7-ayarlar.png" width="230" alt="Tema, tutarları gizle ve kategori yönetimi" /> |

## 🛠️ Teknolojiler

| | |
| --- | --- |
| Arayüz | React 19 (useReducer, lazy/Suspense, useMemo, useDeferredValue) |
| Derleme | Vite, vite-plugin-pwa |
| Stil | Saf CSS (CSS değişkenleri, Flexbox, Grid, animasyonlar) |
| Grafikler | Harici kütüphane olmadan saf SVG |
| İkonlar | React Icons |
| Veri | Tarayıcının localStorage'ı |
| Test | Node'un yerleşik test aracı (`node --test`) |
| CI/CD | GitHub Actions → GitHub Pages |

## 💻 Kurulum

```bash
git clone https://github.com/inciozyer/cuzdanim-butce-hesaplama-.git
cd cuzdanim-butce-hesaplama-
npm install
npm run dev
```

Tarayıcıda http://localhost:5173/ adresini açın.

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu |
| `npm test` | Birim testleri (ek paket gerekmez) |
| `npm run lint` | Kod denetimi |
| `npm run build` | Yayın için derleme (`dist/`) |
| `npm run preview` | Derlenmiş hali yerelde dener; PWA kurulumu ve çevrimdışı çalışma burada test edilir |

## 📁 Klasör Yapısı

```
src/
  App.jsx                 Ana bileşen, sekmeler, state
  components/             Arayüz bileşenleri (BakiyeKarti, Kumbaralar, IslemFormu, IslemListesi,
                          AboneliklerSekmesi, IstatistiklerSekmesi, AyarlarSekmesi, Grafikler, Modal…)
  hooks/useBugun.js       Gece yarısı ve uygulamaya dönüşte güncellenen "bugün"
  lib/veri.js             Veri modeli, reducer, eski sürümden veri taşıma, düzenli işlem mantığı
  lib/tarih.js            Yerel saate göre tarih yardımcıları
  lib/format.js           Para biçimi, Türkçe sayı girişi (12,50 / 1.250,75)
  lib/disaAktar.js        CSV ve JSON yedek
  lib/kategori.js         Kategori renkleri
tests/                    Veri mantığının birim testleri
.github/workflows/        CI (lint + test + build) ve GitHub Pages yayını
docs/ekran-goruntuleri/   README görselleri
```

## 🌐 Yayınlama

`main` dalına her push'ta GitHub Actions uygulamayı test edip derler ve GitHub Pages'te yayınlar. İlk kurulumda bir kez: **Settings → Pages → Source: GitHub Actions**.

## 🔒 Gizlilik

Tüm veriler yalnızca kullanılan cihazın tarayıcısında saklanır; hiçbir sunucuya gönderilmez. Bu yüzden telefon değiştirmeden ya da tarayıcı verilerini silmeden önce **Ayarlar → Yedek Al** ile yedek alınmalıdır.

## 🔁 Sürüm Notları

**v2.1** — Kategori limitleri, düzenli gelir, Ayarlar ekranı, hızlı ekleme, güne göre liste, tüm aylarda arama, tutarları gizle, kumbara hedef tarihi, yedek hatırlatıcı, birim testleri, CI ve GitHub Pages.

**v2.0** — Aylık görünüm, gelir kaydı, işlem düzenleme ve geri alma, kumbaradan para çekme, yedekleme, son 6 ay grafiği. Recharts yerine SVG grafikler (daha küçük uygulama), yerel saat düzeltmesi, sabit giderlerin çift eklenme hatası düzeltmesi. Önceki sürümün verileri ilk açılışta otomatik taşınır; eski "toplam bütçe" artık aylık bütçe olarak kullanılır.
