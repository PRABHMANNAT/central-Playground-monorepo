'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { request } from '@/lib/client';
import type { Person } from '@/lib/types';
import styles from './admin.module.css';

export function AdminSignIn({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const { person } = await request<{ person: Person }>('/api/auth', {
        mode: 'login',
        username: form.get('username'),
        password: form.get('password'),
      });
      if (person.admin) router.refresh();
      else setError('This account does not have administrator access.');
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Sign-in failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.signIn}>
      <h1>Meeting admin</h1>
      <p>
        {signedIn
          ? 'Sign in with the administrator account to continue.'
          : 'Sign in to view meeting activity.'}
      </p>
      <form onSubmit={submit} aria-busy={busy}>
        <label>
          Username
          <input name="username" autoComplete="username" required maxLength={30} />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        <button className="button primary" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </section>
  );
}

export function AdminSignOut() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await request('/api/session', undefined, 'DELETE');
      router.replace('/admin');
      router.refresh();
    } catch {
      setError('Sign-out failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        className="button secondary"
        disabled={busy}
        onClick={() => void signOut()}
      >
        <LogOut size={15} aria-hidden="true" /> {busy ? 'Signing out…' : 'Sign out'}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
