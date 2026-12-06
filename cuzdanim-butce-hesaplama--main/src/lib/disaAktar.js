import { bugunStr } from './tarih.js';

const indir = (icerik, dosyaAdi, tur) => {
  const blob = new Blob([icerik], { type: tur });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = dosyaAdi;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Virgül, tırnak veya satır sonu içeren alanlar CSV'yi bozmasın diye tırnak içine alınır.
// Başında = + - @ olan metinler Excel'de formül olarak çalışmasın diye ' ile başlatılır.
const hucre = (deger) => {
  let s = String(deger ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Excel'in Türkçe ayarlarıyla doğrudan açılabilmesi için ; ayraç ve virgüllü ondalık kullanılır. */
export function csvIndir(islemler) {
  const baslik = ['Tarih', 'Tür', 'İsim', 'Kategori', 'Tutar', 'Not'];
  const satirlar = [...islemler]
    .sort((a, b) => a.tarih.localeCompare(b.tarih))
    .map((i) =>
      [i.tarih, i.tip === 'gelir' ? 'Gelir' : 'Gider', i.isim, i.kategori, String(i.miktar).replace('.', ','), i.not]
        .map(hucre)
        .join(';'),
    );
  indir('﻿' + [baslik.join(';'), ...satirlar].join('\r\n'), `cuzdanim_rapor_${bugunStr()}.csv`, 'text/csv;charset=utf-8');
}

export function yedekIndir(veri) {
  indir(JSON.stringify({ uygulama: 'cuzdanim', tarih: new Date().toISOString(), veri }, null, 2), `cuzdanim_yedek_${bugunStr()}.json`, 'application/json');
}

/** Yedek dosyasını okur; hem {veri: …} sarmalı hem de düz veri nesnesini kabul eder. */
export async function yedekOku(dosya) {
  const metin = await dosya.text();
  const json = JSON.parse(metin);
  const veri = json?.veri ?? json;
  if (!veri || typeof veri !== 'object' || (!Array.isArray(veri.islemler) && !Array.isArray(veri.harcamalar))) {
    throw new Error('Bu dosya bir Cüzdanım yedeği gibi görünmüyor.');
  }
  return veri;
}
