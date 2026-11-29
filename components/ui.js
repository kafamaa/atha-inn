'use client';
import { useEffect, useRef } from 'react';

export function Sheet({ title, onClose, children }) {
  const closeRef = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previous?.isConnected && typeof previous.focus === 'function') previous.focus();
    };
  }, [onClose]);
  return (
    <div className="sheet staff-sheet-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet-card staff-sheet-card" role="dialog" aria-modal="true" aria-label={title}>
        <div className="sheet-head staff-sheet-header">
          <div className="staff-sheet-title-wrap">
            <span className="staff-sheet-kicker">ATHA INN · STAFF ACTION</span>
            <h2>{title}</h2>
          </div>
          <button className="icon-btn staff-sheet-close" ref={closeRef} type="button" onClick={onClose} aria-label="Close dialog">✕</button>
        </div>
        <div className="staff-sheet-content">{children}</div>
      </div>
    </div>
  );
}

export const Opts = ({ list }) => list.map((o) => {
  const [v, l] = Array.isArray(o) ? o : [o, o];
  return <option key={v} value={v}>{l}</option>;
});

export const Chip = ({ s }) => <span className={`chip ${s[1]}`}>{s[0]}</span>;
