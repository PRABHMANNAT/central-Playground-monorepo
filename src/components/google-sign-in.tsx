'use client';

import { useEffect, useId, useState } from 'react';
import { request } from '@/lib/client';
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
  const [availability, setAvailability] = useState<'checking' | 'ready' | 'unavailable' | 'failed'>(
    'checking',
  );
  const statusId = useId();
  useEffect(() => {
    let active = true;
    request<{ available: boolean }>('/api/auth/google')
      .then(({ available }) => {
        if (active) setAvailability(available ? 'ready' : 'unavailable');
      })
      .catch(() => {
        if (active) setAvailability('failed');
      });
    return () => {
      active = false;
    };
  }, []);
  const status =
    availability === 'unavailable'
      ? googleFeedback('unavailable')
      : availability === 'failed'
        ? 'Could not check Google sign-in. Close this dialog and try again.'
        : '';
  async function start() {
    setBusy(true);
    setError('');
    try {
      const returnPage = location.pathname.startsWith('/schedule')
        ? '/schedule'
        : location.pathname === '/meetings'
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
        disabled={disabled || busy || availability !== 'ready'}
        aria-busy={busy || availability === 'checking'}
        aria-describedby={status ? statusId : undefined}
        onClick={start}
      >
        <img src="/brand/google-sign-in.png" alt="" width={18} height={18} />
        {busy ? 'Opening Google…' : 'Continue with Google'}
      </button>
      {status && (
        <p id={statusId} role="status">
          {status}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <div className={styles.divider}>
        <span>or use your username</span>
      </div>
    </div>
  );
}
