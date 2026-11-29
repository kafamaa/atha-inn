'use client';
import { useState } from 'react';

export default function StaffPageIntro({ eyebrow, title, description, tips = [], children }) {
  const [showTips, setShowTips] = useState(false);
  return (
    <section className="staff-page-intro" aria-label={title}>
      <div className="staff-page-intro-copy">
        <span className="staff-page-intro-kicker">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="staff-page-intro-actions">
        {children}
        {tips.length > 0 && <button className="staff-tips-toggle" type="button" aria-expanded={showTips} onClick={() => setShowTips((v) => !v)}>{showTips ? 'Hide tips' : 'How it works'} <span aria-hidden="true">{showTips ? '−' : '?'}</span></button>}
      </div>
      {showTips && <div className="staff-page-tips"><strong>Helpful tips</strong><ul>{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul></div>}
    </section>
  );
}
