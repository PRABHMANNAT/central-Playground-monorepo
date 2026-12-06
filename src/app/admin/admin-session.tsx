'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, LogOut, Shield } from 'lucide-react';
import { GoogleSignIn, googleFeedback } from '@/components/google-sign-in';
import { request } from '@/lib/client';
import type { Person } from '@/lib/types';
import styles from './admin.module.css';

export function AdminSignIn({
  signedIn,
  googleEnabled,
  googleStatus,
}: {
  signedIn: boolean;
  googleEnabled: boolean;
  googleStatus?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const feedback = error || (!submitted && googleFeedback(googleStatus));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setSubmitted(true);
    setError('');
    try {
      await request<{ person: Person }>('/api/auth', {
        mode: 'login',
        adminOnly: true,
        username: form.get('username'),
        password: form.get('password'),
      });
      router.replace('/admin');
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Sign-in failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.signIn} aria-labelledby="admin-sign-in-heading">
      <div className={styles.signInIcon}>
        <Shield size={24} aria-hidden="true" />
      </div>
      <h1 id="admin-sign-in-heading">Meeting admin</h1>
      <p>
        {signedIn
          ? 'Sign in with the administrator account to continue.'
          : 'Sign in to view meeting activity.'}
      </p>
      <GoogleSignIn enabled={googleEnabled} mode="admin" disabled={busy} />
      {feedback && (
        <p className="error-message" role="alert">
          {feedback}
        </p>
      )}
      <form onSubmit={submit} aria-busy={busy}>
        <label>
          Username
          <input
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={30}
            readOnly={busy}
          />
        </label>
        <label>
          Password
          <span className={styles.passwordField}>
            <input
              name="password"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              required
              maxLength={128}
              readOnly={busy}
            />
            <button
              className="icon-button"
              type="button"
              aria-label={visible ? 'Hide password' : 'Show password'}
              disabled={busy}
              onClick={() => setVisible(!visible)}
            >
              {visible ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          </span>
        </label>
        <button className="button primary" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}

export function AdminSignOut({
  googleEnabled,
  googleLinked,
  googleStatus,
}: {
  googleEnabled: boolean;
  googleLinked: boolean;
  googleStatus?: string;
}) {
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
      <div className={styles.sessionActions}>
        {googleEnabled && !googleLinked && <GoogleSignIn enabled mode="link" disabled={busy} />}
        <button
          type="button"
          className="button secondary"
          disabled={busy}
          onClick={() => void signOut()}
        >
          <LogOut size={15} aria-hidden="true" /> {busy ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
      {googleStatus && googleFeedback(googleStatus) && (
        <p role={googleStatus === 'linked' ? 'status' : 'alert'}>{googleFeedback(googleStatus)}</p>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
