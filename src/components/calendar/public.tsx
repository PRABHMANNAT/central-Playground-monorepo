'use client';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  Check,
  Clock,
  Copy,
  House,
  Video,
} from 'lucide-react';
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
const homeDelay = 3000;

export function GuestTicket({ booking }: { booking: boolean }) {
  const [data, set] = useState<Ticket | null>(null),
    [error, fail] = useState(''),
    [copied, setCopied] = useState(false),
    [busy, working] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [autoReturn, setAutoReturn] = useState<'idle' | 'waiting' | 'stopped'>('idle');
  const bookingLoaded = booking && data !== null;
  const confirmed = booking && data?.status === 'confirmed' && !data.ended;
  const returningHome = confirmed && autoReturn === 'waiting';
  const stayOnReceipt = () =>
    setAutoReturn((current) => (current === 'waiting' ? 'stopped' : current));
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
    if (!confirmed) return;
    setAutoReturn('waiting');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setCelebrating(true);
  }, [bookingLoaded, confirmed]);
  useEffect(() => {
    if (!returningHome) return;
    const timer = setTimeout(() => location.assign('/'), homeDelay);
    return () => clearTimeout(timer);
  }, [returningHome]);
  useEffect(() => {
    if (!celebrating) return;
    const timer = setTimeout(() => setCelebrating(false), homeDelay);
    return () => clearTimeout(timer);
  }, [celebrating]);
  if (booking) {
    const zone = myZone();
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
      <BookingFrame title={title} className={styles.receiptPage}>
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
          <div className={styles.receiptBody}>
            {data ? (
              <>
                <header className={styles.receiptIntro}>
                  <span className={styles.receiptIcon} aria-hidden="true">
                    {confirmed ? <CalendarCheck size={22} /> : <CalendarDays size={22} />}
                  </span>
                  <div>
                    <h2>{data.title}</h2>
                    <p>
                      Hosted by <strong>{data.organizer}</strong>
                    </p>
                  </div>
                </header>
                <dl className={styles.receiptFacts}>
                  <div>
                    <dt>Date</dt>
                    <dd>
                      <time dateTime={new Date(data.start).toISOString()}>
                        {format(data.start, zone, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </time>
                    </dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>
                      <time dateTime={new Date(data.start).toISOString()}>
                        {format(data.start, zone, { timeStyle: 'short' })}
                      </time>
                      <small>{zone.replaceAll('_', ' ')}</small>
                    </dd>
                  </div>
                  <div>
                    <dt>Duration</dt>
                    <dd>{data.minutes} min</dd>
                  </div>
                </dl>
                {data.guestNote && (
                  <div className={styles.receiptNote}>
                    <h3>Your note to the host</h3>
                    <p className="cal-guest-note">{data.guestNote}</p>
                  </div>
                )}
                {data.status === 'pending' && (
                  <p className={styles.receiptStatus}>Check this link for your host’s response.</p>
                )}
                {data.calendarAdded && confirmed && (
                  <p className={styles.receiptStatus}>
                    <Check size={16} aria-hidden="true" /> Added to both Playground Meet calendars.
                  </p>
                )}
                <div
                  className={styles.receiptActions}
                  onFocusCapture={stayOnReceipt}
                  onClickCapture={stayOnReceipt}
                >
                  {data.room && confirmed && (
                    <a className={styles.receiptAction} href={roomPath(data.room)}>
                      <Video size={16} aria-hidden="true" /> Open meeting
                    </a>
                  )}
                  {data.calendarAdded && data.room && confirmed && (
                    <a
                      className={styles.receiptAction}
                      href={'/?event=' + encodeURIComponent(data.room) + '#calendar'}
                    >
                      <CalendarDays size={16} aria-hidden="true" /> View in calendar
                    </a>
                  )}
                  <button
                    className={styles.receiptAction}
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
                    <Copy size={16} aria-hidden="true" />{' '}
                    {copied ? 'Private link copied' : 'Copy private booking link'}
                  </button>
                  {canCancel && (
                    <button
                      className={`${styles.receiptAction} ${styles.receiptCancel}`}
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
          </div>
          <footer className={styles.receiptFooter} data-returning={returningHome}>
            {autoReturn !== 'idle' && (
              <div className={styles.receiptReturn}>
                <p role="status">
                  <Clock size={15} aria-hidden="true" />{' '}
                  {returningHome ? 'Returning home in 3 seconds.' : 'Automatic return paused.'}
                </p>
                {returningHome && (
                  <button type="button" onClick={stayOnReceipt}>
                    Stay here
                  </button>
                )}
              </div>
            )}
            <Link className={`${styles.primary} ${styles.receiptHome}`} href="/">
              <House size={17} aria-hidden="true" /> Go to home{' '}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </footer>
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
