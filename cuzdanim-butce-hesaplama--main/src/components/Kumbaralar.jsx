import { useState } from 'react';
import { FaCheck, FaTrash } from 'react-icons/fa';
import Modal from './Modal';
import { para, sayiCoz } from '../lib/format.js';
import { ayCoz, tarihGoster } from '../lib/tarih.js';

/** Bugünden son tarihe kaç ay kaldı (en az 1). */
const kalanAy = (bugun, sonTarih) => {
  const [y1, m1] = ayCoz(bugun);
  const [y2, m2] = ayCoz(sonTarih);
  return Math.max(1, (y2 - y1) * 12 + (m2 - m1) + (Number(sonTarih.slice(8, 10)) >= Number(bugun.slice(8, 10)) ? 0 : -1) + 1);
};

export default function Kumbaralar({ hedefler, dispatch, bugun, bildir }) {
  const [ekleModu, setEkleModu] = useState(false);
  const [ad, setAd] = useState('');
  const [miktar, setMiktar] = useState('');
  const [sonTarih, setSonTarih] = useState('');
  const [secili, setSecili] = useState(null); // para eklenecek/çekilecek kumbara
  const [tutar, setTutar] = useState('');
  const [silinecek, setSilinecek] = useState(null);

  const olustur = (e) => {
    e.preventDefault();
    const n = sayiCoz(miktar);
    if (!ad.trim() || !(n > 0)) return bildir({ mesaj: 'Kumbara adı ve geçerli bir hedef tutar gir.', hata: true });
    if (sonTarih && sonTarih <= bugun) return bildir({ mesaj: 'Hedef tarihi ileri bir tarih olmalı.', hata: true });
    dispatch({ tip: 'HEDEF_EKLE', hedef: { isim: ad.trim(), hedefMiktar: n, sonTarih } });
    setAd(''); setMiktar(''); setSonTarih(''); setEkleModu(false);
  };

  const kapat = () => { setSecili(null); setTutar(''); };

  const paraIslem = (yon) => {
    const n = sayiCoz(tutar);
    if (!(n > 0)) return bildir({ mesaj: 'Geçerli bir tutar gir.', hata: true });
    if (yon < 0 && n > secili.biriken) return bildir({ mesaj: `Kumbarada en fazla ${para(secili.biriken)} var.`, hata: true });
    dispatch({ tip: 'HEDEF_PARA', id: secili.id, miktar: yon * n, tarih: bugun });
    bildir({ mesaj: yon > 0 ? `${para(n)} kumbaraya aktarıldı` : `${para(n)} kumbaradan çekildi` });
    kapat();
  };

  return (
    <section className="hedefler-alani">
      <div className="bolum-baslik">
        <h3>Kumbaralarım 🎯</h3>
        <button type="button" className="metin-buton" onClick={() => setEkleModu(!ekleModu)}>{ekleModu ? 'Vazgeç' : '+ Yeni'}</button>
      </div>

      {ekleModu && (
        <form onSubmit={olustur} className="hedef-form">
          <input className="hedef-input tam" placeholder="Örn: Tatil, Kamera..." value={ad} onChange={(e) => setAd(e.target.value)} maxLength={40} autoFocus />
          <input className="hedef-input" style={{ flex: 1 }} inputMode="decimal" placeholder="Hedef ₺" value={miktar} onChange={(e) => setMiktar(e.target.value)} />
          <input className="hedef-input" style={{ flex: 1 }} type="date" min={bugun} value={sonTarih} onChange={(e) => setSonTarih(e.target.value)} aria-label="Hedef tarihi (isteğe bağlı)" title="Hedef tarihi (isteğe bağlı)" />
          <button className="kaydet-buton" type="submit" aria-label="Kumbara oluştur"><FaCheck /></button>
        </form>
      )}

      <div className="hedefler-liste">
        {hedefler.map((h) => {
          const oran = h.hedefMiktar > 0 ? Math.min((h.biriken / h.hedefMiktar) * 100, 100) : 0;
          const tamam = oran >= 100;
          return (
            <div className={`hedef-kart ${tamam ? 'tamam' : ''}`} key={h.id}>
              <div className="hedef-ust">
                <h4 title={h.isim}>{h.isim}</h4>
                <button type="button" className="ikon-buton" onClick={() => setSilinecek(h)} aria-label={`${h.isim} kumbarasını sil`}><FaTrash /></button>
              </div>
              <div className="progress-container ince">
                <div className="progress-bar" style={{ width: `${oran}%`, backgroundColor: tamam ? 'var(--yesil)' : 'var(--sari)' }} />
              </div>
              <span className="hedef-durum tutar">{para(h.biriken)} / {para(h.hedefMiktar)}{tamam && ' 🎉'}</span>
              <span className="hedef-yuzde tutar">%{Math.round(oran)}{!tamam && ` · ${para(h.hedefMiktar - h.biriken)} kaldı`}</span>
              {!tamam && h.sonTarih && (
                h.sonTarih < bugun
                  ? <span className="hedef-tarih gecti">Hedef tarihi geçti ({tarihGoster(h.sonTarih)})</span>
                  : <span className="hedef-tarih">{tarihGoster(h.sonTarih)} için ayda <b className="tutar">{para(Math.ceil((h.hedefMiktar - h.biriken) / kalanAy(bugun, h.sonTarih)))}</b></span>
              )}
              <button type="button" className="hedef-buton" onClick={() => setSecili(h)}>Para Ekle / Çek</button>
            </div>
          );
        })}
        {hedefler.length === 0 && !ekleModu && <p className="bos-mesaj sol">Henüz birikim hedefi eklenmedi.</p>}
      </div>

      {secili && (
        <Modal baslik={secili.isim} onKapat={kapat}>
          <p className="modal-aciklama">Kumbarada {para(secili.biriken)} var. Aktarılan tutar bu ayın giderlerine, çekilen tutar gelirlerine yazılır.</p>
          <input className="modal-input" inputMode="decimal" placeholder="Tutar (₺)" value={tutar} onChange={(e) => setTutar(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && paraIslem(1)} />
          <div className="modal-butonlar">
            <button type="button" className="ikincil" onClick={() => paraIslem(-1)} disabled={secili.biriken <= 0}>Çek</button>
            <button type="button" className="birincil" onClick={() => paraIslem(1)}>Ekle</button>
          </div>
        </Modal>
      )}

      {silinecek && (
        <Modal baslik="Kumbara silinsin mi?" onKapat={() => setSilinecek(null)}>
          <p className="modal-aciklama">
            "{silinecek.isim}" silinecek. {silinecek.biriken > 0 && `İçindeki ${para(silinecek.biriken)} bakiyene geri eklenir.`}
          </p>
          <div className="modal-butonlar">
            <button type="button" className="ikincil" onClick={() => setSilinecek(null)}>Vazgeç</button>
            <button type="button" className="tehlike" onClick={() => {
              if (silinecek.biriken > 0) dispatch({ tip: 'HEDEF_PARA', id: silinecek.id, miktar: -silinecek.biriken, tarih: bugun });
              dispatch({ tip: 'HEDEF_SIL', id: silinecek.id });
              setSilinecek(null);
            }}>Sil</button>
          </div>
        </Modal>
      )}
    </section>
  );
}
