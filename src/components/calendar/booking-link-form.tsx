'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, Copy, Plus, UserRound, Video } from 'lucide-react';
import { calendarDuration } from '@/lib/calendar/model';
import { absolute, act, myZone } from './shared';

export function BookingLinkForm({ name, initialTitle }: { name: string; initialTitle: string }) {
  const [link, setLink] = useState<{ url: string; local: boolean }>();
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const linkField = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (link) resultHeading.current?.focus({ preventScroll: true });
  }, [link]);

  if (link) {
    return (
      <div className="launch-invite">
        <div className="launch-invite-copy">
          <h2 tabIndex={-1} ref={resultHeading}>
            {copied ? 'Invite link copied' : 'Invite link ready'}
          </h2>
          <p>
            {link.local
              ? 'This link works on this device.'
              : 'Send this link to your guest so they can pick a time.'}
          </p>
        </div>
        <div className="launch-invite-result">
          <label>
            Invite link
            <input
              ref={linkField}
              value={link.url}
              readOnly
              onFocus={(event) => event.target.select()}
            />
          </label>
          <button
            className="button primary full"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link.url);
                setCopied(true);
                setStatus('Copied to clipboard.');
              } catch {
                linkField.current?.focus();
                linkField.current?.select();
                setStatus('Copy the selected link from the field above.');
              }
            }}
          >
            {copied ? 'Copy again' : 'Copy invite link'} <Copy size={16} aria-hidden="true" />
          </button>
          {status && <p role="status">{status}</p>}
          <button
            type="button"
            className="button secondary full"
            onClick={() => {
              setLink(undefined);
              setCopied(false);
              setStatus('');
            }}
          >
            <Plus size={16} aria-hidden="true" /> Create another link
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="launch-invite">
      <div className="launch-invite-copy">
        <h2>Let guests pick a time</h2>
      </div>
      <form
        className="stack"
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          const fields = new FormData(event.currentTarget);
          const minutes = fields.get('minutes');
          setBusy(true);
          setError('');
          try {
            const { path } = await act<{ path: string }>('createBookingLink', {
              name: fields.get('name'),
              title: fields.get('title'),
              minutes: minutes ? Number(minutes) : undefined,
              zone: myZone(),
            });
            const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
            const url = local ? new URL(path, location.origin).href : absolute(path);
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
            } catch {
              setStatus('Use Copy invite link to copy it.');
            }
            setLink({ url, local });
          } catch (failure) {
            setError((failure as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Your name
          <span className="launch-field-control">
            <UserRound size={18} aria-hidden="true" />
            <input name="name" defaultValue={name} required maxLength={60} autoComplete="name" />
          </span>
        </label>
        <label>
          Meeting title
          <span className="launch-field-control">
            <Video size={18} aria-hidden="true" />
            <input
              name="title"
              placeholder="e.g. Project kickoff"
              defaultValue={initialTitle}
              required
              maxLength={100}
            />
          </span>
        </label>
        <details className="launch-invite-duration">
          <summary>
            Calendar duration <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <label>
            Minutes
            <input
              name="minutes"
              type="number"
              inputMode="numeric"
              min={calendarDuration.min}
              max={calendarDuration.max}
              defaultValue={calendarDuration.default}
              onInvalid={(event) => {
                const disclosure = event.currentTarget.closest('details');
                if (disclosure) disclosure.open = true;
              }}
            />
          </label>
        </details>
        {error && (
          <p role="alert" className="error-message">
            {error}
          </p>
        )}
        <button className="button primary full" disabled={busy}>
          {busy ? 'Creating link…' : 'Create booking link'}{' '}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
        <Link href="/schedule/booking" className="launch-invite-settings">
          Edit booking availability
        </Link>
      </form>
    </div>
  );
}
