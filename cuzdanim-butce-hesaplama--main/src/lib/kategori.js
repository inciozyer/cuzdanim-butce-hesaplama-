// Kategori renkleri. (İkonlar components/KategoriIkonu.jsx içinde; bu dosya React'e
// bağımlı olmadığı için testlerde doğrudan Node ile çalıştırılabilir.)

export const SABIT_RENKLER = {
  Market: '#3498db',
  Fatura: '#e67e22',
  Eğlence: '#9b59b6',
  Eğitim: '#2ecc71',
  Diğer: '#f1c40f',
  Birikim: '#1abc9c',
  Yemek: '#e84393',
  Ulaşım: '#00cec9',
  Yakıt: '#d35400',
  Sağlık: '#e74c3c',
  Maaş: '#2ecc71',
  Kurye: '#27ae60',
  'Ek Gelir': '#16a085',
};

const PALET = ['#3498db', '#e67e22', '#9b59b6', '#2ecc71', '#95a5a6', '#f1c40f', '#e74c3c', '#1abc9c', '#fd79a8', '#6c5ce7'];

// Kullanıcının eklediği kategoriler her yerde (liste, grafik) aynı renkte görünsün diye
// rengi isimden türetiyoruz.
const isimdenRenk = (isim) => {
  let h = 0;
  for (const c of isim) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return PALET[h % PALET.length];
};

export const kategoriRengi = (kat) => SABIT_RENKLER[kat] ?? isimdenRenk(String(kat));

export const VARSAYILAN_GIDER_KATEGORILERI = ['Market', 'Fatura', 'Eğlence', 'Eğitim', 'Diğer'];
export const VARSAYILAN_GELIR_KATEGORILERI = ['Maaş', 'Kurye', 'Ek Gelir', 'Diğer'];
