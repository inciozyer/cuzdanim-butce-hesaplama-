import { Fragment, memo, useDeferredValue, useMemo, useState } from 'react';
import { FaCalendarAlt, FaStickyNote, FaEdit, FaTrash, FaSync, FaPiggyBank } from 'react-icons/fa';
import KategoriIkonu from './KategoriIkonu';
import { para } from '../lib/format.js';
import { tarihGoster } from '../lib/tarih.js';

const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

const gunEtiketi = (tarih, bugun) => {
  if (tarih === bugun) return 'Bugün';
  const d = new Date(`${tarih}T12:00:00`);
  const dun = new Date(`${bugun}T12:00:00`);
  dun.setDate(dun.getDate() - 1);
  if (d.toDateString() === dun.toDateString()) return 'Dün';
  const yil = tarih.slice(0, 4) !== bugun.slice(0, 4) ? ` ${tarih.slice(0, 4)}` : '';
  return `${d.getDate()} ${AYLAR[d.getMonth()]}${yil} ${GUNLER[d.getDay()]}`;
};

const zamanDamgasi = (i) => (typeof i.zaman === 'number' ? i.zaman : 0);

const SIRALAMALAR = {
  'Tarih (Yeni)': (a, b) => b.tarih.localeCompare(a.tarih) || zamanDamgasi(b) - zamanDamgasi(a),
  'Tarih (Eski)': (a, b) => a.tarih.localeCompare(b.tarih) || zamanDamgasi(a) - zamanDamgasi(b),
  'Tutar (Azalan)': (a, b) => b.miktar - a.miktar,
  'Tutar (Artan)': (a, b) => a.miktar - b.miktar,
};

// Türkçe büyük/küçük harf duyarsız arama (İ/ı sorunu olmadan)
const kucult = (s) => s.toLocaleLowerCase('tr-TR');

const IslemSatiri = memo(function IslemSatiri({ islem, onDuzenle, onSil }) {
  const gelir = islem.tip === 'gelir';
  return (
    <li className="liste-elemani">
      <div className="islem-sol">
        <div className="ikon-kutu"><KategoriIkonu kategori={islem.kategori} /></div>
        <div className="islem-bilgi">
          <span className="islem-ad">
            {islem.isim}
            {islem.kaynak === 'abonelik' && <FaSync className="kaynak-ikon" title="Düzenli işlem (otomatik)" />}
            {islem.kaynak === 'kumbara' && <FaPiggyBank className="kaynak-ikon" title="Kumbara hareketi" />}
          </span>
          <span className="islem-alt">{islem.kategori} • <FaCalendarAlt /> {tarihGoster(islem.tarih)}</span>
          {islem.not && <span className="islem-not"><FaStickyNote /> {islem.not}</span>}
        </div>
      </div>
      <div className="islem-sag">
        <strong className={`tutar ${gelir ? 'arti' : ''}`}>{gelir ? '+' : '-'}{para(islem.miktar)}</strong>
        <div className="islem-butonlar">
          {islem.kaynak !== 'kumbara' && (
            <button type="button" className="ikon-buton" onClick={() => onDuzenle(islem)} aria-label="Düzenle"><FaEdit /></button>
          )}
          <button type="button" className="ikon-buton sil" onClick={() => onSil(islem)} aria-label="Sil"><FaTrash /></button>
        </div>
      </div>
    </li>
  );
});

export default function IslemListesi({ islemler, tumIslemler, kategoriler, bugun, onDuzenle, onSil }) {
  const [arama, setArama] = useState('');
  const [seciliKategori, setSeciliKategori] = useState('Tümü');
  const [tipFiltre, setTipFiltre] = useState('Tümü');
  const [siralama, setSiralama] = useState('Tarih (Yeni)');
  const [tumAylar, setTumAylar] = useState(false);
  const ertelenmisArama = useDeferredValue(arama);

  const tumKategoriler = useMemo(
    () => [...new Set([...kategoriler, ...(tumAylar ? tumIslemler : islemler).map((i) => i.kategori)])],
    [kategoriler, islemler, tumIslemler, tumAylar],
  );

  const gorunen = useMemo(() => {
    const q = kucult(ertelenmisArama.trim());
    return (tumAylar ? tumIslemler : islemler)
      .filter((i) =>
        (seciliKategori === 'Tümü' || i.kategori === seciliKategori) &&
        (tipFiltre === 'Tümü' || i.tip === tipFiltre) &&
        (!q || kucult(i.isim).includes(q) || kucult(i.not || '').includes(q)),
      )
      .sort(SIRALAMALAR[siralama]);
  }, [islemler, tumIslemler, tumAylar, ertelenmisArama, seciliKategori, tipFiltre, siralama]);

  // Tarihe göre sıralıyken işlemleri günlere ayır ve her günün toplamını göster
  const gruplar = useMemo(() => {
    if (!siralama.startsWith('Tarih')) return [{ tarih: null, islemler: gorunen }];
    const sonuc = [];
    for (const i of gorunen) {
      let g = sonuc[sonuc.length - 1];
      if (!g || g.tarih !== i.tarih) sonuc.push((g = { tarih: i.tarih, islemler: [], gider: 0, gelir: 0 }));
      g.islemler.push(i);
      g[i.tip] += Math.round(i.miktar * 100);
    }
    return sonuc;
  }, [gorunen, siralama]);

  const ozet = useMemo(() => {
    let gelir = 0, gider = 0;
    for (const i of gorunen) {
      if (i.tip === 'gelir') gelir += Math.round(i.miktar * 100);
      else gider += Math.round(i.miktar * 100);
    }
    return { gelir: gelir / 100, gider: gider / 100 };
  }, [gorunen]);
  const filtreli = ertelenmisArama.trim() || seciliKategori !== 'Tümü' || tipFiltre !== 'Tümü' || tumAylar;

  return (
    <div className="liste-alani">
      <h3>İşlem Geçmişi <small>({gorunen.length})</small></h3>

      <div className="gelismis-filtre-alani">
        <input type="search" placeholder="İsim veya notta ara..." value={arama} onChange={(e) => setArama(e.target.value)} />
        <div className="satir">
          <select value={tipFiltre} onChange={(e) => setTipFiltre(e.target.value)} aria-label="Tür">
            <option value="Tümü">Gelir + Gider</option>
            <option value="gider">Sadece Gider</option>
            <option value="gelir">Sadece Gelir</option>
          </select>
          <select value={seciliKategori} onChange={(e) => setSeciliKategori(e.target.value)} aria-label="Kategori">
            <option value="Tümü">Tüm Kategoriler</option>
            {tumKategoriler.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
          <select value={siralama} onChange={(e) => setSiralama(e.target.value)} aria-label="Sıralama">
            <option value="Tarih (Yeni)">En Yeni</option>
            <option value="Tarih (Eski)">En Eski</option>
            <option value="Tutar (Azalan)">Tutar ↓</option>
            <option value="Tutar (Artan)">Tutar ↑</option>
          </select>
        </div>
        <label className="onay-kutusu">
          <input type="checkbox" checked={tumAylar} onChange={(e) => setTumAylar(e.target.checked)} />
          Tüm aylarda göster
        </label>
      </div>

      {filtreli && gorunen.length > 0 && (
        <p className="filtre-ozet">
          {gorunen.length} işlem · <span className="tutar eksi">-{para(ozet.gider)}</span>
          {ozet.gelir > 0 && <> · <span className="tutar arti">+{para(ozet.gelir)}</span></>}
        </p>
      )}

      {gorunen.length === 0 ? (
        <p className="bos-mesaj">{tumAylar ? 'Kayıt bulunamadı.' : 'Bu ay için kayıt bulunamadı.'}</p>
      ) : (
        <ul>
          {gruplar.map((g) => (
            <Fragment key={g.tarih ?? 'hepsi'}>
              {g.tarih && (
                <li className="gun-baslik">
                  <span>{gunEtiketi(g.tarih, bugun)}</span>
                  <span className="tutar">
                    {g.gelir > 0 && <span className="arti">+{para(g.gelir / 100)} </span>}
                    {g.gider > 0 && `-${para(g.gider / 100)}`}
                  </span>
                </li>
              )}
              {g.islemler.map((i) => <IslemSatiri key={i.id} islem={i} onDuzenle={onDuzenle} onSil={onSil} />)}
            </Fragment>
          ))}
        </ul>
      )}
    </div>
  );
}
