import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import PublicNav from '@/components/PublicNav';
import PublicMotion from '@/components/PublicMotion';
import IslandGuide from '@/components/IslandGuide';
import { IslandExperience } from '@/components/IslandExperience';

export const revalidate = 60;
export const metadata = {
  title: 'Explore Kanditheemu | ATHA INN',
  description: 'Things to see, cafés, buggy services, shops and helpful contacts in Sh. Kanditheemu, Maldives.',
};

export default async function ExplorePage() {
  let info = {};
  try {
    const { data } = await supabase.from('public_info').select('*').maybeSingle();
    info = data || {};
  } catch {}
  return (
    <>
      <PublicNav info={info} />
      <PublicMotion />
      <main className="island-guide-page">
        <div className="island-guide-page-hero">
          <div className="section">
            <Link href="/#island-story" className="island-back-link">← Back to ATHA INN</Link>
            <p className="island-kicker">DISCOVER SH. KANDITHEEMU</p>
            <h1>Your island, your adventure.</h1>
            <p>Find beautiful places to explore, local food, helpful transport contacts and services for a relaxing island stay.</p>
          </div>
        </div>
        <IslandGuide items={info.island_guide} />
        <IslandExperience />
        <div className="section island-guide-bottom">
          <h2>Make Kanditheemu your next stay.</h2>
          <p>Enjoy the island at your own pace, with ATHA INN as your comfortable base.</p>
          <div className="row"><Link className="btn coral" href="/book">Book your stay</Link><Link className="btn" href="/">Back to homepage</Link></div>
        </div>
      </main>
    </>
  );
}
