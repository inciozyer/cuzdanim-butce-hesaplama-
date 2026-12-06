import { useState } from 'react';
import { FaEdit, FaCheck, FaTimes, FaChevronLeft, FaChevronRight, FaEye, FaEyeSlash } from 'react-icons/fa';
import { para, sayiCoz } from '../lib/format.js';
import { ayEtiketi, ayCoz, ayGunSayisi } from '../lib/tarih.js';

export default function BakiyeKarti({ ay, onAyDegistir, bugun, aylikButce, gelir, gider, onButceKaydet, gizli, onGizliDegis }) {
  const [duzenleme, setDuzenleme] = useState(false);
  const [geciciButce, setGeciciButce] = useState('');

  const kullanilabilir = aylikButce + gelir;
  const kalan = Math.round((kullanilabilir - gider) * 100) / 100;
  const yuzde = kullanilabilir > 0 ? Math.min((gider / kullanilabilir) * 100, 100) : gider > 0 ? 100 : 0;
  const barRengi = yuzde > 80 ? 'var(--kirmizi)' : yuzde > 50 ? 'var(--sari)' : 'var(--yesil)';

  const buAy = bugun.slice(0, 7);
  const [y, m] = ayCoz(ay);
  const kalanGun = ay === buAy ? ayGunSayisi(y, m) - Number(bugun.slice(8, 10)) + 1 : 0;

  const kaydet = (e) => {
    e.preventDefault();
    const n = sayiCoz(geciciButce);
    if (Number.isFinite(n) && n >= 0) {
      onButceKaydet(n);
      setDuzenleme(false);
    }
  };

  return (
    <section className="bakiye-karti">
      <div className="ay-secici">
        <button type="button" onClick={() => onAyDegistir(-1)} aria-label="Önceki ay"><FaChevronLeft /></button>
        <span>{ayEtiketi(ay)}</span>
        <button type="button" onClick={() => onAyDegistir(1)} aria-label="Sonraki ay" disabled={ay >= buAy}><FaChevronRight /></button>
      </div>

      {duzenleme ? (
        <form className="butce-satir" onSubmit={kaydet}>
          <input className="butce-input" inputMode="decimal" value={geciciButce} onChange={(e) => setGeciciButce(e.target.value)} aria-label="Aylık bütçe" autoFocus />
          <button type="submit" className="kaydet-buton"><FaCheck /> Kaydet</button>
          <button type="button" className="duzenle-buton" onClick={() => setDuzenleme(false)} aria-label="Vazgeç"><FaTimes /></button>
        </form>
      ) : (
        <div className="butce-satir">
          <span>Aylık Bütçe: <span className="tutar">{para(aylikButce)}</span></span>
          <button type="button" className="duzenle-buton" onClick={() => { setGeciciButce(String(aylikButce)); setDuzenleme(true); }}>
            <FaEdit /> Düzenle
          </button>
        </div>
      )}

      <div className="kalan-satir">
        <h2 className={kalan < 0 ? 'eksi' : ''}>Kalan: <span className="tutar">{para(kalan)}</span></h2>
        <button type="button" className="goz-buton" onClick={() => onGizliDegis(!gizli)} aria-label={gizli ? 'Tutarları göster' : 'Tutarları gizle'}>
          {gizli ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>

      <div className="progress-container" role="progressbar" aria-valuenow={Math.round(yuzde)} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-bar" style={{ width: `${yuzde}%`, backgroundColor: barRengi }} />
      </div>

      <div className="ozet-satir">
        <span>Gelir <b className="tutar">{gelir > 0 ? '+' : ''}{para(gelir)}</b></span>
        <span>Gider <b className="tutar">{gider > 0 ? '-' : ''}{para(gider)}</b></span>
      </div>
      {kalanGun > 0 && kalan > 0 && (
        <p className="gunluk-limit">Ay sonuna {kalanGun} gün var · günde ~<span className="tutar">{para(Math.floor((kalan / kalanGun) * 100) / 100)}</span> harcayabilirsin</p>
      )}
    </section>
  );
}
