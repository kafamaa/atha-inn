'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import PublicNav from '@/components/PublicNav';
import { ATHA_WHATSAPP, waLink } from '@/lib/util';

const STEPS = [
  { key: 'request', label: 'Request received', detail: 'Your request has reached ATHA INN.' },
  { key: 'booked', label: 'Reservation confirmed', detail: 'Our team has confirmed your accommodation.' },
  { key: 'in', label: 'Checked in', detail: 'Welcome to Kanditheemu!' },
  { key: 'out', label: 'Stay completed', detail: 'Thank you for staying with us.' },
];
function Tracker() {
  const params = useSearchParams();
  const [ref, setRef] = useState(params.get('ref') || '');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');
  useEffect(() => {
    if (!status || !ref || !phone) return;
    let active = true;
    const timer = setInterval(async () => {
      if (document.visibilityState !== 'visible') return;
      const { data, error } = await supabase.rpc('track_booking', { booking_id: ref.trim(), guest_phone: phone.trim() });
      if (!error && active && data) {
        setStatus(Array.isArray(data) ? data[0] : data);
        setLastUpdated(new Date().toLocaleTimeString());
      }
    }, 30000);
    return () => { active = false; clearInterval(timer); };
  }, [status?.status, ref, phone]);
  async function check(e) {
    e.preventDefault(); setBusy(true); setError(''); setStatus(null);
    const id = ref.trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      setBusy(false);
      return setError('Enter the full booking reference from your request confirmation (including the hyphens). The first 8 characters alone are not enough.');
    }
    const { data, error: err } = await supabase.rpc('track_booking', { booking_id: id, guest_phone: phone.trim() });
    setBusy(false);
    if (err) {
      console.error('Booking tracking error:', err);
      if (err.code === 'PGRST202' || /could not find the function|schema cache/i.test(err.message || '')) {
        return setError('Booking tracking is not set up in Supabase yet. ATHA INN staff must run the booking-progress database upgrade.');
      }
      return setError('Could not check booking status right now. Please contact ATHA INN or try again later.');
    }
    if (!data || !(Array.isArray(data) ? data.length : Object.keys(data).length)) {
      return setError('No matching booking was found. Use the full reference and the same phone number you entered during booking.');
    }
    setStatus(Array.isArray(data) ? data[0] : data);
    setLastUpdated(new Date().toLocaleTimeString());
  }
  const current = STEPS.findIndex((x) => x.key === status?.status);
  const cancelled = status?.status === 'cancel';
  return <main className="book-wrap">
    <div className="track-hero"><span className="eyebrow">YOUR STAY, MADE SIMPLE</span><h1>Track your reservation</h1><p>See the latest booking status with your reference and the phone number used to book.</p></div>
    <form className="card track-form" onSubmit={check}>
      <div className="fg"><label>Booking reference<input required value={ref} onChange={(e) => setRef(e.target.value)} placeholder="Paste your full booking reference" /></label>
      <label>Booking phone number<input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+960 ..." /></label></div>
      <div className="actions"><button disabled={busy} className="btn pri">{busy ? 'Checking…' : 'Check progress'}</button><Link className="btn" href="/book">New booking</Link></div>
      {error ? <p role="alert" className="out">{error}</p> : null}
    </form>
    {status ? <div className="card track-result" aria-live="polite">
      <div className="row between"><h2>Booking progress</h2><span className="chip s-conf">{cancelled ? 'Cancelled' : STEPS[Math.max(current,0)].label}</span></div>
      {cancelled ? <p>Your booking was cancelled. Contact our team if you need help or want to make a new request.</p> :
      <ol className="progress-timeline">{STEPS.map((s,i) => <li key={s.key} className={i <= current ? 'complete' : ''}>
        <div className="progress-dot">{i < current ? '✓' : i+1}</div><div><strong>{s.label}</strong><p>{s.detail}</p></div>
      </li>)}</ol>}
      <p className="small muted">Progress refreshes every 30 seconds while this page is open.{lastUpdated ? ` Last checked at ${lastUpdated}.` : ''}</p>
      <p className="small muted">Status is updated when ATHA INN staff process your reservation. Please keep your booking reference private.</p>
      <a className="btn" href={waLink(ATHA_WHATSAPP, 'Hello ATHA INN, I would like an update on my booking.')} target="_blank" rel="noopener noreferrer">Contact us on WhatsApp</a>
    </div> : null}
  </main>;
}
export default function TrackPage() {return <><PublicNav info={null}/><Suspense fallback={<div className="empty">Loading…</div>}><Tracker/></Suspense></>;}
