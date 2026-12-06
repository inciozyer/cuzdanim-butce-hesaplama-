const paraBicimi = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** 1234.5 → '1.234,5 ₺' */
export const para = (sayi) => `${paraBicimi.format(Number(sayi) || 0)} ₺`;

/** Kullanıcı girdisini sayıya çevirir: '12,50' ve '1.250,75' gibi Türkçe yazımları da kabul eder. */
export const sayiCoz = (metin) => {
  if (typeof metin === 'number') return metin;
  let s = String(metin ?? '').trim().replace(/\s|₺/g, '');
  if (!s) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
};

/** Kayan nokta hatalarını (0.1 + 0.2) önlemek için kuruş bazında toplar. */
export const topla = (dizi, alan = 'miktar') =>
  Math.round(dizi.reduce((t, x) => t + Math.round((Number(x[alan]) || 0) * 100), 0)) / 100;

export const yeniId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
