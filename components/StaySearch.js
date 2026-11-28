'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addD, today } from '@/lib/util';

export default function StaySearch() {
  const router = useRouter();
  const [checkIn, setCheckIn] = useState(addD(today(), 1));
  const [checkOut, setCheckOut] = useState(addD(today(), 3));
  const [guests, setGuests] = useState(2);
  const search = (e) => {
    e.preventDefault();
    if (!checkIn || !checkOut || checkOut <= checkIn) return;
    router.push(`/book?checkin=${encodeURIComponent(checkIn)}&checkout=${encodeURIComponent(checkOut)}&adults=${guests}`);
  };
  return <form className="stay-search" onSubmit={search} aria-label="Check room availability">
    <div className="stay-search-label"><span className="status-light"></span> Your island stay begins here</div>
    <div className="stay-search-fields">
      <label>Check in<input type="date" min={today()} value={checkIn} required onChange={(e) => {
        setCheckIn(e.target.value);
        if (checkOut <= e.target.value) setCheckOut(addD(e.target.value, 1));
      }}/></label>
      <label>Check out<input type="date" min={addD(checkIn || today(), 1)} value={checkOut} required onChange={(e) => setCheckOut(e.target.value)}/></label>
      <label>Guests<select value={guests} onChange={(e) => setGuests(+e.target.value)}>
        {[1,2,3,4,5,6,7,8,9,10].map((n) => <option value={n} key={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}
      </select></label>
      <button className="btn pri" type="submit">Check availability <span aria-hidden="true">→</span></button>
    </div>
  </form>;
}
