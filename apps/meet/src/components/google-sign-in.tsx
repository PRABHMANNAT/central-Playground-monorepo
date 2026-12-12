'use client';

import { useState } from 'react';
import { request } from '@/lib/client';
import { quickBookingHandle } from '@/lib/calendar/model';
import styles from './google-sign-in.module.css';

export function googleFeedback(status: string | null | undefined) {
  switch (status) {
    case 'cancelled':
      return 'Google sign-in was cancelled.';
    case 'unavailable':
      return 'Google sign-in hasn’t been set up for this site.';
    case 'admin':
      return 'Use your username and password to access Meeting admin.';
    case 'suspended':
      return 'Your account is suspended. Contact a Playground administrator.';
    case 'retry':
      return 'Google sign-in could not finish. Please try again.';
    default:
      return '';
  }
}

export function GoogleSignIn({
  mode,
  disabled,
}: {
  mode: 'login' | 'register';
  disabled: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function start() {
    if (busy || disabled) return;
    setBusy(true);
    setError('');
    try {
      const pathname = location.pathname;
      const returnPage =
        pathname.startsWith('/book/') && quickBookingHandle.test(pathname.slice(6))
          ? pathname
          : pathname.startsWith('/schedule')
            ? '/schedule'
            : pathname === '/meetings'
              ? '/meetings'
              : '/';
      const { url } = await request<{ url: string }>('/api/auth/google', { mode, returnPage });
      location.assign(url);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not start Google sign-in.');
      setBusy(false);
    }
  }
  return (
    <div className={styles.option}>
      <button
        className={styles.button}
        type="button"
        disabled={disabled || busy}
        aria-busy={busy}
        onClick={start}
      >
        <img src="/brand/google-sign-in.png" alt="" width={18} height={18} />
        {busy ? 'Opening Google…' : 'Continue with Google'}
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
