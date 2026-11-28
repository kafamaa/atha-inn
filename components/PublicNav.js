'use client';
import { useState } from 'react';
import Link from 'next/link';

const links = [
  ['/#rooms', 'Rooms'],
  ['/#services', 'Services'],
  ['/#island-story', 'Our island'],
  ['/#discover', 'Explore places'],
  ['/#gallery', 'Gallery'],
  ['/#contact', 'Contact'],
  ['/track', 'Track booking'],
];
export default function PublicNav({ info }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="pub-nav">
      <div className="wrap">
        <Link href="/" className="logo" onClick={() => setOpen(false)}>
          <img src={info?.logo_url || '/logo.png'} alt="" width="46" height="46" />
          <span>{info?.name || 'Atha Inn'}<small>SH. KANDITHEEMU · MALDIVES</small></span>
        </Link>
        <nav className={open ? 'pub-links is-open' : 'pub-links'} id="public-menu" aria-label="Main navigation">
          {links.map(([href, label]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
        <Link href="/book" className="btn coral nav-book" onClick={() => setOpen(false)}>Book your stay <span aria-hidden="true">↗</span></Link>
        <button type="button" className="pub-menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="public-menu" onClick={() => setOpen((v) => !v)}>
          <span></span><span></span><span></span>
        </button>
      </div>
    </header>
  );
}
