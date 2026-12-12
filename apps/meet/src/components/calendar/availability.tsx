'use client';
import { useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { bookingDay, type Workspace } from '@/lib/calendar/model';
import { act } from './shared';
import styles from './availability.module.css';
export function Availability({ data, refresh }: { data: Workspace; refresh: () => Promise<void> }) {
  const [availability, setAvailability] = useState(() => {
    const { days, open, close, zone } = data.profile;
    return { days, open, close, zone };
  });
  const { days, open, close, zone } = availability;
  const endsAtMidnight = close === bookingDay.end;
  const [msg, message] = useState(''),
    [busy, setBusy] = useState(false);
  const field = <K extends keyof typeof availability>(key: K, value: (typeof availability)[K]) =>
    setAvailability((old) => ({ ...old, [key]: value }));
  return (
    <section className={styles.settings}>
      <form
        className={`cal-form ${styles.form}`}
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await act('availability', { availability });
            await refresh();
            message('Availability saved.');
          } catch (e) {
            message((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className={styles.weekly}>
          <div className={styles.intro}>
            <span className={styles.introIcon} aria-hidden="true">
              <CalendarClock size={20} strokeWidth={1.65} />
            </span>
            <div>
              <h3>Weekly availability</h3>
              <p>
                {open === bookingDay.start && endsAtMidnight
                  ? 'Guests can book any time on the selected days.'
                  : 'Set when guests can book.'}
              </p>
            </div>
          </div>
          <fieldset>
            <legend>Working days</legend>
            <div className={styles.days}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
                <button
                  type="button"
                  key={day}
                  aria-pressed={days.includes(i + 1)}
                  onClick={() =>
                    field(
                      'days',
                      days.includes(i + 1) ? days.filter((d) => d !== i + 1) : [...days, i + 1],
                    )
                  }
                >
                  {day}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="cal-fields">
            <label>
              From
              <input
                required
                type="time"
                value={open}
                onChange={(e) => field('open', e.target.value)}
              />
            </label>
            <label>
              Until
              <input
                required
                type="time"
                aria-describedby={endsAtMidnight ? 'cal-availability-midnight' : undefined}
                value={endsAtMidnight ? bookingDay.start : close}
                onChange={(e) =>
                  field(
                    'close',
                    e.target.value === bookingDay.start ? bookingDay.end : e.target.value,
                  )
                }
              />
            </label>
            <label>
              Time zone
              <input
                required
                list="cal-zones"
                value={zone}
                onChange={(e) => field('zone', e.target.value)}
              />
            </label>
          </div>
          {endsAtMidnight && (
            <small id="cal-availability-midnight" className={styles.midnight}>
              The Until field uses midnight at the end of the day.
            </small>
          )}
        </div>
        <div className={styles.footer}>
          <p role="status">{msg}</p>
          <button className="cal-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save availability'}
          </button>
        </div>
      </form>
      {data.requests.length > 0 && (
        <>
          <h3>Booking requests</h3>
          {data.requests.map((r) => (
            <div className="cal-row" key={r.id}>
              <span>
                {r.name} · {r.label}
                <small>
                  {new Date(r.starts).toLocaleString(undefined, { timeZone: data.profile.zone })} ·{' '}
                  {data.profile.zone} · {r.email}
                </small>
                {r.guestNote && <small className="cal-guest-note">{r.guestNote}</small>}
              </span>
              {[true, false].map((ok) => (
                <button
                  key={String(ok)}
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await act('decision', { id: r.id, approve: ok });
                      await refresh();
                    } catch (e) {
                      message((e as Error).message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {ok ? 'Approve' : 'Decline'}
                </button>
              ))}
            </div>
          ))}
        </>
      )}
    </section>
  );
}
