import { VARSAYILAN_GIDER_KATEGORILERI, VARSAYILAN_GELIR_KATEGORILERI } from './kategori.js';
import { ayAnahtari, ayCoz, ayGunSayisi, tarihStr } from './tarih.js';
import { yeniId } from './format.js';

export const DEPO_ANAHTARI = 'cuzdanim_veri';
export const TEMA_ANAHTARI = 'tema';

const oku = (anahtar) => {
  try {
    const kayit = localStorage.getItem(anahtar);
    return kayit ? JSON.parse(kayit) : undefined;
  } catch {
    return undefined;
  }
};

const dizi = (x) => (Array.isArray(x) ? x : []);
const sayi = (x, v = 0) => (Number.isFinite(Number(x)) ? Number(x) : v);

/** Her türlü girdiyi (eski kayıt, yedek dosyası) güvenli ve eksiksiz bir veri nesnesine çevirir. */
export function veriyiDuzenle(ham = {}) {
  const islemler = dizi(ham.islemler ?? ham.harcamalar)
    .filter((h) => h && h.tarih && Number(h.miktar) > 0)
    .map((h) => ({
      id: h.id ?? yeniId(),
      tip: h.tip === 'gelir' ? 'gelir' : 'gider',
      isim: String(h.isim ?? ''),
      miktar: sayi(h.miktar),
      kategori: h.kategori || 'Diğer',
      not: h.not || '',
      tarih: String(h.tarih).slice(0, 10),
      zaman: h.zaman ?? (typeof h.id === 'number' ? Math.floor(h.id) : 0),
      ...(h.kaynak ? { kaynak: h.kaynak } : {}),
    }));

  const kategoriler = dizi(ham.kategoriler).filter(Boolean);
  const limitler = {};
  for (const [k, v] of Object.entries(ham.kategoriLimitleri ?? {})) if (Number(v) > 0) limitler[k] = Number(v);
  const gelirKategorileri = dizi(ham.gelirKategorileri).filter(Boolean);

  return {
    surum: 2,
    aylikButce: sayi(ham.aylikButce ?? ham.butce, 5000),
    islemler,
    kategoriler: kategoriler.length ? kategoriler : [...VARSAYILAN_GIDER_KATEGORILERI],
    gelirKategorileri: gelirKategorileri.length ? gelirKategorileri : [...VARSAYILAN_GELIR_KATEGORILERI],
    kategoriLimitleri: limitler,
    abonelikler: dizi(ham.abonelikler).map((a) => ({
      id: a.id ?? yeniId(),
      tip: a.tip === 'gelir' ? 'gelir' : 'gider',
      isim: String(a.isim ?? ''),
      miktar: sayi(a.miktar),
      kategori: a.kategori || 'Fatura',
      gun: Math.min(Math.max(sayi(a.gun, 1), 1), 31),
      sonOdeme: a.sonOdeme || '',
      baslangic: a.baslangic || '',
      aktif: a.aktif !== false,
    })),
    hedefler: dizi(ham.hedefler).map((h) => ({
      id: h.id ?? yeniId(),
      isim: String(h.isim ?? ''),
      hedefMiktar: sayi(h.hedefMiktar),
      biriken: sayi(h.biriken),
      sonTarih: h.sonTarih || '',
    })),
  };
}

/** İlk açılış: yeni biçimde kayıt varsa onu, yoksa eski sürümün anahtarlarını okur (veri kaybolmaz). */
export function veriyiYukle() {
  const yeni = oku(DEPO_ANAHTARI);
  if (yeni) return veriyiDuzenle(yeni);
  return veriyiDuzenle({
    butce: oku('butce'),
    harcamalar: oku('harcamalar'),
    kategoriler: oku('kategoriler'),
    abonelikler: oku('abonelikler'),
    hedefler: oku('hedefler'),
  });
}

export function veriyiKaydet(veri) {
  try {
    localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(veri));
    return true;
  } catch {
    return false; // depolama dolu / gizli sekme
  }
}

export function temayiYukle() {
  const t = oku(TEMA_ANAHTARI);
  if (typeof t === 'boolean') return t;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

/**
 * Vadesi gelen sabit giderleri işler. SAF fonksiyondur: aynı veriyle iki kez çağrılsa da
 * ikinci çağrıda bir şey eklemez. Eski koddaki iki sorun burada çözüldü:
 *  - StrictMode/yeniden render'da aynı ödeme iki kez eklenebiliyordu.
 *  - 29/30/31 gibi günler kısa aylarda hiç çekilmiyordu (ör. Şubat'ta 31).
 * Uygulama birkaç ay açılmasa bile kaçırılan aylar geriye dönük eklenir (en fazla 24 ay).
 */
export function aboneliklerIsle(veri, bugun) {
  const [by, bm] = ayCoz(bugun);
  const mevcutIdler = new Set(veri.islemler.map((i) => i.id));
  const yeniIslemler = [];
  let degisti = false;

  const abonelikler = veri.abonelikler.map((ab) => {
    if (!ab.aktif) return ab;
    let y, m;
    if (ab.sonOdeme) {
      [y, m] = ayCoz(ab.sonOdeme);
      m += 1;
      if (m > 12) { m = 1; y += 1; }
    } else if (ab.baslangic) {
      [y, m] = ayCoz(ab.baslangic);
    } else {
      [y, m] = [by, bm];
    }

    let son = ab.sonOdeme;
    for (let adim = 0; adim < 24 && (y < by || (y === by && m <= bm)); adim++) {
      const vade = tarihStr(y, m, Math.min(ab.gun, ayGunSayisi(y, m)));
      if (vade > bugun) break;
      const anahtar = ayAnahtari(y, m);
      const id = `abonelik-${ab.id}-${anahtar}`;
      if ((!ab.baslangic || vade >= ab.baslangic) && !mevcutIdler.has(id)) {
        yeniIslemler.push({
          id, tip: ab.tip === 'gelir' ? 'gelir' : 'gider', isim: ab.isim, miktar: ab.miktar, kategori: ab.kategori,
          not: ab.tip === 'gelir' ? 'Düzenli gelir (otomatik)' : 'Aylık sabit gider (otomatik)', tarih: vade, zaman: Date.now(), kaynak: 'abonelik',
        });
      }
      son = anahtar;
      m += 1;
      if (m > 12) { m = 1; y += 1; }
    }
    if (son !== ab.sonOdeme) {
      degisti = true;
      return { ...ab, sonOdeme: son };
    }
    return ab;
  });

  if (!degisti) return veri;
  return { ...veri, abonelikler, islemler: [...veri.islemler, ...yeniIslemler] };
}

/** Bir aboneliğin sıradaki çekim tarihi. */
export function sonrakiOdeme(ab, bugun) {
  let [y, m] = ayCoz(bugun);
  for (let i = 0; i < 2; i++) {
    const vade = tarihStr(y, m, Math.min(ab.gun, ayGunSayisi(y, m)));
    const odendi = ab.sonOdeme && ayAnahtari(...ayCoz(ab.sonOdeme)) >= ayAnahtari(y, m);
    if (vade >= bugun && !odendi) return vade;
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return tarihStr(y, m, Math.min(ab.gun, ayGunSayisi(y, m)));
}

/** Bir ayda, belirli bir kategoride yapılan toplam gider. */
export function kategoriHarcamasi(islemler, ay, kategori) {
  let t = 0;
  for (const i of islemler) if (i.tip === 'gider' && i.kategori === kategori && i.tarih.startsWith(ay)) t += Math.round(i.miktar * 100);
  return t / 100;
}

/**
 * Son 90 günde en sık girilen işlemler (hızlı ekleme çipleri için).
 * Otomatik ve kumbara kayıtları hariç; her biri için son kullanılan tutar döner.
 */
export function sikKullanilanlar(islemler, bugun, adet = 6) {
  const sinir = new Date(bugun);
  sinir.setDate(sinir.getDate() - 90);
  const sinirStr = sinir.toISOString().slice(0, 10);
  const harita = new Map();
  for (const i of islemler) {
    if (i.kaynak || i.tarih < sinirStr) continue;
    const anahtar = `${i.tip}|${i.isim.toLocaleLowerCase('tr-TR')}|${i.kategori}`;
    const o = harita.get(anahtar);
    if (!o) harita.set(anahtar, { tip: i.tip, isim: i.isim, kategori: i.kategori, miktar: i.miktar, sayi: 1, son: i.tarih });
    else {
      o.sayi += 1;
      if (i.tarih >= o.son) { o.son = i.tarih; o.miktar = i.miktar; }
    }
  }
  return [...harita.values()]
    .filter((o) => o.sayi >= 2)
    .sort((a, b) => b.sayi - a.sayi || b.son.localeCompare(a.son))
    .slice(0, adet);
}

const kategoriAlani = (gelir) => (gelir ? 'gelirKategorileri' : 'kategoriler');
const tipi = (gelir) => (gelir ? 'gelir' : 'gider');

// ---------------- Reducer ----------------

export function veriReducer(veri, eylem) {
  switch (eylem.tip) {
    case 'ISLEM_EKLE':
      return { ...veri, islemler: [...veri.islemler, { id: yeniId(), zaman: Date.now(), ...eylem.islem }] };
    case 'ISLEM_GUNCELLE':
      return { ...veri, islemler: veri.islemler.map((i) => (i.id === eylem.islem.id ? { ...i, ...eylem.islem } : i)) };
    case 'ISLEM_SIL':
      return { ...veri, islemler: veri.islemler.filter((i) => i.id !== eylem.id) };
    case 'ISLEM_GERI_YUKLE':
      return veri.islemler.some((i) => i.id === eylem.islem.id) ? veri : { ...veri, islemler: [...veri.islemler, eylem.islem] };

    case 'BUTCE_AYARLA':
      return { ...veri, aylikButce: eylem.miktar };

    case 'KATEGORI_EKLE': {
      const alan = eylem.gelir ? 'gelirKategorileri' : 'kategoriler';
      return veri[alan].includes(eylem.ad) ? veri : { ...veri, [alan]: [...veri[alan], eylem.ad] };
    }

    case 'KATEGORI_YENIDEN_ADLANDIR': {
      // Kategori adı değişince o kategorideki işlemler, düzenli işlemler ve limit de taşınır
      const { eski, yeni, gelir } = eylem;
      const alan = kategoriAlani(gelir);
      if (!yeni || eski === yeni || veri[alan].includes(yeni)) return veri;
      const tip = tipi(gelir);
      const limitler = { ...veri.kategoriLimitleri };
      if (!gelir && limitler[eski] != null) { limitler[yeni] = limitler[eski]; delete limitler[eski]; }
      return {
        ...veri,
        [alan]: veri[alan].map((k) => (k === eski ? yeni : k)),
        islemler: veri.islemler.map((i) => (i.tip === tip && i.kategori === eski ? { ...i, kategori: yeni } : i)),
        abonelikler: veri.abonelikler.map((a) => (a.tip === tip && a.kategori === eski ? { ...a, kategori: yeni } : a)),
        kategoriLimitleri: limitler,
      };
    }
    case 'KATEGORI_SIL': {
      // Silinen kategorideki kayıtlar "Diğer"e taşınır; hiçbir işlem kaybolmaz
      const { ad, gelir } = eylem;
      const alan = kategoriAlani(gelir);
      if (ad === 'Diğer' || !veri[alan].includes(ad)) return veri;
      const tip = tipi(gelir);
      let liste = veri[alan].filter((k) => k !== ad);
      if (!liste.includes('Diğer')) liste = [...liste, 'Diğer'];
      const limitler = { ...veri.kategoriLimitleri };
      if (!gelir) delete limitler[ad];
      return {
        ...veri,
        [alan]: liste,
        islemler: veri.islemler.map((i) => (i.tip === tip && i.kategori === ad ? { ...i, kategori: 'Diğer' } : i)),
        abonelikler: veri.abonelikler.map((a) => (a.tip === tip && a.kategori === ad ? { ...a, kategori: 'Diğer' } : a)),
        kategoriLimitleri: limitler,
      };
    }
    case 'LIMIT_AYARLA': {
      const limitler = { ...veri.kategoriLimitleri };
      if (eylem.miktar > 0) limitler[eylem.kategori] = eylem.miktar;
      else delete limitler[eylem.kategori];
      return { ...veri, kategoriLimitleri: limitler };
    }

    case 'ABONELIK_EKLE':
      return { ...veri, abonelikler: [...veri.abonelikler, { id: yeniId(), sonOdeme: '', aktif: true, ...eylem.abonelik }] };
    case 'ABONELIK_DEGISTIR':
      return { ...veri, abonelikler: veri.abonelikler.map((a) => (a.id === eylem.id ? { ...a, ...eylem.degisiklik } : a)) };
    case 'ABONELIK_SIL':
      return { ...veri, abonelikler: veri.abonelikler.filter((a) => a.id !== eylem.id) };
    case 'ABONELIK_ISLE':
      return aboneliklerIsle(veri, eylem.bugun);

    case 'HEDEF_EKLE':
      return { ...veri, hedefler: [...veri.hedefler, { id: yeniId(), biriken: 0, ...eylem.hedef }] };
    case 'HEDEF_SIL':
      return { ...veri, hedefler: veri.hedefler.filter((h) => h.id !== eylem.id) };
    case 'HEDEF_PARA': {
      // miktar > 0: kumbaraya para at (gider), miktar < 0: kumbaradan çek (gelir)
      const hedef = veri.hedefler.find((h) => h.id === eylem.id);
      if (!hedef) return veri;
      const tutar = eylem.miktar;
      const cekim = tutar < 0;
      return {
        ...veri,
        hedefler: veri.hedefler.map((h) =>
          h.id === eylem.id ? { ...h, biriken: Math.max(0, Math.round((h.biriken + tutar) * 100) / 100) } : h,
        ),
        islemler: [
          ...veri.islemler,
          {
            id: yeniId(), zaman: Date.now(), kaynak: 'kumbara',
            tip: cekim ? 'gelir' : 'gider',
            isim: cekim ? `Kumbaradan Çekildi (${hedef.isim})` : `Kumbaraya Aktarıldı (${hedef.isim})`,
            miktar: Math.abs(tutar), kategori: 'Birikim', not: '', tarih: eylem.tarih,
          },
        ],
      };
    }

    case 'TUMUNU_SIL':
      return veriyiDuzenle({});
    case 'VERI_DEGISTIR':
      return veriyiDuzenle(eylem.veri);
    default:
      return veri;
  }
}
