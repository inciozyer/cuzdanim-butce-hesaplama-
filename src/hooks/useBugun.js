import { useEffect, useState } from 'react';
import { bugunStr } from '../lib/tarih.js';

/**
 * Bugünün tarihini (YYYY-MM-DD) döndürür ve gece yarısı geçtiğinde ya da uygulama
 * arka plandan öne geldiğinde günceller. Böylece telefonda açık kalan PWA'da
 * sabit giderler ve "bugün" varsayılanı eskimez.
 */
export default function useBugun() {
  const [bugun, setBugun] = useState(bugunStr);

  useEffect(() => {
    const guncelle = () => setBugun(bugunStr());
    const zamanlayici = setInterval(guncelle, 60_000);
    document.addEventListener('visibilitychange', guncelle);
    window.addEventListener('focus', guncelle);
    return () => {
      clearInterval(zamanlayici);
      document.removeEventListener('visibilitychange', guncelle);
      window.removeEventListener('focus', guncelle);
    };
  }, []);

  return bugun;
}
