import { useState } from 'react';
import { para } from '../lib/format.js';

/*
 * Recharts yerine saf SVG grafikler. Recharts tek başına derlenmiş uygulamaya
 * yüzlerce KB ekliyordu; bu iki küçük bileşen aynı işi birkaç KB ile yapar.
 */

export function DonutGrafik({ veri, toplam }) {
  const [aktif, setAktif] = useState(null);
  const r = 70;
  const cevre = 2 * Math.PI * r;
  const bosluk = veri.length > 1 ? 3 : 0;

  // Her dilimin başlangıç noktası önceden hesaplanır (render sırasında değişken değiştirilmez)
  const dilimler = veri.reduce((acc, d) => {
    const baslangic = acc.length ? acc[acc.length - 1].baslangic + acc[acc.length - 1].uzunluk : 0;
    return [...acc, { ...d, baslangic, uzunluk: (d.value / toplam) * cevre }];
  }, []);

  const secili = aktif != null ? veri[aktif] : null;

  return (
    <svg viewBox="0 0 200 200" className="donut" role="img" aria-label="Kategori dağılımı grafiği">
      <g transform="rotate(-90 100 100)">
        {dilimler.map((d, i) => (
          <circle
            key={d.name}
            cx="100" cy="100" r={r}
            fill="none"
            stroke={d.color}
            strokeWidth={aktif === i ? 30 : 24}
            strokeDasharray={`${Math.max(d.uzunluk - bosluk, 0.5)} ${cevre}`}
            strokeDashoffset={-d.baslangic}
            onMouseEnter={() => setAktif(i)}
            onMouseLeave={() => setAktif(null)}
            onClick={() => setAktif(aktif === i ? null : i)}
            style={{ transition: 'stroke-width .2s', cursor: 'pointer' }}
          >
            <title>{`${d.name}: ${para(d.value)}`}</title>
          </circle>
        ))}
      </g>
      <text x="100" y="94" textAnchor="middle" className="donut-etiket">{secili ? secili.name : 'Toplam'}</text>
      <text x="100" y="116" textAnchor="middle" className="donut-deger tutar">{para(secili ? secili.value : toplam)}</text>
    </svg>
  );
}

export function AylikGrafik({ aylar }) {
  const enBuyuk = Math.max(1, ...aylar.flatMap((a) => [a.gelir, a.gider]));
  const G = 300, Y = 150, alt = 20, ust = 8;
  const grupGenislik = G / aylar.length;
  const cubuk = Math.min(14, grupGenislik / 3);
  const yukseklik = (v) => ((Y - alt - ust) * v) / enBuyuk;

  return (
    <div>
      <svg viewBox={`0 0 ${G} ${Y}`} className="aylik-grafik" role="img" aria-label="Son aylar gelir gider grafiği">
        <line x1="0" x2={G} y1={Y - alt} y2={Y - alt} className="eksen" />
        {aylar.map((a, i) => {
          const orta = grupGenislik * i + grupGenislik / 2;
          const hGelir = yukseklik(a.gelir);
          const hGider = yukseklik(a.gider);
          return (
            <g key={a.anahtar}>
              <rect x={orta - cubuk - 1} y={Y - alt - hGelir} width={cubuk} height={hGelir} rx="3" fill="var(--yesil)">
                <title>{`${a.etiket} gelir: ${para(a.gelir)}`}</title>
              </rect>
              <rect x={orta + 1} y={Y - alt - hGider} width={cubuk} height={hGider} rx="3" fill="var(--kirmizi)">
                <title>{`${a.etiket} gider: ${para(a.gider)}`}</title>
              </rect>
              <text x={orta} y={Y - 5} textAnchor="middle" className={`eksen-yazi ${a.secili ? 'secili' : ''}`}>{a.etiket}</text>
            </g>
          );
        })}
      </svg>
      <div className="grafik-lejant">
        <span><i style={{ background: 'var(--yesil)' }} /> Gelir (bütçe hariç)</span>
        <span><i style={{ background: 'var(--kirmizi)' }} /> Gider</span>
      </div>
    </div>
  );
}
