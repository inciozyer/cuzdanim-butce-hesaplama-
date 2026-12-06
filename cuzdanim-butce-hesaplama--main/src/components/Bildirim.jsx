import { useEffect } from 'react';

/** Alt kısımda kısa süre görünen bildirim; isteğe bağlı "Geri Al" düğmesi taşır. */
export default function Bildirim({ bildirim, onKapat }) {
  useEffect(() => {
    if (!bildirim) return;
    const t = setTimeout(onKapat, bildirim.sure ?? 4000);
    return () => clearTimeout(t);
  }, [bildirim, onKapat]);

  if (!bildirim) return null;
  return (
    <div className={`bildirim ${bildirim.hata ? 'hata' : bildirim.uyari ? 'uyari' : ''}`} role="status">
      <span>{bildirim.mesaj}</span>
      {bildirim.geriAl && (
        <button type="button" onClick={() => { bildirim.geriAl(); onKapat(); }}>
          Geri Al
        </button>
      )}
    </div>
  );
}
