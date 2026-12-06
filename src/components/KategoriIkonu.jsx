import { FaShoppingCart, FaFileInvoiceDollar, FaFilm, FaGraduationCap, FaBox, FaTag, FaPiggyBank, FaWallet, FaBriefcase, FaMotorcycle, FaUtensils, FaBus, FaHeartbeat, FaGasPump } from 'react-icons/fa';
import { kategoriRengi } from '../lib/kategori.js';

const IKONLAR = {
  Market: FaShoppingCart,
  Fatura: FaFileInvoiceDollar,
  Eğlence: FaFilm,
  Eğitim: FaGraduationCap,
  Diğer: FaBox,
  Birikim: FaPiggyBank,
  Yemek: FaUtensils,
  Ulaşım: FaBus,
  Yakıt: FaGasPump,
  Sağlık: FaHeartbeat,
  Maaş: FaBriefcase,
  Kurye: FaMotorcycle,
  'Ek Gelir': FaWallet,
};

export default function KategoriIkonu({ kategori, boyut = 20 }) {
  const Ikon = IKONLAR[kategori] ?? FaTag;
  return <Ikon style={{ color: kategoriRengi(kategori), fontSize: boyut }} aria-hidden="true" />;
}
