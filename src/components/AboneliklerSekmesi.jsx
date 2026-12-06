import { useState } from 'react';
import { FaPause, FaPlay, FaTrash } from 'react-icons/fa';
import Modal from './Modal';
import KategoriIkonu from './KategoriIkonu';
import { para, sayiCoz, topla } from '../lib/format.js';
import { tarihGoster } from '../lib/tarih.js';
import { sonrakiOdeme } from '../lib/veri.js';

export default function AboneliklerSekmesi({ abonelikler, kategoriler, gelirKategorileri, dispatch, bugun, bildir }) {
  const [tip, setTip] = useState('gider');
  const [isim, setIsim] = useState('');
  const [miktar, setMiktar] = useState('');
  const [gun, setGun] = useState('');
  const varsayilanKategori = (t) => (t === 'gelir' ? gelirKategorileri[0] : kategoriler.includes('Fatura') ? 'Fatura' : kategoriler[0]);
  const [kategori, setKategori] = useState(() => varsayilanKategori('gider'));
  const liste = tip === 'gelir' ? gelirKategorileri : kategoriler;
  const tipDegistir = (t) => { setTip(t); setKategori(varsayilanKategori(t)); };
  const [buAyDahil, setBuAyDahil] = useState(false);
  const [silinecek, setSilinecek] = useState(null);

  const ekle = (e) => {
    e.preventDefault();
    const n = sayiCoz(miktar);
    const g = Number(gun);
    if (!isim.trim() || !(n > 0) || !(g >= 1 && g <= 31)) {
      return bildir({ mesaj: 'İsim, tutar ve 1–31 arası bir gün gir.', hata: true });
    }
    // "Bu ay da düş" seçilmezse, bugünden önceki bir çekim günü bu ay için eklenmez
    // (çoğu kişi o ayın ödemesini zaten elle girmiş olur).
    const baslangic = buAyDahil ? `${bugun.slice(0, 7)}-01` : bugun;
    dispatch({ tip: 'ABONELIK_EKLE', abonelik: { tip, isim: isim.trim(), miktar: n, gun: g, kategori, baslangic } });
    dispatch({ tip: 'ABONELIK_ISLE', bugun });
    setIsim(''); setMiktar(''); setGun(''); setBuAyDahil(false);
    bildir({ mesaj: tip === 'gelir' ? 'Düzenli gelir eklendi' : 'Sabit gider eklendi' });
  };

  const durdurDevam = (ab) => {
    // Devam ettirirken aradaki ayların geriye dönük çekilmemesi için başlangıcı bugüne alıyoruz
    const degisiklik = ab.aktif ? { aktif: false } : { aktif: true, baslangic: bugun, sonOdeme: '' };
    dispatch({ tip: 'ABONELIK_DEGISTIR', id: ab.id, degisiklik });
    if (!ab.aktif) dispatch({ tip: 'ABONELIK_ISLE', bugun });
  };

  const aktifGider = abonelikler.filter((a) => a.aktif && a.tip !== 'gelir');
  const aktifGelir = abonelikler.filter((a) => a.aktif && a.tip === 'gelir');
  const sirali = [...abonelikler].sort((a, b) => (b.aktif - a.aktif) || a.gun - b.gun);

  return (
    <div className="abonelikler-sayfasi animasyonlu-sayfa">
      <h3 className="sayfa-baslik">Düzenli İşlemler</h3>
      {(aktifGider.length > 0 || aktifGelir.length > 0) && (
        <p className="toplam-bilgi">
          Her ay {aktifGider.length > 0 && <>toplam <b className="tutar">{para(topla(aktifGider))}</b> gider</>}
          {aktifGider.length > 0 && aktifGelir.length > 0 && ' ve '}
          {aktifGelir.length > 0 && <><b className="tutar">{para(topla(aktifGelir))}</b> gelir</>} otomatik işleniyor
        </p>
      )}

      <form onSubmit={ekle} className="islem-form">
        <div className="tip-secici">
          <button type="button" className={tip === 'gider' ? 'aktif gider' : ''} onClick={() => tipDegistir('gider')}>Sabit Gider</button>
          <button type="button" className={tip === 'gelir' ? 'aktif gelir' : ''} onClick={() => tipDegistir('gelir')}>Düzenli Gelir</button>
        </div>
        <input placeholder={tip === 'gelir' ? 'Örn: Maaş, Kira geliri...' : 'Örn: Netflix, İnternet Faturası...'} value={isim} onChange={(e) => setIsim(e.target.value)} maxLength={60} />
        <div className="satir">
          <input inputMode="decimal" placeholder="Aylık Tutar (₺)" value={miktar} onChange={(e) => setMiktar(e.target.value)} />
          <input type="number" min="1" max="31" placeholder={tip === 'gelir' ? 'Yatış Günü (1-31)' : 'Çekim Günü (1-31)'} value={gun} onChange={(e) => setGun(e.target.value)} />
        </div>
        <select value={kategori} onChange={(e) => setKategori(e.target.value)} aria-label="Kategori">
          {liste.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
        <label className="onay-kutusu">
          <input type="checkbox" checked={buAyDahil} onChange={(e) => setBuAyDahil(e.target.checked)} />
          Gün bu ay geçtiyse bu ayın kaydını da ekle
        </label>
        <button type="submit" className={tip === 'gelir' ? 'gelir-buton' : 'mor-buton'}>{tip === 'gelir' ? 'Düzenli Geliri Başlat' : 'Otomatik Çekimi Başlat'}</button>
      </form>

      <ul>
        {sirali.map((ab) => (
          <li key={ab.id} className={`liste-elemani ${ab.aktif ? '' : 'pasif'}`}>
            <div className="islem-sol">
              <div className="ikon-kutu"><KategoriIkonu kategori={ab.kategori} /></div>
              <div className="islem-bilgi">
                <span className="islem-ad">{ab.isim}</span>
                <span className="islem-alt">
                  {ab.aktif ? `Her ayın ${ab.gun}. günü · sıradaki: ${tarihGoster(sonrakiOdeme(ab, bugun))}` : 'Durduruldu'}
                </span>
              </div>
            </div>
            <div className="islem-sag">
              <strong className={`tutar ${ab.tip === 'gelir' ? 'arti' : 'eksi'}`}>{ab.tip === 'gelir' ? '+' : '-'}{para(ab.miktar)}</strong>
              <div className="islem-butonlar">
                <button type="button" className="ikon-buton" onClick={() => durdurDevam(ab)} aria-label={ab.aktif ? 'Durdur' : 'Devam ettir'}>
                  {ab.aktif ? <FaPause /> : <FaPlay />}
                </button>
                <button type="button" className="ikon-buton sil" onClick={() => setSilinecek(ab)} aria-label="Sil"><FaTrash /></button>
              </div>
            </div>
          </li>
        ))}
        {abonelikler.length === 0 && <p className="bos-mesaj">Henüz düzenli bir işlemin yok. Kira, fatura, abonelik ya da maaş gibi her ay tekrarlananları buraya ekle.</p>}
      </ul>

      {silinecek && (
        <Modal baslik="Düzenli işlem silinsin mi?" onKapat={() => setSilinecek(null)}>
          <p className="modal-aciklama">"{silinecek.isim}" için otomatik kayıt tamamen kaldırılacak. Daha önce eklenmiş kayıtlar işlem geçmişinde kalır.</p>
          <div className="modal-butonlar">
            <button type="button" className="ikincil" onClick={() => setSilinecek(null)}>Vazgeç</button>
            <button type="button" className="tehlike" onClick={() => { dispatch({ tip: 'ABONELIK_SIL', id: silinecek.id }); setSilinecek(null); }}>Sil</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
