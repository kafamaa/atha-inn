'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addD, today } from '@/lib/util';

export default function StaySearch() {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState(() => addD(today(), 1));
  const [checkOut, setCheckOut] = useState(() => addD(today(), 3));
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState('');
  const search = (e) => {
    e.preventDefault();
    setError('');
    if (!checkIn || !checkOut || checkIn < today() || checkOut <= checkIn) {
      setError('Choose a valid check-in and a check-out date after check-in.');
      return;
    }
    router.push(`/book?checkin=${encodeURIComponent(checkIn)}&checkout=${encodeURIComponent(checkOut)}&adults=${guests}`);
  };
  return <form className="stay-search" onSubmit={search} aria-label="Check room availability">
    <div className="stay-search-label"><span className="status-light" aria-hidden="true"></span> Your island stay begins here</div>
    <div className="stay-search-fields">
      <label htmlFor="stay-check-in">Check in
        <input id="stay-check-in" type="date" min={today()} value={checkIn} required onChange={(e) => {
          const v=e.target.value;
          setCheckIn(v);
          if (v && (!checkOut || checkOut <= v)) setCheckOut(addD(v, 1));
        }}/>
      </label>
      <label htmlFor="stay-check-out">Check out
        <input id="stay-check-out" type="date" min={addD(checkIn || today(), 1)} value={checkOut} required onChange={(e) => setCheckOut(e.target.value)}/>
      </label>
      <label htmlFor="stay-guests">Guests
        <select id="stay-guests" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>
          {[1,2,3,4,5,6,7,8,9,10].map((n) => <option value={n} key={n}>{n} {n===1?'guest':'guests'}</option>)}
        </select>
      </label>
      <button className="btn pri stay-submit" type="submit">Check availability <span aria-hidden="true">→</span></button>
    </div>
    {error ? <p role="alert" className="stay-search-error">{error}</p> : null}
  </form>;
}
