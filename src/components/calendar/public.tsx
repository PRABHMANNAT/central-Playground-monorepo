'use client';
import { useEffect, useState } from 'react';
import { Brand } from '../brand';
import { ConfettiPieces } from '../meeting-confetti';
import { roomPath } from '@/lib/calendar/model';
import { bookingCelebrationKey, format, guest, myZone } from './shared';
import { BookingFrame } from './booking-frame';
import styles from './public-booking.module.css';
type Ticket = {
  title: string;
  description?: string;
  guestNote?: string;
  start: number;
  minutes: number;
  organizer: string;
  room: string | null;
  status?: string;
  response?: string;
  ended: boolean;
  policy?: number;
  calendarAdded?: boolean;
};
export function GuestTicket({ booking }: { booking: boolean }) {
  const [data, set] = useState<Ticket | null>(null),
    [error, fail] = useState(''),
    [copied, setCopied] = useState(false),
    [busy, working] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const bookingLoaded = booking && data !== null;
  const confirmed = booking && data?.status === 'confirmed' && !data.ended;
  async function update(action: string, fields: object = {}) {
    working(true);
    try {
      set(await guest<Ticket>(action, { token: location.hash.slice(1), ...fields }));
      fail('');
    } catch (e) {
      fail((e as Error).message);
    } finally {
      working(false);
    }
  }
  useEffect(() => {
    void update(booking ? 'reservation' : 'invitation');
  }, [booking]);
  useEffect(() => {
    if (booking && data?.status === 'pending') {
      const refresh = () => {
        if (!document.hidden) void update('reservation');
      };
      const timer = setInterval(refresh, 30000);
      window.addEventListener('focus', refresh);
      return () => {
        clearInterval(timer);
        window.removeEventListener('focus', refresh);
      };
    }
  }, [booking, data?.status]);
  useEffect(() => {
    if (!bookingLoaded) return;
    try {
      if (sessionStorage.getItem(bookingCelebrationKey) !== location.hash.slice(1)) return;
      sessionStorage.removeItem(bookingCelebrationKey);
    } catch {
      return;
    }
    if (confirmed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      setCelebrating(true);
  }, [bookingLoaded, confirmed]);
  useEffect(() => {
    if (!celebrating) return;
    const timer = setTimeout(() => setCelebrating(false), 3400);
    return () => clearTimeout(timer);
  }, [celebrating]);
  if (booking) {
    const title = data
      ? data.status === 'cancelled' || data.ended
        ? 'Booking closed'
        : data.status === 'confirmed'
          ? 'You’re booked'
          : data.status === 'pending'
            ? 'Booking request sent'
            : 'Booking declined'
      : 'Your booking';
    const canCancel =
      data &&
      !data.ended &&
      ['confirmed', 'pending'].includes(data.status ?? '') &&
      Date.now() < data.start - (data.policy ?? 0) * 3600000;
    return (
      <BookingFrame title={title}>
        {celebrating && confirmed && (
          <div
            className={`meeting-confetti ${styles.celebration}`}
            data-booking-celebration
            aria-hidden="true"
          >
            <ConfettiPieces burst={1} count={56} />
          </div>
        )}
        <section className={styles.receipt} aria-label="Booking details">
          {data ? (
            <>
              <div>
                <h2>{data.title}</h2>
                <p>Hosted by {data.organizer}</p>
                <p>
                  <time dateTime={new Date(data.start).toISOString()}>
                    {format(data.start, myZone())}
                  </time>
                  {' · '}
                  {myZone().replaceAll('_', ' ')}
                  {' · '}
                  {data.minutes} min
                </p>
              </div>
              {data.guestNote && (
                <div>
                  <h3>Your note to the host</h3>
                  <p className="cal-guest-note">{data.guestNote}</p>
                </div>
              )}
              {data.status === 'pending' && <p>Check this link for your host’s response.</p>}
              {data.calendarAdded && data.status === 'confirmed' && !data.ended && (
                <p>Added to both Playground Meet calendars.</p>
              )}
              <div className={styles.receiptActions}>
                {data.room && !data.ended && data.status === 'confirmed' && (
                  <a className={styles.primary} href={roomPath(data.room)}>
                    Open meeting
                  </a>
                )}
                {data.calendarAdded && data.room && !data.ended && data.status === 'confirmed' && (
                  <a
                    className={styles.changeTime}
                    href={'/?event=' + encodeURIComponent(data.room) + '#calendar'}
                  >
                    View in calendar
                  </a>
                )}
                <button
                  className={styles.changeTime}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(location.href);
                      setCopied(true);
                      fail('');
                    } catch {
                      fail('Copy the private booking link from your address bar.');
                    }
                  }}
                >
                  {copied ? 'Private link copied' : 'Copy private booking link'}
                </button>
                {canCancel && (
                  <button
                    className={styles.changeTime}
                    disabled={busy}
                    onClick={() => {
                      if (confirm('Cancel this booking?')) void update('withdraw');
                    }}
                  >
                    Cancel booking
                  </button>
                )}
              </div>
            </>
          ) : !error ? (
            <p role="status">Loading your booking…</p>
          ) : null}
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
        </section>
      </BookingFrame>
    );
  }
  return (
    <main id="main" className="cal-public">
      <Brand />
      <section className="cal-sheet">
        <h1>{data?.title ?? 'Meeting invitation'}</h1>
        {data && (
          <>
            <p>
              {data.organizer} · {format(data.start, myZone())} · {myZone()} · {data.minutes} min
            </p>
            <p>{data.description}</p>
            <strong>{data.ended ? 'Meeting closed' : (data.status ?? data.response)}</strong>
            {!data.ended && (
              <div className="cal-tools">
                {['accepted', 'tentative', 'declined'].map((v, i) => (
                  <button
                    key={v}
                    disabled={busy}
                    aria-pressed={v === data.response}
                    onClick={() => void update('answer', { response: v })}
                  >
                    {['Accept', 'Tentative', 'Decline'][i]}
                  </button>
                ))}
              </div>
            )}
            {data.room && !data.ended && data.status !== 'cancelled' && (
              <a className="cal-primary" href={roomPath(data.room)}>
                Open meeting
              </a>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
