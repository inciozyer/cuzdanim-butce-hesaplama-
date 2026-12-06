import { useState } from 'react';
import { para, sayiCoz } from '../lib/format.js';

const YENI = '__yeni__';

/** Yeni işlem ekleme ve mevcut işlemi düzenleme formu. `duzenlenen` verilirse düzenleme moduna geçer. */
export default function IslemFormu({ kategoriler, gelirKategorileri, bugun, duzenlenen, onKaydet, onVazgec, bildir, sikKullanilanlar = [] }) {
  const ilk = duzenlenen ?? { tip: 'gider', isim: '', miktar: '', kategori: kategoriler[0], not: '', tarih: bugun };
  const [tip, setTip] = useState(ilk.tip);
  const [isim, setIsim] = useState(ilk.isim);
  const [miktar, setMiktar] = useState(String(ilk.miktar).replace('.', ','));
  const [kategori, setKategori] = useState(ilk.kategori);
  const [not, setNot] = useState(ilk.not);
  const [tarih, setTarih] = useState(ilk.tarih);
  const [yeniKategori, setYeniKategori] = useState('');

  const liste = tip === 'gelir' ? gelirKategorileri : kategoriler;
  // Kategori listede yoksa (ör. Birikim) yine de seçili görünsün
  const secenekler = liste.includes(kategori) || kategori === YENI ? liste : [kategori, ...liste];

  const tipDegistir = (yeni) => {
    setTip(yeni);
    setKategori((yeni === 'gelir' ? gelirKategorileri : kategoriler)[0]);
  };

  const hizliDoldur = (o) => {
    setTip(o.tip);
    setIsim(o.isim);
    setMiktar(String(o.miktar).replace('.', ','));
    setKategori(o.kategori);
  };

  const gonder = (e) => {
    e.preventDefault();
    const n = sayiCoz(miktar);
    if (!isim.trim()) return bildir({ mesaj: tip === 'gelir' ? 'Gelirin adını yaz.' : 'Neye harcadığını yaz.', hata: true });
    if (!(n > 0)) return bildir({ mesaj: 'Geçerli bir tutar gir.', hata: true });
    let kat = kategori;
    if (kategori === YENI) {
      kat = yeniKategori.trim();
      if (!kat) return bildir({ mesaj: 'Yeni kategorinin adını yaz.', hata: true });
    }
    onKaydet({ ...(duzenlenen ?? {}), tip, isim: isim.trim(), miktar: n, kategori: kat, not: not.trim(), tarih: tarih || bugun }, kategori === YENI);

    if (!duzenlenen) {
      setIsim(''); setMiktar(''); setNot(''); setTarih(bugun); setYeniKategori('');
      setKategori(kategori === YENI ? kat : kategori);
    }
  };

  return (
    <form onSubmit={gonder} className="islem-form">
      {!duzenlenen && sikKullanilanlar.length > 0 && (
        <div className="hizli-ekle" aria-label="Sık kullanılanlar">
          {sikKullanilanlar.map((o) => (
            <button type="button" key={`${o.tip}-${o.isim}-${o.kategori}`} className={`cip ${o.tip}`} onClick={() => hizliDoldur(o)} title={`${o.kategori} · ${para(o.miktar)}`}>
              {o.isim}
            </button>
          ))}
        </div>
      )}

      <div className="tip-secici" role="radiogroup" aria-label="İşlem türü">
        <button type="button" role="radio" aria-checked={tip === 'gider'} className={tip === 'gider' ? 'aktif gider' : ''} onClick={() => tipDegistir('gider')}>Gider</button>
        <button type="button" role="radio" aria-checked={tip === 'gelir'} className={tip === 'gelir' ? 'aktif gelir' : ''} onClick={() => tipDegistir('gelir')}>Gelir</button>
      </div>

      <div className="satir">
        <input type="text" placeholder={tip === 'gelir' ? 'Gelir kaynağı' : 'Neye harcadın?'} value={isim} onChange={(e) => setIsim(e.target.value)} maxLength={60} />
        <input type="text" inputMode="decimal" placeholder="Tutar (₺)" value={miktar} onChange={(e) => setMiktar(e.target.value)} />
      </div>

      <div className="satir">
        <select value={kategori} onChange={(e) => setKategori(e.target.value)} aria-label="Kategori">
          {secenekler.map((k) => <option key={k} value={k}>{k}</option>)}
          <option value={YENI}>+ Yeni Kategori Ekle...</option>
        </select>
        <input className="tarih-input" type="date" value={tarih} max={bugun} onChange={(e) => setTarih(e.target.value)} aria-label="Tarih" />
      </div>

      {kategori === YENI && (
        <input className="vurgulu" type="text" placeholder="Yeni Kategori Adı" value={yeniKategori} onChange={(e) => setYeniKategori(e.target.value)} maxLength={25} autoFocus />
      )}

      <input type="text" placeholder="Not ekle (İsteğe bağlı)" value={not} onChange={(e) => setNot(e.target.value)} maxLength={120} />

      <div className="satir">
        {duzenlenen && <button type="button" className="ikincil" onClick={onVazgec}>Vazgeç</button>}
        <button type="submit" className={tip === 'gelir' ? 'gelir-buton' : ''}>{duzenlenen ? 'Kaydet' : tip === 'gelir' ? 'Gelir Ekle' : 'Gider Ekle'}</button>
      </div>
    </form>
  );
}
