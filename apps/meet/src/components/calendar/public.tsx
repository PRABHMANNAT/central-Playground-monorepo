'use client';
import { useEffect, useState, useRef } from 'react';
import { Brand } from '../brand';
import { request } from '@/lib/client';
import { localDate, roomPath, type Profile } from '@/lib/calendar/model';
import { dayPlus, format, guest, myZone } from './shared';
type Listing = Pick<
  Profile,
  'name' | 'photo' | 'bio' | 'zone' | 'types' | 'approval' | 'cancelHours'
> & { slots: number[]; nextDay: string | null };
export function PublicBooking({ handle }: { handle: string }) {
  const receipt = useRef({ key: '', token: '' });
  const [zone, setZone] = useState('UTC'),
    [day, date] = useState(''),
    [type, kind] = useState(0),
    [data, set] = useState<Listing | null>(null),
    [start, pick] = useState(0),
    [error, fail] = useState(''),
    [busy, working] = useState(false),
    [revision, refresh] = useState(0);
  useEffect(() => {
    setZone(myZone());
    date(localDate(Date.now(), myZone()));
  }, []);
  useEffect(() => {
    if (!day) return;
    let active = true;
    pick(0);
    set(null);
    fail('');
    request<Listing>(
      '/api/booking?' + new URLSearchParams({ host: handle, type: String(type), day }),
    )
      .then((v) => {
        if (active) set(v);
      })
      .catch((e) => {
        if (active) fail(e.message);
      });
    return () => {
      active = false;
    };
  }, [handle, type, day, revision]);
  return (
    <main id="main" className="cal-public">
      <Brand />
      <section className="cal-sheet">
        <header>
          {data?.photo && <img alt="" src={data.photo} width="54" height="54" />}
          <h1>{data ? 'Meet with ' + data.name : 'Book a meeting'}</h1>
          {data?.bio && <p>{data.bio}</p>}
        </header>
        <div className="cal-fields">
          <label>
            Meeting type
            <select value={type} onChange={(e) => kind(Number(e.target.value))}>
              {data?.types.map((t, i) => (
                <option key={i} value={i}>
                  {t.title} · {t.minutes} min
                </option>
              ))}
            </select>
          </label>
          <label>
            Date {data ? 'in ' + data.zone : ''}
            <input
              type="date"
              required
              value={day}
              min={localDate(Date.now(), data?.zone ?? zone)}
              max={dayPlus(localDate(Date.now(), data?.zone ?? zone), 90)}
              onChange={(e) => date(e.target.value)}
            />
          </label>
        </div>
        {data && (
          <>
            <div className="cal-slots-heading">
              <h3>Available times</h3>
              <small>{zone}</small>
            </div>
            <div className="cal-slots">
              {data.slots.map((s) => (
                <button key={s} aria-pressed={start === s} onClick={() => pick(s)}>
                  {format(s, zone, {
                    ...(localDate(s, zone) !== day
                      ? ({ month: 'short', day: 'numeric' } as const)
                      : {}),
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </button>
              ))}
            </div>
            {!data.slots.length && (
              <div className="cal-tools">
                <p>No openings on this day.</p>
                {data.nextDay && (
                  <button onClick={() => date(data.nextDay!)}>Next opening · {data.nextDay}</button>
                )}
              </div>
            )}
            {start > 0 && (
              <form
                className="cal-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (busy) return;
                  working(true);
                  const f = new FormData(e.currentTarget);
                  try {
                    const key = [handle, type, start, f.get('email')].join('/');
                    if (receipt.current.key !== key)
                      receipt.current = { key, token: crypto.randomUUID().replaceAll('-', '') };
                    const r = await guest<{ token: string }>('book', {
                      receipt: receipt.current.token,
                      expected: data.types[type],
                      host: handle,
                      type,
                      start,
                      name: f.get('name'),
                      email: f.get('email'),
                      website: f.get('website'),
                    });
                    location.assign('/reservation#' + r.token);
                  } catch (ex) {
                    fail((ex as Error).message);
                    working(false);
                    if ((ex as Error).message.includes('slot')) refresh((v) => v + 1);
                  }
                }}
              >
                <label>
                  Your name
                  <input required name="name" autoComplete="name" maxLength={60} />
                </label>
                <label>
                  Email
                  <input type="email" required name="email" autoComplete="email" maxLength={254} />
                </label>
                <input
                  name="website"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="cal-honey"
                  autoComplete="off"
                />
                <small>
                  {data.approval
                    ? 'Your host will review this request.'
                    : 'Your meeting is confirmed when you book.'}{' '}
                  Cancel{' '}
                  {data.cancelHours
                    ? 'at least ' + data.cancelHours + ' hours before the meeting.'
                    : 'any time before the meeting.'}
                </small>
                <button className="cal-primary" disabled={busy}>
                  {busy ? 'Saving…' : data.approval ? 'Request time' : 'Confirm booking'}
                </button>
              </form>
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
type Ticket = {
  title: string;
  description?: string;
  start: number;
  minutes: number;
  organizer: string;
  room: string | null;
  status?: string;
  response?: string;
  ended: boolean;
};
export function GuestTicket({ booking }: { booking: boolean }) {
  const [data, set] = useState<Ticket | null>(null),
    [error, fail] = useState(''),
    [busy, working] = useState(false);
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
  return (
    <main id="main" className="cal-public">
      <Brand />
      <section className="cal-sheet">
        <h1>{data?.title ?? (booking ? 'Your booking' : 'Meeting invitation')}</h1>
        {data && (
          <>
            <p>
              {data.organizer} · {format(data.start, myZone())} · {myZone()} · {data.minutes} min
            </p>
            <p>{data.description}</p>
            <strong>{data.ended ? 'Meeting closed' : (data.status ?? data.response)}</strong>
            {!booking && !data.ended && (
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
            {booking && (
              <>
                <p>Save this private link to check your booking or cancel it.</p>
                <div className="cal-tools">
                  <button
                    onClick={() =>
                      navigator.clipboard
                        .writeText(location.href)
                        .catch(() => fail('Copy the address from your browser.'))
                    }
                  >
                    Copy booking link
                  </button>
                  {!data.ended && ['confirmed', 'pending'].includes(data.status ?? '') && (
                    <button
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
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  );
}
