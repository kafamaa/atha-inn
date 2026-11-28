import { ATHA_WHATSAPP, waLink } from '@/lib/util';

const itinerary = [
  { label: 'MORNING', time: '01', name: 'Discover island heritage', detail: 'Begin with Kandisaaru and the story of Kanditheemu’s cultural heritage.' },
  { label: 'LATE MORNING', time: '02', name: 'Explore the greenery', detail: 'Enjoy shaded natural spaces such as Thela Park and the island’s tree decks.' },
  { label: 'AFTERNOON', time: '03', name: 'Coast & island views', detail: 'Take photos, unwind by the shoreline and ask locally about suitable swimming areas.' },
  { label: 'EVENING', time: '04', name: 'Café & sunset time', detail: 'Relax at a local café, enjoy the evening atmosphere and return to ATHA INN.' },
];

export function IslandIntroduction() {
  return (
    <section className="section island-introduction" id="island-story" aria-labelledby="island-story-title">
      <div className="island-intro-heading">
        <div>
          <p className="island-kicker">A DIFFERENT SIDE OF THE MALDIVES</p>
          <h2 id="island-story-title">An island full of <em>stories.</em></h2>
        </div>
        <p>Stay in a place where Maldivian heritage, lush nature, welcoming communities and slow island mornings come together.</p>
      </div>
      <div className="island-story-stats" aria-label="Kanditheemu at a glance">
        <div><span className="island-stat-symbol" aria-hidden="true">⌖</span><strong>Shaviyani Atoll</strong><small>Northern Maldives</small></div>
        <div><span className="island-stat-symbol" aria-hidden="true">ތ</span><strong>Thaana heritage</strong><small>A remarkable cultural connection</small></div>
        <div><span className="island-stat-symbol" aria-hidden="true">✳</span><strong>Nature & coast</strong><small>Mangroves, decks and beaches</small></div>
        <div><span className="island-stat-symbol" aria-hidden="true">♡</span><strong>Local island life</strong><small>Authentic Maldivian hospitality</small></div>
      </div>
    </section>
  );
}

export function IslandExperience() {
  return (
    <>
      <section className="section island-day-section" aria-labelledby="island-day-heading">
        <div className="island-day-header">
          <div><p className="island-kicker">SLOW DOWN & EXPLORE</p><h2 id="island-day-heading">One lovely day on <em>the island.</em></h2></div>
          <p>A sample way to spend your time. Visits, conditions and local services should be confirmed before setting out.</p>
        </div>
        <div className="island-day-timeline">
          {itinerary.map((stop) => <article className="island-day-item" key={stop.time}>
            <div className="island-day-marker">{stop.time}</div>
            <div className="island-day-copy"><span>{stop.label}</span><h3>{stop.name}</h3><p>{stop.detail}</p></div>
          </article>)}
        </div>
        <div className="island-travel-note">
          <div><strong>Visiting Kanditheemu?</strong><p>We can help you plan the essentials. Local transport, water activities, ferry schedules and access should be reconfirmed for your visit.</p></div>
          <a className="btn coral" href={waLink(ATHA_WHATSAPP, 'Hello ATHA INN, could you help me plan my visit to Kanditheemu?')} target="_blank" rel="noopener noreferrer">Ask ATHA INN <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </>
  );
}
