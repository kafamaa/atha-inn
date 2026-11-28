'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addD, nights, today } from '@/lib/util';

export default function StaySearch() {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState(() => addD(today(), 1));
  const [checkOut, setCheckOut] = useState(() => addD(today(), 3));
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState('');
  const stayNights = nights(checkIn, checkOut);
  function search(e) {
    e.preventDefault();
    setError('');
    if (!checkIn || !checkOut || checkIn < today() || checkOut <= checkIn) {
      setError('Please select valid dates. Check-out must be after check-in.');
      return;
    }
    router.push(`/book?checkin=${encodeURIComponent(checkIn)}&checkout=${encodeURIComponent(checkOut)}&adults=${guests}`);
  }
  return (
    <form className="stay-search island-booking" onSubmit={search} aria-label="Find availability at ATHA INN">
      <div className="island-booking-intro">
        <div className="island-booking-kicker"><span className="island-booking-sun" aria-hidden="true">✦</span> PLAN YOUR ISLAND ESCAPE</div>
        <div className="island-booking-heading">
          <div>
            <h2>Find your perfect stay</h2>
            <p>Choose your dates and discover available rooms at ATHA INN.</p>
          </div>
          <div className="island-booking-location"><span aria-hidden="true">⌖</span> Sh. Kanditheemu, Maldives</div>
        </div>
      </div>
      <div className="stay-search-fields">
        <label htmlFor="stay-check-in"><span className="field-caption">CHECK-IN</span>
          <input id="stay-check-in" type="date" required min={today()} value={checkIn} onChange={(e) => {
            const v=e.target.value;
            setCheckIn(v);
            if (v && (!checkOut || checkOut <= v)) setCheckOut(addD(v, 1));
          }}/>
        </label>
        <label htmlFor="stay-check-out"><span className="field-caption">CHECK-OUT</span>
          <input id="stay-check-out" type="date" required min={addD(checkIn || today(), 1)} value={checkOut} onChange={(e) => setCheckOut(e.target.value)}/>
        </label>
        <label htmlFor="stay-guests"><span className="field-caption">GUESTS</span>
          <select id="stay-guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
            {Array.from({length:10},(_,i)=>i+1).map((n) => <option value={n} key={n}>{n} {n===1?'guest':'guests'}</option>)}
          </select>
        </label>
        <button className="btn pri stay-submit" type="submit">
          <span>Check availability</span><span className="island-arrow" aria-hidden="true">→</span>
        </button>
      </div>
      <div className="island-booking-footer">
        <span><span className="island-tick" aria-hidden="true">✓</span> No payment needed to request</span>
        <span><span className="island-tick" aria-hidden="true">✓</span> Personally confirmed by our team</span>
        {stayNights > 0 ? <span className="island-nights">{stayNights} {stayNights === 1 ? 'night' : 'nights'} selected</span> : null}
      </div>
      {error ? <p role="alert" className="stay-search-error">{error}</p> : null}
    </form>
  );
}
