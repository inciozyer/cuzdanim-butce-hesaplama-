import { useMemo } from 'react';
import { DonutGrafik, AylikGrafik } from './Grafikler';
import { para, topla } from '../lib/format.js';
import { ayEtiketi, ayKaydir, tarihtenAy, ayCoz, ayGunSayisi } from '../lib/tarih.js';
import { kategoriRengi } from '../lib/kategori.js';
import { kategoriHarcamasi } from '../lib/veri.js';

export default function IstatistiklerSekmesi({ veri, ay, bugun }) {
  // Tüm işlemleri bir kez aylara göre grupla (6 aylık grafik + geçen ay karşılaştırması için)
  const aylikOzet = useMemo(() => {
    const harita = new Map();
    for (const i of veri.islemler) {
      const a = tarihtenAy(i.tarih);
      const o = harita.get(a) ?? { gelir: 0, gider: 0 };
      o[i.tip] += Math.round(i.miktar * 100);
      harita.set(a, o);
    }
    return harita;
  }, [veri.islemler]);

  const ozetAl = (a) => {
    const o = aylikOzet.get(a);
    return { gelir: (o?.gelir ?? 0) / 100, gider: (o?.gider ?? 0) / 100 };
  };

  const ayGiderleri = useMemo(
    () => veri.islemler.filter((i) => i.tip === 'gider' && tarihtenAy(i.tarih) === ay),
    [veri.islemler, ay],
  );

  const kategoriVerisi = useMemo(() => {
    const harita = new Map();
    for (const i of ayGiderleri) harita.set(i.kategori, (harita.get(i.kategori) ?? 0) + i.miktar);
    return [...harita]
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100, color: kategoriRengi(name) }))
      .sort((a, b) => b.value - a.value);
  }, [ayGiderleri]);

  const toplamGider = topla(ayGiderleri);
  const oncekiGider = ozetAl(ayKaydir(ay, -1)).gider;
  const degisim = oncekiGider > 0 ? ((toplamGider - oncekiGider) / oncekiGider) * 100 : null;

  const [y, m] = ayCoz(ay);
  const gecenGun = ay === bugun.slice(0, 7) ? Number(bugun.slice(8, 10)) : ayGunSayisi(y, m);
  const gunlukOrt = gecenGun > 0 ? toplamGider / gecenGun : 0;

  const sonAylar = Array.from({ length: 6 }, (_, i) => {
    const anahtar = ayKaydir(ay, i - 5);
    return { anahtar, etiket: ayEtiketi(anahtar, true), secili: anahtar === ay, ...ozetAl(anahtar) };
  });

  const limitDurumu = Object.entries(veri.kategoriLimitleri)
    .map(([kategori, limit]) => {
      const harcanan = kategoriHarcamasi(veri.islemler, ay, kategori);
      return { kategori, limit, harcanan, oran: (harcanan / limit) * 100 };
    })
    .sort((a, b) => b.oran - a.oran);

  return (
    <div className="istatistik-sayfasi animasyonlu-sayfa">
      <h3 className="sayfa-baslik">{ayEtiketi(ay)} Özeti</h3>

      <div className="ozet-kartlar">
        <div className="ozet-kart">
          <span>Toplam Gider</span>
          <b className="tutar">{para(toplamGider)}</b>
          {degisim != null && (
            <small className={degisim > 0 ? 'eksi' : 'arti'}>
              {degisim > 0 ? '▲' : '▼'} geçen aya göre %{Math.abs(Math.round(degisim))}
            </small>
          )}
        </div>
        <div className="ozet-kart">
          <span>Günlük Ortalama</span>
          <b className="tutar">{para(Math.round(gunlukOrt * 100) / 100)}</b>
          {kategoriVerisi[0] && <small>En çok: {kategoriVerisi[0].name}</small>}
        </div>
      </div>

      {kategoriVerisi.length > 0 ? (
        <>
          <div className="grafik-alani"><DonutGrafik veri={kategoriVerisi} toplam={toplamGider} /></div>
          <ul className="kategori-listesi">
            {kategoriVerisi.map((k) => (
              <li key={k.name} className="liste-elemani">
                <i className="renk-nokta" style={{ backgroundColor: k.color }} />
                <span className="kategori-ad">{k.name}</span>
                <small>%{Math.round((k.value / toplamGider) * 100)}</small>
                <strong className="tutar">{para(k.value)}</strong>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="bos-mesaj">Bu ay için henüz harcama yok.</p>
      )}

      <h3 className="sayfa-baslik ust-bosluk">Son 6 Ay</h3>
      <AylikGrafik aylar={sonAylar} />

      {limitDurumu.length > 0 && (
        <>
          <h3 className="sayfa-baslik ust-bosluk">Kategori Limitleri</h3>
          <ul className="limit-listesi">
            {limitDurumu.map((l) => (
              <li key={l.kategori}>
                <div className="limit-ust">
                  <span>{l.kategori}</span>
                  <span className={`tutar ${l.oran >= 100 ? 'eksi' : ''}`}>{para(l.harcanan)} / {para(l.limit)}</span>
                </div>
                <div className="progress-container koyu">
                  <div className="progress-bar" style={{ width: `${Math.min(l.oran, 100)}%`, backgroundColor: l.oran >= 100 ? 'var(--kirmizi)' : l.oran >= 80 ? 'var(--sari)' : 'var(--yesil)' }} />
                </div>
                <small>{l.oran >= 100 ? `Limit ${para(l.harcanan - l.limit)} aşıldı` : `${para(l.limit - l.harcanan)} kaldı`}</small>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
