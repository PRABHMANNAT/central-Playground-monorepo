'use client';
import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LogOut,
  UserRound,
  UserRoundPlus,
} from 'lucide-react';
import { Dialog } from './dialog';
import { Avatar } from './avatar';
import { GoogleSignIn, googleFeedback } from './google-sign-in';
import { request } from '@/lib/client';
import type { Person } from '@/lib/types';
export function Account({
  person,
  onChange,
}: {
  person: Person | null;
  onChange: (p: Person | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const descriptionId = useId();
  const mode = person?.account ? 'account' : register ? 'register' : 'login';
  useEffect(() => {
    const url = new URL(location.href);
    const message = googleFeedback(url.searchParams.get('google'));
    if (!message) return;
    setRegister(url.searchParams.get('account') === 'register');
    setError(message);
    setOpen(true);
    url.searchParams.delete('google');
    url.searchParams.delete('account');
    history.replaceState(history.state, '', url);
  }, []);
  return (
    <>
      <button
        className="button small secondary account-trigger"
        aria-label={person?.account ? person.name : 'Sign in'}
        onClick={() => {
          setError('');
          setVisible(false);
          setRegister(false);
          setOpen(true);
        }}
      >
        {person?.account ? (
          <UserRound size={16} aria-hidden="true" />
        ) : (
          <KeyRound size={16} aria-hidden="true" />
        )}
        <span>{person?.account ? person.name : 'Sign in'}</span>
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        className="account-dialog"
        dismissible={!busy}
        descriptionId={descriptionId}
        title={person?.account ? 'Your account' : register ? 'Create an account' : 'Welcome back'}
        headingIcon={
          <div key={mode} className="account-symbol" data-mode={mode} aria-hidden="true">
            {person?.account ? (
              <Avatar name={person.name} />
            ) : register ? (
              <UserRoundPlus size={26} />
            ) : (
              <KeyRound size={26} />
            )}
          </div>
        }
      >
        <p id={descriptionId} className="account-description">
          {person?.account ? (
            <>
              Signed in as <strong>{person.name}</strong>.
            </>
          ) : register ? (
            'Create an account to keep your meeting history across devices.'
          ) : (
            'Sign in to find your meetings across devices.'
          )}
        </p>
        {open && !person?.account && (
          <GoogleSignIn mode={register ? 'register' : 'login'} disabled={busy} />
        )}
        {person?.account ? (
          <div className="stack account-content">
            <button
              className="button secondary full"
              onClick={async () => {
                try {
                  const { handle, published } = await request<{
                    handle: string;
                    published: boolean;
                  }>('/api/schedule?profile=1');
                  if (!published) {
                    setError('Publish your booking page in Booking settings to copy your link.');
                    return;
                  }
                  await navigator.clipboard.writeText(
                    new URL(
                      '/book/' + encodeURIComponent(handle),
                      document.body.dataset.meetOrigin || location.origin,
                    ).href,
                  );
                  setError('Booking link copied.');
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              Copy personal booking link
            </button>
            <Link
              href="/?view=booking#calendar"
              className="button secondary full"
              onClick={() => setOpen(false)}
            >
              Booking settings <ArrowRight size={16} aria-hidden="true" />
            </Link>
            {person.admin && (
              <Link href="/admin" className="button primary full" onClick={() => setOpen(false)}>
                Meeting admin <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
            {error && (
              <p role="alert" className="account-error">
                {error}
              </p>
            )}
            <button
              className="button secondary full"
              disabled={busy}
              onClick={async () => {
                if (busy) return;
                setBusy(true);
                try {
                  await request('/api/session', undefined, 'DELETE');
                  onChange(null);
                  localStorage.setItem('meet-session-change', crypto.randomUUID());
                  window.dispatchEvent(new Event('calendar-updated'));
                  setOpen(false);
                } catch (e) {
                  setError((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <LogOut size={16} aria-hidden="true" /> {busy ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        ) : (
          <form
            className="stack account-form"
            key={register ? 'register' : 'login'}
            aria-busy={busy}
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              setBusy(true);
              setError('');
              const f = new FormData(e.currentTarget);
              const username = String(f.get('username')).trim();
              try {
                const result = await request<{ person: Person }>('/api/auth', {
                  mode: register ? 'register' : 'login',
                  username,
                  password: f.get('password'),
                });
                onChange(result.person);
                localStorage.setItem('meet-session-change', crypto.randomUUID());
                window.dispatchEvent(new Event('calendar-updated'));
                setOpen(false);
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Username
              <span className="account-field">
                <UserRound size={18} aria-hidden="true" />
                <input
                  name="username"
                  aria-label="Username"
                  autoFocus
                  data-autofocus
                  required
                  maxLength={30}
                  minLength={3}
                  pattern={'[a-zA-Z0-9][a-zA-Z0-9_.\\-]*'}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={register ? 'Choose a username' : 'Enter your username'}
                  readOnly={busy}
                  aria-describedby={register ? 'username-hint' : undefined}
                />
              </span>
              {register && (
                <small id="username-hint">
                  3–30 letters, numbers, dots, underscores or hyphens.
                </small>
              )}
            </label>
            <label>
              Password
              <span className="account-field account-password">
                <KeyRound size={18} aria-hidden="true" />
                <input
                  name="password"
                  aria-label="Password"
                  type={visible ? 'text' : 'password'}
                  required
                  minLength={register ? 12 : undefined}
                  maxLength={128}
                  readOnly={busy}
                  autoComplete={register ? 'new-password' : 'current-password'}
                  placeholder={register ? 'Create a password' : 'Enter your password'}
                  aria-describedby={register ? 'password-hint' : undefined}
                />
                <button
                  type="button"
                  className="icon-button"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  aria-pressed={visible}
                  title={visible ? 'Hide password' : 'Show password'}
                  disabled={busy}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? (
                    <EyeOff size={20} aria-hidden="true" />
                  ) : (
                    <Eye size={20} aria-hidden="true" />
                  )}
                </button>
              </span>
              {register && <small id="password-hint">At least 12 characters.</small>}
            </label>
            {error && (
              <p role="alert" className="account-error">
                {error}
              </p>
            )}
            <button className="button primary full" disabled={busy}>
              {busy
                ? register
                  ? 'Creating account…'
                  : 'Signing in…'
                : register
                  ? 'Create account'
                  : 'Sign in'}
              {busy ? (
                <LoaderCircle className="spin" size={17} aria-hidden="true" />
              ) : (
                <ArrowRight size={17} aria-hidden="true" />
              )}
            </button>
            <p className="account-switch">
              {register ? 'Already have an account?' : 'New to Playground?'}{' '}
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setRegister(!register);
                  setVisible(false);
                  setError('');
                }}
              >
                {register ? 'Sign in' : 'Create an account'}
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </p>
          </form>
        )}
      </Dialog>
    </>
  );
}
