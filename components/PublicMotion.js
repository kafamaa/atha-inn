'use client';
import { useEffect } from 'react';

/** Progressive enhancement: all content stays visible when JavaScript or animation is disabled. */
export default function PublicMotion() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    const targets = document.querySelectorAll(
      '.island-introduction, .island-preview-heading, .island-preview-card, .welcome, .rooms-grid .room-card, .services-grid .service-card, .info-card, .gallery-slider, #contact .fact, .island-guide-page .discover-group, .island-day-item, .island-guide-page-hero .section, .modern-booking, .track-form'
    );
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('pub-in-view');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.07, rootMargin: '0px 0px -28px 0px' });
    targets.forEach((element, index) => {
      element.classList.add('pub-reveal');
      element.style.setProperty('--pub-delay', `${Math.min(index % 4, 3) * 65}ms`);
      observer.observe(element);
    });
    return () => {
      observer.disconnect();
      targets.forEach((el) => {
        el.classList.remove('pub-reveal', 'pub-in-view');
        el.style.removeProperty('--pub-delay');
      });
    };
  }, []);
  return null;
}
