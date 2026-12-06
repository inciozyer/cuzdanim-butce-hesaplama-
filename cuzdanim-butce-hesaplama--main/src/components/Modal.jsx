import { useEffect, useRef } from 'react';

/** alert()/prompt()/confirm() yerine kullanılan, temaya uyan pencere. Esc veya dışarı tıklayınca kapanır. */
export default function Modal({ baslik, onKapat, children }) {
  const kutu = useRef(null);

  useEffect(() => {
    const tus = (e) => e.key === 'Escape' && onKapat();
    document.addEventListener('keydown', tus);
    kutu.current?.querySelector('input, button')?.focus();
    return () => document.removeEventListener('keydown', tus);
  }, [onKapat]);

  return (
    <div className="modal-arka" onMouseDown={(e) => e.target === e.currentTarget && onKapat()}>
      <div className="modal-kutu" role="dialog" aria-modal="true" aria-label={baslik} ref={kutu}>
        <h3>{baslik}</h3>
        {children}
      </div>
    </div>
  );
}
