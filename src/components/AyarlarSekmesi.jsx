import { useRef, useState } from 'react';
import { FaDownload, FaFileExport, FaFileImport, FaTrash, FaEdit, FaCheck, FaTimes, FaPlus } from 'react-icons/fa';
import Modal from './Modal';
import KategoriIkonu from './KategoriIkonu';
import { para, sayiCoz } from '../lib/format.js';
import { tarihGoster } from '../lib/tarih.js';
import { csvIndir, yedekIndir, yedekOku } from '../lib/disaAktar.js';
import paket from '../../package.json';

function Anahtar({ etiket, aciklama, acik, onDegis }) {
  return (
    <label className="ayar-satir">
      <span>
        {etiket}
        {aciklama && <small>{aciklama}</small>}
      </span>
      <input type="checkbox" className="anahtar" checked={acik} onChange={(e) => onDegis(e.target.checked)} />
    </label>
  );
}

function KategoriSatiri({ ad, gelir, limit, islemSayisi, dispatch, bildir, onSil, mevcutlar }) {
  const [duzenle, setDuzenle] = useState(false);
  const [yeniAd, setYeniAd] = useState(ad);
  const [limitMetni, setLimitMetni] = useState(limit ? String(limit) : '');

  const adKaydet = (e) => {
    e.preventDefault();
    const temiz = yeniAd.trim();
    if (!temiz) return;
    if (temiz !== ad && mevcutlar.includes(temiz)) return bildir({ mesaj: 'Bu isimde bir kategori zaten var.', hata: true });
    dispatch({ tip: 'KATEGORI_YENIDEN_ADLANDIR', eski: ad, yeni: temiz, gelir });
    setDuzenle(false);
  };

  const limitKaydet = () => {
    const n = limitMetni.trim() ? sayiCoz(limitMetni) : 0;
    if (Number.isNaN(n) || n < 0) {
      setLimitMetni(limit ? String(limit) : '');
      return bildir({ mesaj: 'Geçerli bir limit gir.', hata: true });
    }
    if (n !== (limit ?? 0)) {
      dispatch({ tip: 'LIMIT_AYARLA', kategori: ad, miktar: n });
      bildir({ mesaj: n > 0 ? `${ad} için aylık limit: ${para(n)}` : `${ad} limiti kaldırıldı` });
    }
  };

  return (
    <li className="kategori-satir">
      <div className="ikon-kutu kucuk"><KategoriIkonu kategori={ad} boyut={15} /></div>
      {duzenle ? (
        <form className="satir-ici-form" onSubmit={adKaydet}>
          <input value={yeniAd} onChange={(e) => setYeniAd(e.target.value)} maxLength={25} autoFocus aria-label="Kategori adı" />
          <button type="submit" className="ikon-buton" aria-label="Kaydet"><FaCheck /></button>
          <button type="button" className="ikon-buton" onClick={() => { setYeniAd(ad); setDuzenle(false); }} aria-label="Vazgeç"><FaTimes /></button>
        </form>
      ) : (
        <>
          <span className="kategori-ad">
            {ad}
            <small>{islemSayisi} işlem</small>
          </span>
          {!gelir && (
            <input
              className="limit-input"
              inputMode="decimal"
              placeholder="Limit yok"
              value={limitMetni}
              onChange={(e) => setLimitMetni(e.target.value)}
              onBlur={limitKaydet}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              aria-label={`${ad} aylık limit`}
            />
          )}
          <button type="button" className="ikon-buton" onClick={() => setDuzenle(true)} aria-label={`${ad} adını değiştir`}><FaEdit /></button>
          <button type="button" className="ikon-buton sil" onClick={onSil} disabled={ad === 'Diğer'} aria-label={`${ad} kategorisini sil`}><FaTrash /></button>
        </>
      )}
    </li>
  );
}

export default function AyarlarSekmesi({ veri, dispatch, bugun, koyuTema, setKoyuTema, gizli, setGizli, bildir, sonYedek, yedekAlindi }) {
  const [katTip, setKatTip] = useState('gider');
  const [yeniKat, setYeniKat] = useState('');
  const [silinecekKat, setSilinecekKat] = useState(null);
  const [bekleyenYedek, setBekleyenYedek] = useState(null);
  const [hepsiniSil, setHepsiniSil] = useState(false);
  const dosyaInput = useRef(null);

  const gelir = katTip === 'gelir';
  const liste = gelir ? veri.gelirKategorileri : veri.kategoriler;
  const sayac = new Map();
  for (const i of veri.islemler) if (i.tip === katTip) sayac.set(i.kategori, (sayac.get(i.kategori) ?? 0) + 1);

  const kategoriEkle = (e) => {
    e.preventDefault();
    const ad = yeniKat.trim();
    if (!ad) return;
    if (liste.includes(ad)) return bildir({ mesaj: 'Bu kategori zaten var.', hata: true });
    dispatch({ tip: 'KATEGORI_EKLE', ad, gelir });
    setYeniKat('');
  };

  const yedekAl = () => {
    yedekIndir(veri);
    yedekAlindi();
    bildir({ mesaj: 'Yedek dosyası indirildi' });
  };

  const dosyaSecildi = async (e) => {
    const dosya = e.target.files?.[0];
    e.target.value = '';
    if (!dosya) return;
    try {
      setBekleyenYedek(await yedekOku(dosya));
    } catch (err) {
      bildir({ mesaj: err.message || 'Dosya okunamadı.', hata: true });
    }
  };

  const boyutKB = (new Blob([JSON.stringify(veri)]).size / 1024).toFixed(1);

  return (
    <div className="ayarlar-sayfasi animasyonlu-sayfa">
      <h3 className="sayfa-baslik">Görünüm</h3>
      <div className="ayar-grup">
        <Anahtar etiket="Koyu tema" acik={koyuTema} onDegis={setKoyuTema} />
        <Anahtar etiket="Tutarları gizle" aciklama="Yanında biri varken bakiyeni bulanıklaştırır" acik={gizli} onDegis={setGizli} />
      </div>

      <h3 className="sayfa-baslik ust-bosluk">Kategoriler</h3>
      <div className="tip-secici kucuk">
        <button type="button" className={!gelir ? 'aktif gider' : ''} onClick={() => setKatTip('gider')}>Gider</button>
        <button type="button" className={gelir ? 'aktif gelir' : ''} onClick={() => setKatTip('gelir')}>Gelir</button>
      </div>
      {!gelir && <p className="toplam-bilgi ust">Bir kategoriye aylık limit yazarsan, limite yaklaşınca ve aşınca uyarılırsın.</p>}
      <ul className="kategori-yonetim">
        {liste.map((k) => (
          <KategoriSatiri
            key={`${katTip}-${k}`}
            ad={k}
            gelir={gelir}
            limit={gelir ? undefined : veri.kategoriLimitleri[k]}
            islemSayisi={sayac.get(k) ?? 0}
            mevcutlar={liste}
            dispatch={dispatch}
            bildir={bildir}
            onSil={() => setSilinecekKat(k)}
          />
        ))}
      </ul>
      <form className="satir yeni-kategori" onSubmit={kategoriEkle}>
        <input placeholder={gelir ? 'Yeni gelir kategorisi' : 'Yeni gider kategorisi'} value={yeniKat} onChange={(e) => setYeniKat(e.target.value)} maxLength={25} />
        <button type="submit" className="ekle-kare" aria-label="Kategori ekle"><FaPlus /></button>
      </form>

      <h3 className="sayfa-baslik ust-bosluk">Verilerim</h3>
      <p className="toplam-bilgi">
        Veriler sadece bu cihazdaki tarayıcıda saklanır. Son yedek: <b>{sonYedek ? tarihGoster(sonYedek) : 'hiç alınmadı'}</b>
      </p>
      <div className="veri-butonlari">
        <button type="button" onClick={() => csvIndir(veri.islemler)} className="excel-buton"><FaDownload /> Excel (CSV) İndir</button>
        <button type="button" onClick={yedekAl} className="yedek-buton"><FaFileExport /> Yedek Al</button>
        <button type="button" onClick={() => dosyaInput.current?.click()} className="yedek-buton"><FaFileImport /> Yedekten Yükle</button>
        <input ref={dosyaInput} type="file" accept="application/json,.json" hidden onChange={dosyaSecildi} />
        <button type="button" onClick={() => setHepsiniSil(true)} className="sil-buton"><FaTrash /> Tüm Verileri Sil</button>
      </div>

      <h3 className="sayfa-baslik ust-bosluk">Hakkında</h3>
      <p className="toplam-bilgi">
        Cüzdanım v{paket.version} · {veri.islemler.length} işlem · {boyutKB} KB veri
      </p>

      {silinecekKat && (
        <Modal baslik={`"${silinecekKat}" silinsin mi?`} onKapat={() => setSilinecekKat(null)}>
          <p className="modal-aciklama">
            {(sayac.get(silinecekKat) ?? 0) > 0
              ? `Bu kategorideki ${sayac.get(silinecekKat)} işlem "Diğer" kategorisine taşınacak.`
              : 'Bu kategoride hiç işlem yok.'}
          </p>
          <div className="modal-butonlar">
            <button type="button" className="ikincil" onClick={() => setSilinecekKat(null)}>Vazgeç</button>
            <button type="button" className="tehlike" onClick={() => { dispatch({ tip: 'KATEGORI_SIL', ad: silinecekKat, gelir }); setSilinecekKat(null); }}>Sil</button>
          </div>
        </Modal>
      )}

      {bekleyenYedek && (
        <Modal baslik="Yedek geri yüklensin mi?" onKapat={() => setBekleyenYedek(null)}>
          <p className="modal-aciklama">
            Yedekte {(bekleyenYedek.islemler ?? bekleyenYedek.harcamalar ?? []).length} işlem var. Şu anki tüm verilerin bu yedekle <b>değiştirilecek</b>.
          </p>
          <div className="modal-butonlar">
            <button type="button" className="ikincil" onClick={() => setBekleyenYedek(null)}>Vazgeç</button>
            <button type="button" className="tehlike" onClick={() => {
              dispatch({ tip: 'VERI_DEGISTIR', veri: bekleyenYedek });
              dispatch({ tip: 'ABONELIK_ISLE', bugun });
              setBekleyenYedek(null);
              bildir({ mesaj: 'Yedek geri yüklendi' });
            }}>Geri Yükle</button>
          </div>
        </Modal>
      )}

      {hepsiniSil && (
        <Modal baslik="Tüm veriler silinsin mi?" onKapat={() => setHepsiniSil(false)}>
          <p className="modal-aciklama">
            {veri.islemler.length} işlem, {veri.abonelikler.length} düzenli işlem ve {veri.hedefler.length} kumbara kalıcı olarak silinecek. Bu geri alınamaz — önce yedek almanı öneririm.
          </p>
          <div className="modal-butonlar dikey">
            <button type="button" className="birincil" onClick={yedekAl}>Önce Yedek Al</button>
            <button type="button" className="tehlike" onClick={() => { dispatch({ tip: 'TUMUNU_SIL' }); setHepsiniSil(false); bildir({ mesaj: 'Tüm veriler silindi' }); }}>Hepsini Sil</button>
            <button type="button" className="ikincil" onClick={() => setHepsiniSil(false)}>Vazgeç</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
