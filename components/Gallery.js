'use client';
import { useEffect, useRef, useState } from 'react';

export default function Gallery({ items = [] }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const startX = useRef(null);
  const count = items.length;
  const selected = items[active] || items[0];
  const openItem = items[lightbox];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || lightbox >= 0 || selected?.kind === 'video' || reducedMotion) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') setActive((x) => (x + 1) % count);
    }, 5500);
    return () => clearInterval(timer);
  }, [active, count, paused, lightbox, selected?.kind, reducedMotion]);

  useEffect(() => {
    if (lightbox < 0) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(-1);
      if (e.key === 'ArrowRight' && count > 1) setLightbox((x) => (x + 1) % count);
      if (e.key === 'ArrowLeft' && count > 1) setLightbox((x) => (x - 1 + count) % count);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightbox, count]);

  if (!count) return null;

  const prev = () => setActive((x) => (x - 1 + count) % count);
  const next = () => setActive((x) => (x + 1) % count);
  const touchStart = (e) => { startX.current = e.touches[0]?.clientX ?? null; };
  const touchEnd = (e) => {
    if (startX.current == null || count < 2) return;
    const distance = (e.changedTouches[0]?.clientX ?? startX.current) - startX.current;
    startX.current = null;
    if (Math.abs(distance) > 50) distance < 0 ? next() : prev();
  };
  return (
    <>
      <div className="gallery-slider" aria-label="ATHA INN photo and video slideshow"
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)} onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); }}
        onTouchStart={touchStart} onTouchEnd={touchEnd}>
        <div className="gallery-slider-stage">
          {items.map((g, index) => (
            <div key={g.id || index} className={`gallery-slide ${index === active ? 'is-active' : ''}`} aria-hidden={index !== active}>
              {g.kind === 'video'
                ? index === active && <video src={g.url} controls playsInline preload="metadata" aria-label={g.caption || 'Island gallery video'} />
                : <img src={g.url} alt={g.caption || `ATHA INN gallery photo ${index + 1}`} loading={index === 0 ? 'eager' : 'lazy'} />}
            </div>
          ))}
          <div className="gallery-slider-shade" aria-hidden="true"></div>
          <div className="gallery-slider-caption" aria-live="off">
            <span>ATHA INN · SH. KANDITHEEMU</span>
            <strong>{selected.caption || (selected.kind === 'video' ? 'Life on the island · Video' : 'Island moments')}</strong>
            <small>{active + 1} / {count}</small>
          </div>
          {count > 1 && <>
            <button type="button" className="gallery-slider-nav gallery-slider-prev" onClick={prev} aria-label="Previous gallery slide">‹</button>
            <button type="button" className="gallery-slider-nav gallery-slider-next" onClick={next} aria-label="Next gallery slide">›</button>
          </>}
          {selected.kind !== 'video' && <button type="button" className="gallery-slider-expand" onClick={() => setLightbox(active)} aria-label="View current photo full screen">⤢ <span>View photo</span></button>}
        </div>
        {count > 1 && <div className="gallery-slider-footer">
          <div className="gallery-slider-dots" role="group" aria-label="Select gallery photo">
            {items.map((g, index) => <button key={g.id || index} type="button" className={index === active ? 'on' : ''} aria-label={`Show slide ${index + 1}${g.caption ? ': ' + g.caption : ''}`} aria-current={index === active ? 'true' : undefined} onClick={() => setActive(index)} />)}
          </div>
          <button type="button" className="gallery-slider-pause" onClick={() => setPaused((x) => !x)} aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}>{paused ? '▶ Play' : 'Ⅱ Pause'}</button>
        </div>}
      </div>
      {openItem && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Gallery full-screen view" onClick={(e) => { if (e.target === e.currentTarget) setLightbox(-1); }}>
        <div style={{ textAlign: 'center' }}>
          {openItem.kind === 'video' ? <video src={openItem.url} controls autoPlay playsInline /> : <img src={openItem.url} alt={openItem.caption || 'ATHA INN gallery photo'} />}
          {openItem.caption ? <p>{openItem.caption}</p> : null}
        </div>
        <button type="button" className="btn x" onClick={() => setLightbox(-1)} aria-label="Close full screen">✕</button>
        {count > 1 && <>
          <button type="button" className="btn nav prev" onClick={() => setLightbox((lightbox - 1 + count) % count)} aria-label="Previous photo">‹</button>
          <button type="button" className="btn nav next" onClick={() => setLightbox((lightbox + 1) % count)} aria-label="Next photo">›</button>
        </>}
      </div>}
    </>
  );
}
