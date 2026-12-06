// Çalıştırmak için: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { veriyiDuzenle, veriReducer, aboneliklerIsle, sonrakiOdeme, kategoriHarcamasi, sikKullanilanlar } from '../src/lib/veri.js';
import { sayiCoz, topla, para } from '../src/lib/format.js';
import { ayKaydir, ayGunSayisi, bugunStr } from '../src/lib/tarih.js';

const bos = () => veriyiDuzenle({});

test('sayiCoz Türkçe sayı yazımlarını anlar', () => {
  assert.equal(sayiCoz('12,50'), 12.5);
  assert.equal(sayiCoz('1.250,75'), 1250.75);
  assert.equal(sayiCoz('1250.75'), 1250.75);
  assert.equal(sayiCoz(' 300 ₺ '), 300);
  assert.ok(Number.isNaN(sayiCoz('abc')));
  assert.ok(Number.isNaN(sayiCoz('')));
});

test('topla kayan nokta hatası yapmaz', () => {
  assert.equal(topla([{ miktar: 0.1 }, { miktar: 0.2 }]), 0.3);
});

test('para Türkçe biçimlendirir', () => {
  assert.match(para(1234.5), /^1\.234,5\s₺$/);
});

test('tarih yardımcıları', () => {
  assert.equal(ayKaydir('2026-01', -1), '2025-12');
  assert.equal(ayKaydir('2026-12', 1), '2027-01');
  assert.equal(ayGunSayisi(2026, 2), 28);
  assert.equal(ayGunSayisi(2028, 2), 29);
  assert.match(bugunStr(new Date(2026, 0, 5, 1, 30)), /^2026-01-05$/);
});

test('eski sürüm verisi yeni biçime taşınır', () => {
  const v = veriyiDuzenle({
    butce: 8000,
    harcamalar: [{ id: 1, isim: 'Ekmek', miktar: 10, kategori: 'Market', tarih: '2026-12-01' }],
    abonelikler: [{ id: 2, isim: 'Netflix', miktar: 230, gun: 15, sonOdeme: '2026-9' }],
  });
  assert.equal(v.aylikButce, 8000);
  assert.equal(v.islemler[0].tip, 'gider');
  assert.equal(v.abonelikler[0].tip, 'gider');
  assert.deepEqual(v.kategoriLimitleri, {});
});

test('sabit gider: kısa ayda son güne kayar ve kaçırılan aylar eklenir', () => {
  const v = { ...bos(), abonelikler: veriyiDuzenle({ abonelikler: [{ id: 'n', isim: 'Netflix', miktar: 230, gun: 31, sonOdeme: '2026-01' }] }).abonelikler };
  const sonuc = aboneliklerIsle(v, '2026-03-31');
  const tarihler = sonuc.islemler.map((i) => i.tarih);
  assert.deepEqual(tarihler, ['2026-02-28', '2026-03-31']);
  assert.equal(sonuc.abonelikler[0].sonOdeme, '2026-03');
});

test('sabit gider: aynı gün ikinci kez çalışınca tekrar eklemez', () => {
  let v = veriReducer(bos(), { tip: 'ABONELIK_EKLE', abonelik: { isim: 'İnternet', miktar: 400, gun: 5, kategori: 'Fatura', tip: 'gider', baslangic: '2026-12-01' } });
  v = aboneliklerIsle(v, '2026-12-06');
  const ikinci = aboneliklerIsle(v, '2026-12-06');
  assert.equal(v.islemler.length, 1);
  assert.equal(ikinci, v); // değişiklik yok → aynı nesne
});

test('sabit gider: başlangıçtan önceki vade eklenmez', () => {
  let v = veriReducer(bos(), { tip: 'ABONELIK_EKLE', abonelik: { isim: 'Spor', miktar: 900, gun: 1, kategori: 'Diğer', tip: 'gider', baslangic: '2026-12-06' } });
  v = aboneliklerIsle(v, '2026-12-06');
  assert.equal(v.islemler.length, 0);
  assert.equal(sonrakiOdeme(v.abonelikler[0], '2026-12-06'), '2027-01-01');
  v = aboneliklerIsle(v, '2027-01-01');
  assert.equal(v.islemler.length, 1);
});

test('düzenli gelir gelir olarak eklenir', () => {
  let v = veriReducer(bos(), { tip: 'ABONELIK_EKLE', abonelik: { isim: 'Maaş', miktar: 20000, gun: 1, kategori: 'Maaş', tip: 'gelir', baslangic: '2026-12-01' } });
  v = aboneliklerIsle(v, '2026-12-02');
  assert.equal(v.islemler[0].tip, 'gelir');
});

test('durdurulmuş düzenli işlem çekilmez', () => {
  let v = veriReducer(bos(), { tip: 'ABONELIK_EKLE', abonelik: { isim: 'X', miktar: 10, gun: 1, kategori: 'Diğer', tip: 'gider', baslangic: '2026-12-01', aktif: false } });
  v = aboneliklerIsle(v, '2026-12-02');
  assert.equal(v.islemler.length, 0);
});

test('kategori yeniden adlandırma işlemleri ve limiti taşır', () => {
  let v = veriReducer(bos(), { tip: 'ISLEM_EKLE', islem: { tip: 'gider', isim: 'a', miktar: 5, kategori: 'Market', not: '', tarih: '2026-12-01' } });
  v = veriReducer(v, { tip: 'LIMIT_AYARLA', kategori: 'Market', miktar: 3000 });
  v = veriReducer(v, { tip: 'KATEGORI_YENIDEN_ADLANDIR', eski: 'Market', yeni: 'Mutfak', gelir: false });
  assert.ok(v.kategoriler.includes('Mutfak'));
  assert.ok(!v.kategoriler.includes('Market'));
  assert.equal(v.islemler[0].kategori, 'Mutfak');
  assert.deepEqual(v.kategoriLimitleri, { Mutfak: 3000 });
});

test('kategori silinince kayıtlar Diğer\'e taşınır, Diğer silinemez', () => {
  let v = veriReducer(bos(), { tip: 'ISLEM_EKLE', islem: { tip: 'gider', isim: 'film', miktar: 50, kategori: 'Eğlence', not: '', tarih: '2026-12-01' } });
  v = veriReducer(v, { tip: 'KATEGORI_SIL', ad: 'Eğlence', gelir: false });
  assert.equal(v.islemler[0].kategori, 'Diğer');
  assert.ok(!v.kategoriler.includes('Eğlence'));
  const ayni = veriReducer(v, { tip: 'KATEGORI_SIL', ad: 'Diğer', gelir: false });
  assert.equal(ayni, v);
});

test('kumbara: para ekle gider, çek gelir yazar', () => {
  let v = veriReducer(bos(), { tip: 'HEDEF_EKLE', hedef: { isim: 'Kamera', hedefMiktar: 1000 } });
  const id = v.hedefler[0].id;
  v = veriReducer(v, { tip: 'HEDEF_PARA', id, miktar: 300, tarih: '2026-12-06' });
  v = veriReducer(v, { tip: 'HEDEF_PARA', id, miktar: -100, tarih: '2026-12-06' });
  assert.equal(v.hedefler[0].biriken, 200);
  assert.deepEqual(v.islemler.map((i) => [i.tip, i.miktar]), [['gider', 300], ['gelir', 100]]);
});

test('kategoriHarcamasi ve sikKullanilanlar', () => {
  let v = bos();
  for (const [isim, miktar, tarih] of [['Benzin', 500, '2026-12-01'], ['Benzin', 600, '2026-12-04'], ['Kahve', 80, '2026-12-02'], ['Benzin', 450, '2026-11-20']]) {
    v = veriReducer(v, { tip: 'ISLEM_EKLE', islem: { tip: 'gider', isim, miktar, kategori: 'Yakıt', not: '', tarih } });
  }
  assert.equal(kategoriHarcamasi(v.islemler, '2026-12', 'Yakıt'), 1180);
  const sik = sikKullanilanlar(v.islemler, '2026-12-06');
  assert.equal(sik.length, 1);
  assert.equal(sik[0].isim, 'Benzin');
  assert.equal(sik[0].miktar, 600); // en son girilen tutar
});

test('TUMUNU_SIL varsayılan veriye döner', () => {
  let v = veriReducer(bos(), { tip: 'BUTCE_AYARLA', miktar: 1 });
  v = veriReducer(v, { tip: 'TUMUNU_SIL' });
  assert.equal(v.aylikButce, 5000);
  assert.equal(v.islemler.length, 0);
});
