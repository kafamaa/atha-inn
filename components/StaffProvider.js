'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { StaffCtx } from '@/lib/staffContext';
import { addD, ATHA_CONTACT, ATHA_WHATSAPP, friendly, today } from '@/lib/util';
import { SHEETS } from '@/components/Sheets';

const EMPTY = { rooms: [], bookings: [], gallery: [], bills: [], txns: [], settings: {}, signature: '', staff: [] };

export default function StaffProvider({ children }) {
  const router = useRouter();
  const path = usePathname();
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(undefined);
  const [profileError, setProfileError] = useState('');
  const [data, setData] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [msg, setMsg] = useState('');
  const [stack, setStack] = useState([]);
  const timer = useRef(null);
  const seenBookingIds = useRef(null);

  const toast = useCallback((m) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(''), 3000);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: d }) => setSession(d.session || null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s || null));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session === null) { router.replace('/login'); return; }
    if (!session) return;
    setProfileError('');
    supabase.from('profiles').select('id, name, email, role').eq('id', session.user.id).maybeSingle()
      .then(({ data: p, error }) => {
        setProfileError(error ? error.message : '');
        setProfile((old) => (old && p && old.id === p.id && old.role === p.role ? old : p || null));
      })
      .catch((error) => { setProfileError(error.message || 'Profile lookup failed'); setProfile(null); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id, session === null]);

  const reload = useCallback(async () => {
    const since = addD(today(), -400);
    const q = await Promise.all([
      supabase.from('rooms').select('*').order('sort').order('name'),
      supabase.from('bookings').select('*').gte('check_out', since).order('check_in'),
      supabase.from('gallery').select('*').order('sort').order('created_at', { ascending: false }),
      supabase.from('bills').select('*').order('created_at', { ascending: false }).limit(2000),
      supabase.from('txns').select('*').gte('date', addD(today(), -800)).order('date', { ascending: false }).limit(5000),
      supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('secrets').select('*').eq('id', 1).maybeSingle(),
      supabase.from('profiles').select('*').order('created_at'),
    ]);
    const bad = q.find((x) => x.error);
    if (bad) toast(friendly(bad.error));
    setData({
      rooms: q[0].data || [], bookings: q[1].data || [], gallery: q[2].data || [], bills: q[3].data || [],
      txns: q[4].data || [], settings: { ...(q[5].data || {}), phones: ATHA_CONTACT, whatsapp: ATHA_WHATSAPP }, signature: q[6].data?.signature || '', staff: q[7].data || [],
    });
    setLoaded(true);
  }, [toast]);

  useEffect(() => { if (profile) reload(); }, [profile, reload]);

  // In-app staff notifications while this dashboard is open.
  // Uses lightweight polling, without requiring paid messaging infrastructure.
  useEffect(() => {
    if (!profile || !loaded) return;
    if (seenBookingIds.current === null) {
      seenBookingIds.current = new Set(data.bookings.filter((b) => b.status === 'request').map((b) => b.id));
    }
    let active = true;
    async function checkRequests() {
      if (document.visibilityState !== 'visible') return;
      const { data: latest, error } = await supabase.from('bookings')
        .select('id, status, created_at').eq('status', 'request')
        .order('created_at', { ascending: false }).limit(100);
      if (error || !active) return;
      const previous = seenBookingIds.current || new Set();
      const fresh = (latest || []).filter((b) => !previous.has(b.id));
      seenBookingIds.current = new Set((latest || []).map((b) => b.id));
      if (fresh.length) {
        toast(`${fresh.length} new booking request${fresh.length > 1 ? 's' : ''}! Open Reservations.`);
        reload();
      }
    }
    const poll = setInterval(checkRequests, 25000);
    return () => { active = false; clearInterval(poll); };
  }, [profile, loaded, reload, toast]);

  const refreshNow = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    try { await reload(); } finally { setRefreshing(false); }
  }, [refreshing, reload]);

  // run a Supabase call: shows errors, reloads data, returns data (or null on error)
  const run = useCallback(async (promise, ok) => {
    const { data: d, error } = await promise;
    if (error) { toast(friendly(error)); return null; }
    if (ok) toast(ok);
    await reload();
    return d ?? true;
  }, [reload, toast]);

  const open = useCallback((type, props = {}) => setStack((s) => [...s, { type, props, key: Date.now() + Math.random() }]), []);
  const close = useCallback(() => setStack((s) => s.slice(0, -1)), []);
  const replace = useCallback((type, props = {}) => setStack((s) => [...s.slice(0, -1), { type, props, key: Date.now() + Math.random() }]), []);
  const closeAll = useCallback(() => setStack([]), []);
  const confirm = useCallback((text, yes = 'Delete') => new Promise((res) => open('confirm', { text, yes, res })), [open]);

  useEffect(() => { setStack([]); }, [path]);

  if (session === undefined || (session && profile === undefined)) return <div className="empty">Loading…</div>;
  if (!session) return null;
  if (!profile) {
    return (
      <main className="book-wrap"><div className="card">
        <h1 style={{ fontSize: 22 }}>Admin access unavailable</h1>
        <p>{profileError ? 'Supabase could not read your Admin profile.' : 'No Admin profile was returned for this signed-in user.'}</p>
        {profileError ? <p className="out">Database error: {profileError}</p> : null}
        <p className="small muted">Signed in: {session.user.email}</p>
        <p className="small muted" style={{ overflowWrap: 'anywhere' }}>Account ID: {session.user.id}</p>
        <p className="small muted" style={{ overflowWrap: 'anywhere' }}>Connected database: {new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname}</p>
        <p className="small muted">Confirm that the account ID matches the ID in your Supabase profiles table. If it matches, check the profiles SELECT policy.</p>
        <button className="btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div></main>
    );
  }

  const isAdmin = true; // every admin account has full access
  const newReq = data.bookings.filter((b) => b.status === 'request').length;
  const value = { ...data, loaded, profile, isAdmin, reload, run, toast, open, close, replace, closeAll, confirm, session };
  const tabs = [
    ['/staff', 'Overview', 'Home', '▦'],
    ['/staff/reservations', 'Reservations', 'Bookings', '▤', newReq],
    ['/staff/billing', 'Billing & payments', 'Billing', '▣'],
    ['/staff/website', 'Website & gallery', 'Website', '▧'],
    ['/staff/finance', 'Finance & reports', 'Finance', '◫'],
    ['/staff/settings', 'Settings', 'Settings', '⚙'],
  ];
  const on = (h) => (h === '/staff' ? path === h : path.startsWith(h));
  const activeTitle = tabs.find(([h]) => on(h))?.[1] || 'Overview';
  const nav = (short) => tabs.map(([h, label, small, glyph, n]) => (
    <Link key={h} href={h} aria-current={on(h) ? 'page' : undefined} className={on(h) ? 'on' : ''}>
      <span className="staff-nav-symbol" aria-hidden="true">{glyph}</span>
      <span className="staff-nav-label">{short ? small : label}</span>
      {n ? <span className="badge">{n}</span> : null}
    </Link>
  ));
  const top = stack[stack.length - 1];
  const Cmp = top ? SHEETS[top.type] : null;

  return (
    <StaffCtx.Provider value={value}>
      <header className="top staff-top">
        <div className="top-in">
          <Link href="/staff" className="brand">
            <img src={data.settings.logo_url || '/logo.png'} alt="" />
            <span><b>{data.settings.name || 'ATHA INN'}</b><small>Guesthouse management</small></span>
          </Link>
          <div className="staff-account">
            <div className="staff-identity"><strong>{profile.name || profile.email}</strong><span>Administrator</span></div>
            <Link href="/" className="icon-btn staff-site-link" target="_blank" rel="noopener noreferrer">↗ <span>View website</span></Link>
            <button type="button" className="icon-btn staff-logout" onClick={() => supabase.auth.signOut()} aria-label="Sign out">⎋ <span>Sign out</span></button>
          </div>
        </div>
        <nav className="tabs staff-tabs" aria-label="Staff navigation">{nav(false)}</nav>
      </header>
      <main className="staff-main staff-main-modern">
        <div className="staff-section-head">
          <div><p className="staff-eyebrow">ATHA INN · OPERATIONS</p><h1>{activeTitle}</h1></div>
          <div className="staff-section-actions">
            <button type="button" className="btn staff-refresh" onClick={refreshNow} disabled={refreshing} aria-busy={refreshing} title="Refresh data"><span className={refreshing ? "staff-spin" : ""} aria-hidden="true">↻</span> <span>{refreshing ? "Refreshing…" : "Refresh"}</span></button>
            <button type="button" className="btn pri" onClick={() => open('bookingForm')}>+ New booking</button>
          </div>
        </div>
        <div key={path} className="staff-route-stage">{loaded ? children : <div className="staff-loading" role="status">Loading your dashboard…</div>}</div>
      </main>
      <nav className="nav-bottom staff-mobile-nav" aria-label="Mobile staff navigation">{nav(true)}</nav>
      {Cmp ? <Cmp key={top.key} {...top.props} /> : null}
      {msg ? <div className="toast" role="status">{msg}</div> : null}
    </StaffCtx.Provider>
  );
}
