import { lazy, Suspense, useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { FaList, FaChartPie, FaMoon, FaSun, FaSync, FaCog, FaTimes } from 'react-icons/fa';
import BakiyeKarti from './components/BakiyeKarti';
import Kumbaralar from './components/Kumbaralar';
import IslemFormu from './components/IslemFormu';
import IslemListesi from './components/IslemListesi';
import Bildirim from './components/Bildirim';
import useBugun from './hooks/useBugun.js';
import { veriReducer, veriyiYukle, veriyiKaydet, temayiYukle, TEMA_ANAHTARI, kategoriHarcamasi, sikKullanilanlar } from './lib/veri.js';
import { yedekIndir } from './lib/disaAktar.js';
import { para, topla } from './lib/format.js';
import { ayKaydir, tarihtenAy } from './lib/tarih.js';
import './App.css';

// Sık açılmayan sekmeler ayrı dosyalara bölünür → ilk açılış daha hızlı.
const AboneliklerSekmesi = lazy(() => import('./components/AboneliklerSekmesi'));
const IstatistiklerSekmesi = lazy(() => import('./components/IstatistiklerSekmesi'));
const AyarlarSekmesi = lazy(() => import('./components/AyarlarSekmesi'));

const SEKME_ANAHTARI = 'aktifSekme';
const SEKMELER = [
  { id: 'islemler', ad: 'İşlemler', Ikon: FaList },
  { id: 'abonelikler', ad: 'Düzenli', Ikon: FaSync },
  { id: 'istatistikler', ad: 'İstatistik', Ikon: FaChartPie },
  { id: 'ayarlar', ad: 'Ayarlar', Ikon: FaCog },
];

const lsOku = (anahtar, varsayilan) => {
  try {
    const v = localStorage.getItem(anahtar);
    return v == null ? varsayilan : JSON.parse(v);
  } catch {
    return varsayilan;
  }
};
const lsYaz = (anahtar, deger) => {
  try { localStorage.setItem(anahtar, JSON.stringify(deger)); } catch { /* depolama dolu */ }
};

const gunFarki = (a, b) => Math.round((new Date(`${a}T12:00:00`) - new Date(`${b}T12:00:00`)) / 86_400_000);

export default function App() {
  const bugun = useBugun();
  // İlk yüklemede vadesi gelmiş sabit giderler de işlenir (saf fonksiyon → StrictMode'da çift eklenmez)
  const [veri, dispatch] = useReducer(veriReducer, bugun, (b) => veriReducer(veriyiYukle(), { tip: 'ABONELIK_ISLE', bugun: b }));
  const [koyuTema, setKoyuTema] = useState(temayiYukle);
  const [aktifSekme, setAktifSekme] = useState(() => {
    const s = lsOku(SEKME_ANAHTARI, 'islemler');
    return SEKMELER.some((x) => x.id === s) ? s : 'islemler';
  });
  const [gizli, setGizli] = useState(() => lsOku('gizli', false) === true);
  const [sonYedek, setSonYedek] = useState(() => lsOku('sonYedek', ''));
  const [yedekErtele, setYedekErtele] = useState(() => lsOku('yedekErtele', ''));
  const [ay, setAy] = useState(() => bugun.slice(0, 7));
  const [duzenlenen, setDuzenlenen] = useState(null);
  const [bildirim, setBildirim] = useState(null);

  const bildir = useCallback((b) => setBildirim({ ...b, anahtar: Date.now() }), []);
  const bildirimKapat = useCallback(() => setBildirim(null), []);

  // Veriyi kaydet (sadece veri değişince; eskiden tema değişince bile her şey yeniden yazılıyordu)
  useEffect(() => {
    if (!veriyiKaydet(veri)) queueMicrotask(() => bildir({ mesaj: 'Veriler kaydedilemedi! Tarayıcı depolaması dolu olabilir.', hata: true }));
  }, [veri, bildir]);

  useEffect(() => {
    lsYaz(TEMA_ANAHTARI, koyuTema);
    document.documentElement.classList.toggle('koyu', koyuTema);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', koyuTema ? '#050c17' : '#e0f0fa');
  }, [koyuTema]);

  useEffect(() => { lsYaz(SEKME_ANAHTARI, aktifSekme); }, [aktifSekme]);
  useEffect(() => {
    lsYaz('gizli', gizli);
    document.documentElement.classList.toggle('gizli', gizli);
  }, [gizli]);

  const yedekAlindi = useCallback(() => {
    setSonYedek(bugun);
    lsYaz('sonYedek', bugun);
  }, [bugun]);
  const yedegiErtele = () => {
    const d = new Date(`${bugun}T12:00:00`);
    d.setDate(d.getDate() + 7);
    const t = d.toISOString().slice(0, 10);
    setYedekErtele(t);
    lsYaz('yedekErtele', t);
  };
  // 20+ işlem varken 30 günden uzun süredir yedek alınmadıysa hatırlat
  const yedekHatirlat = veri.islemler.length >= 20
    && (!sonYedek || gunFarki(bugun, sonYedek) > 30)
    && (!yedekErtele || yedekErtele <= bugun);

  const sikKullanilan = useMemo(() => sikKullanilanlar(veri.islemler, bugun), [veri.islemler, bugun]);

  // Gün değiştiğinde (gece yarısı / uygulamaya geri dönüldüğünde) vadesi gelen sabit giderleri düş
  useEffect(() => { dispatch({ tip: 'ABONELIK_ISLE', bugun }); }, [bugun]);

  // Bu ayı görüntülerken ay değişirse yeni aya geç
  const buAy = bugun.slice(0, 7);
  const [oncekiBuAy, setOncekiBuAy] = useState(buAy);
  if (oncekiBuAy !== buAy) {
    setOncekiBuAy(buAy);
    if (ay === oncekiBuAy) setAy(buAy);
  }

  const ayIslemleri = useMemo(() => veri.islemler.filter((i) => tarihtenAy(i.tarih) === ay), [veri.islemler, ay]);
  const { gelir, gider } = useMemo(() => ({
    gelir: topla(ayIslemleri.filter((i) => i.tip === 'gelir')),
    gider: topla(ayIslemleri.filter((i) => i.tip === 'gider')),
  }), [ayIslemleri]);

  // Eklenen/düzenlenen gider, kategorinin aylık limitinin %80'ini veya tamamını ilk kez geçiyorsa uyar
  const limitKontrol = (islem, eski) => {
    const limit = veri.kategoriLimitleri[islem.kategori];
    if (islem.tip !== 'gider' || !limit) return null;
    const islemAyi = tarihtenAy(islem.tarih);
    let once = kategoriHarcamasi(veri.islemler, islemAyi, islem.kategori);
    if (eski && eski.tip === 'gider' && eski.kategori === islem.kategori && tarihtenAy(eski.tarih) === islemAyi) once -= eski.miktar;
    const sonra = once + islem.miktar;
    if (sonra > limit && once <= limit) return { mesaj: `⚠️ ${islem.kategori} limitini ${para(sonra - limit)} aştın!`, uyari: true, sure: 6000 };
    if (sonra >= limit * 0.8 && once < limit * 0.8) return { mesaj: `${islem.kategori} limitinin %${Math.round((sonra / limit) * 100)}'ine ulaştın (${para(limit - sonra)} kaldı)`, uyari: true, sure: 6000 };
    return null;
  };

  const islemKaydet = (islem, yeniKategori) => {
    const uyari = limitKontrol(islem, islem.id ? veri.islemler.find((i) => i.id === islem.id) : null);
    if (yeniKategori) dispatch({ tip: 'KATEGORI_EKLE', ad: islem.kategori, gelir: islem.tip === 'gelir' });
    if (islem.id) {
      dispatch({ tip: 'ISLEM_GUNCELLE', islem });
      setDuzenlenen(null);
      bildir(uyari ?? { mesaj: 'İşlem güncellendi' });
    } else {
      dispatch({ tip: 'ISLEM_EKLE', islem });
      if (uyari) bildir(uyari);
      // Eklenen işlem başka aya aitse oraya geç ki kullanıcı kaybolduğunu sanmasın
      if (tarihtenAy(islem.tarih) !== ay) setAy(tarihtenAy(islem.tarih));
    }
  };

  const islemSil = useCallback((islem) => {
    dispatch({ tip: 'ISLEM_SIL', id: islem.id });
    setDuzenlenen((d) => (d?.id === islem.id ? null : d));
    bildir({ mesaj: `"${islem.isim}" silindi`, geriAl: () => dispatch({ tip: 'ISLEM_GERI_YUKLE', islem }), sure: 6000 });
  }, [bildir]);

  const islemDuzenle = useCallback((islem) => {
    setDuzenlenen(islem);
    window.scrollTo({ top: document.querySelector('.icerik')?.offsetTop ?? 0, behavior: 'smooth' });
  }, []);

  const ayDegistir = (fark) => {
    const yeni = ayKaydir(ay, fark);
    if (yeni <= buAy) setAy(yeni);
  };

  return (
    <div className="app-container">
      <header className="ust-bar">
        <h1>Cüzdanım 👛</h1>
        <button type="button" className="tema-buton" onClick={() => setKoyuTema((t) => !t)} aria-label={koyuTema ? 'Açık temaya geç' : 'Koyu temaya geç'}>
          {koyuTema ? <FaSun /> : <FaMoon />}
        </button>
      </header>

      <BakiyeKarti
        ay={ay}
        onAyDegistir={ayDegistir}
        bugun={bugun}
        aylikButce={veri.aylikButce}
        gelir={gelir}
        gider={gider}
        onButceKaydet={(miktar) => dispatch({ tip: 'BUTCE_AYARLA', miktar })}
        gizli={gizli}
        onGizliDegis={setGizli}
      />

      <Kumbaralar hedefler={veri.hedefler} dispatch={dispatch} bugun={bugun} bildir={bildir} />

      <main className="icerik">
        <Suspense fallback={<p className="bos-mesaj">Yükleniyor…</p>}>
          {aktifSekme === 'islemler' && (
            <div className="animasyonlu-sayfa">
              {yedekHatirlat && (
                <div className="yedek-uyari">
                  <span>{sonYedek ? `Son yedeğin ${gunFarki(bugun, sonYedek)} gün önce alındı.` : 'Hiç yedek almadın.'} Verilerin sadece bu cihazda.</span>
                  <button type="button" onClick={() => { yedekIndir(veri); yedekAlindi(); bildir({ mesaj: 'Yedek dosyası indirildi' }); }}>Yedek Al</button>
                  <button type="button" className="kapat" onClick={yedegiErtele} aria-label="Sonra hatırlat"><FaTimes /></button>
                </div>
              )}
              {duzenlenen && <p className="duzenleme-uyari">İşlemi düzenliyorsun</p>}
              <IslemFormu
                key={duzenlenen?.id ?? 'yeni'}
                kategoriler={veri.kategoriler}
                gelirKategorileri={veri.gelirKategorileri}
                bugun={bugun}
                duzenlenen={duzenlenen}
                onKaydet={islemKaydet}
                onVazgec={() => setDuzenlenen(null)}
                bildir={bildir}
                sikKullanilanlar={sikKullanilan}
              />
              <IslemListesi islemler={ayIslemleri} tumIslemler={veri.islemler} kategoriler={veri.kategoriler} bugun={bugun} onDuzenle={islemDuzenle} onSil={islemSil} />
            </div>
          )}

          {aktifSekme === 'abonelikler' && (
            <AboneliklerSekmesi abonelikler={veri.abonelikler} kategoriler={veri.kategoriler} gelirKategorileri={veri.gelirKategorileri} dispatch={dispatch} bugun={bugun} bildir={bildir} />
          )}

          {aktifSekme === 'istatistikler' && (
            <IstatistiklerSekmesi veri={veri} ay={ay} bugun={bugun} />
          )}

          {aktifSekme === 'ayarlar' && (
            <AyarlarSekmesi
              veri={veri}
              dispatch={dispatch}
              bugun={bugun}
              koyuTema={koyuTema}
              setKoyuTema={setKoyuTema}
              gizli={gizli}
              setGizli={setGizli}
              bildir={bildir}
              sonYedek={sonYedek}
              yedekAlindi={yedekAlindi}
            />
          )}
        </Suspense>
      </main>

      <Bildirim key={bildirim?.anahtar} bildirim={bildirim} onKapat={bildirimKapat} />

      <nav className="alt-menu">
        {SEKMELER.map(({ id, ad, Ikon }) => (
          <button key={id} type="button" className={aktifSekme === id ? 'aktif' : ''} onClick={() => setAktifSekme(id)} aria-current={aktifSekme === id ? 'page' : undefined}>
            <Ikon className="ikon" /> {ad}
          </button>
        ))}
      </nav>
    </div>
  );
}
