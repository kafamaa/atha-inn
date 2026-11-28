const ISLAND_GUIDE = [
  { type: 'sights', name: 'Nikamathi', description: 'A peaceful tree deck for relaxing and enjoying the island view.' },
  { type: 'sights', name: 'Bumbaru Deck', description: 'A raised walkway and tree-canopy viewpoint for scenic photos.' },
  { type: 'sights', name: 'Thela Park', description: 'A nature park for a quiet walk and a look at the mangroves.' },
  { type: 'sights', name: 'Kandisaaru', description: 'Explore Kanditheemu\'s cultural heritage centre.' },
  { type: 'sights', name: 'Ameenee Maalam', description: 'Beachfront swings and seating for a relaxed evening.' },
  { type: 'sights', name: 'Beach walks', description: 'Enjoy Kanditheemu\'s shore and local island atmosphere. Follow local swimming guidance.' },
  { type: 'food', name: 'La Olla Bistro', description: 'Local restaurant and café.', phone: '9893949' },
  { type: 'food', name: 'OFI Cafe', description: 'Island café for meals and refreshments.', phone: '7709182' },
  { type: 'food', name: 'Coffee Table', description: 'Local café and restaurant.', phone: '9859440' },
  { type: 'food', name: 'Sol View', description: 'Local café.', phone: '9340929' },
  { type: 'rides', name: 'Roseland Buggy', description: 'Local buggy ride service.', phone: '9850587' },
  { type: 'rides', name: 'Klay Taxi', description: 'Local taxi contact.', phone: '7909007' },
  { type: 'rides', name: 'Buggy Service', description: 'Arrange an island buggy ride.', phone: '9103359' },
  { type: 'rides', name: 'Dhonabe Buggy', description: 'Local buggy service.', phone: '9648270' },
  { type: 'rides', name: 'Avaaz Buggy Rides', description: 'Island transport contact.', phone: '9799785' },
  { type: 'essentials', name: 'Line Watersports', description: 'Ask about canoeing and stand-up paddleboarding.', phone: '9657128' },
  { type: 'essentials', name: 'Line Breeze', description: 'Homemade food contact.', phone: '9657128' },
  { type: 'essentials', name: 'Little Bites', description: 'Homemade food and snacks.', phone: '9822700' },
  { type: 'essentials', name: 'Fine Point', description: 'Local shop and supplies.', phone: '9419406' },
  { type: 'essentials', name: 'Flying Fish', description: 'Ask about inter-island sea transport and schedules.', phone: '7910799' },
];

const GUIDE_GROUPS = [
  { id: 'sights', title: 'Things to see & do', intro: 'Nature, viewpoints, heritage and island experiences.' },
  { id: 'food', title: 'Food & cafés', intro: 'Restaurants, cafés, homemade food and local snacks.' },
  { id: 'rides', title: 'Buggy & taxi', intro: 'Contact a local driver to arrange an island ride.' },
  { id: 'essentials', title: 'Other local services', intro: 'Watersports, shopping, sea transport and practical services.' },
];

export default function IslandGuide({ items }) {
  // Presentation-only cleanup: keep the editable Supabase guide unchanged.
  // Move homemade food providers to Food & cafés and show each name once.
  const source = Array.isArray(items) ? items : ISLAND_GUIDE;
  const seen = new Set();
  const entries = source.filter((x) => x && x.name && x.type && x.published !== false).map((x) => {
    const name = x.name.trim().toLocaleLowerCase('en');
    const foodProvider = ['line breeze', 'little bites'].includes(name);
    return foodProvider ? { ...x, type: 'food' } : x;
  }).filter((x) => {
    const key = x.name.trim().toLocaleLowerCase('en');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return (
    <div className="band-sand" id="discover">
      <section className="section">
        <div className="discover-heading">
          <div><p className="discover-eyebrow">Your island guide</p><h2>Explore Kanditheemu</h2>
            <p className="muted">Discover beautiful places, local food and transport around Sh. Kanditheemu.</p>
          </div>
          <a className="btn" href="https://guide.visitkanditheemu.com/" target="_blank" rel="noopener noreferrer">More island information ↗</a>
        </div>
        <div className="discover-jumps">
          {GUIDE_GROUPS.map((g) => <a key={g.id} href={`#discover-${g.id}`}>{g.title}</a>)}
        </div>
        {GUIDE_GROUPS.map((g) => {
          const list = entries.filter((x) => x.type === g.id);
          return list.length ? (
            <div key={g.id} id={`discover-${g.id}`} className="discover-group">
              <h3>{g.title}</h3><p className="muted">{g.intro}</p>
              <div className="discover-grid">
                {list.map((x, index) => <article key={`${g.id}-${index}`} className="discover-card">
                  {x.photo_url
                    ? <img className="discover-photo" src={x.photo_url} alt={x.name} loading="lazy" />
                    : <div className="discover-icon" aria-hidden="true">{g.id === 'sights' ? '🌴' : g.id === 'food' ? '🍽️' : g.id === 'rides' ? '🛺' : '🧭'}</div>}
                  <div><h4>{x.name}</h4>{x.description ? <p>{x.description}</p> : null}</div>
                  {x.phone ? <a href={`tel:+960${String(x.phone).replace(/\D/g, '').slice(-7)}`} className="discover-contact">Call {x.phone}</a> : null}
                </article>)}
              </div>
            </div>
          ) : null;
        })}
        <p className="small muted discover-note">Contacts are taken from local island listings and have not all been independently verified. Some businesses may share a contact number. Please confirm operating hours, rates, safety and availability directly. Services are independently operated unless stated otherwise.</p>
      </section>
    </div>
  );
}

