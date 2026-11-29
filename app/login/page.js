'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function Login() {
  const router = useRouter();
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const f = Object.fromEntries(new FormData(e.currentTarget));
      const { error } = await supabase.auth.signInWithPassword({ email: f.email.trim(), password: f.password });
      if (error) { setErr('Could not sign in. Please check your email and password.'); return; }
      router.replace('/staff');
    } catch {
      setErr('Unable to connect right now. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="staff-login">
      <div className="staff-login-shell">
        <div className="staff-login-brand">
          <div className="staff-login-badge">ATHA INN · SH. KANDITHEEMU</div>
          <h1>Welcome back to <em>island hospitality.</em></h1>
          <p>Your guesthouse, beautifully organized. Manage rooms, guests, payments and your website in one easy place.</p>
          <Link className="staff-login-back" href="/">← Return to guest website</Link>
        </div>
        <form className="staff-login-card" onSubmit={submit}>
          <div className="staff-login-title">
            <img src="/logo.png" alt="ATHA INN logo" width="54" height="54" />
            <div><span>SECURE STAFF ACCESS</span><h2>Sign in</h2></div>
          </div>
          <p className="staff-login-help">Enter your Admin account details to continue.</p>
          <div className="staff-login-fields">
            <label htmlFor="staff-email">Email address
              <input id="staff-email" name="email" type="email" required autoComplete="username" placeholder="you@example.com" />
            </label>
            <label htmlFor="staff-password">Password
              <input id="staff-password" name="password" type="password" required autoComplete="current-password" placeholder="Enter your password" />
            </label>
            {err && <p className="out" role="alert">{err}</p>}
            <button type="submit" className="btn pri" disabled={busy}>{busy ? 'Signing in…' : 'Sign in to ATHA INN →'}</button>
            <p>Need password help? Contact the guesthouse owner or another authorized Admin.</p>
          </div>
        </form>
      </div>
    </main>
  );
}
