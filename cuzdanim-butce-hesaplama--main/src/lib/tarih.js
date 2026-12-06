// Tarih yardımcıları — hepsi YEREL saate göre çalışır.
// (Eski kodda toISOString() kullanılıyordu; bu UTC verdiği için Türkiye'de
// gece 00:00–03:00 arası eklenen kayıtlar bir önceki güne yazılıyordu.)

const iki = (n) => String(n).padStart(2, '0');

export const tarihStr = (yil, ay, gun) => `${yil}-${iki(ay)}-${iki(gun)}`;

export const bugunStr = (d = new Date()) => tarihStr(d.getFullYear(), d.getMonth() + 1, d.getDate());

/** 'YYYY-MM' */
export const ayAnahtari = (yil, ay) => `${yil}-${iki(ay)}`;

/** '2026-9' veya '2026-09' → [2026, 9] (eski kayıt biçimini de okur) */
export const ayCoz = (anahtar) => {
  const [y, m] = String(anahtar).split('-').map(Number);
  return [y, m];
};

export const tarihtenAy = (tarih) => tarih.slice(0, 7);

export const ayGunSayisi = (yil, ay) => new Date(yil, ay, 0).getDate();

export const ayKaydir = (anahtar, fark) => {
  const [y, m] = ayCoz(anahtar);
  const d = new Date(y, m - 1 + fark, 1);
  return ayAnahtari(d.getFullYear(), d.getMonth() + 1);
};

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export const ayEtiketi = (anahtar, kisa = false) => {
  const [y, m] = ayCoz(anahtar);
  const ad = AYLAR[m - 1] ?? '';
  return kisa ? ad.slice(0, 3) : `${ad} ${y}`;
};

/** '2026-12-06' → '06.12.2026' */
export const tarihGoster = (tarih) => tarih.split('-').reverse().join('.');
