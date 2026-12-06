'use client';

import { useState } from 'react';
import { request } from '@/lib/client';
import styles from './google-sign-in.module.css';

export function googleFeedback(status: string | null | undefined) {
  switch (status) {
    case 'cancelled':
      return 'Google sign-in was cancelled.';
    case 'unavailable':
      return 'Google sign-in is unavailable here.';
    case 'admin':
      return 'Sign in with your admin password first, then link your Google account.';
    case 'conflict':
      return 'This Google account or admin account is already linked.';
    case 'linked':
      return 'Google account linked.';
    case 'retry':
      return 'Google sign-in could not finish. Please try again.';
    default:
      return '';
  }
}

export function GoogleSignIn({
  enabled,
  mode,
  disabled = false,
}: {
  enabled: boolean;
  mode: 'login' | 'register' | 'admin' | 'link';
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const linking = mode === 'link';
  async function start() {
    setBusy(true);
    setError('');
    try {
      const returnPage = location.pathname === '/meetings' ? '/meetings' : '/';
      const { url } = await request<{ url: string }>('/api/auth/google', { mode, returnPage });
      location.assign(url);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not start Google sign-in.');
      setBusy(false);
    }
  }
  return (
    <div className={styles.option} data-link={linking}>
      <button
        className={styles.button}
        type="button"
        disabled={disabled || busy || !enabled}
        aria-busy={busy}
        onClick={start}
      >
        <img src="/brand/google-sign-in.png" alt="" width={18} height={18} />
        {busy ? 'Opening Google…' : linking ? 'Link Google account' : 'Continue with Google'}
      </button>
      {!enabled && <p>Google sign-in is unavailable here.</p>}
      {error && <p role="alert">{error}</p>}
      {!linking && (
        <div className={styles.divider}>
          <span>or use your username</span>
        </div>
      )}
    </div>
  );
}
