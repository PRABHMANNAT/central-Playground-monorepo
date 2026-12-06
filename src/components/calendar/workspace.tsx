'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CalendarDays,
  CalendarClock,
  Inbox,
  Link2,
  Plus,
  Search,
  ArrowUpRight,
} from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { Header } from '../header';
import { Account } from '../account';
import { Dialog } from '../dialog';
import { request } from '@/lib/client';
import { localDate, roomPath, type CalendarEvent, type Workspace } from '@/lib/calendar/model';
import { act, absolute, countdown, format, groupDay, myZone, statusText } from './shared';
import { Availability } from './availability';
import { CalendarGrid } from './grid';
import { EventEditor } from './editor';
import { MeetingDetails } from './details';
import { ReminderSettings } from './alerts';
const tabs = [
  ['calendar', 'Calendar', CalendarDays],
  ['upcoming', 'Upcoming', CalendarClock],
  ['invitations', 'Invitations', Inbox],
  ['booking', 'Booking Links', Link2],
] as const;
type Draft = { day: string; time: string; event?: CalendarEvent; duplicate?: boolean };
export function ScheduleWorkspace({
  view,
  compose = false,
  initialTitle = '',
  eventId = '',
}: {
  view: string;
  compose?: boolean;
  initialTitle?: string;
  eventId?: string;
}) {
  const { person, setPerson, loading } = useSession(),
    [data, setData] = useState<Workspace | null>(null),
    [zone, setZone] = useState('UTC'),
    [now, clock] = useState(Date.now),
    [filter, search] = useState(''),
    [selected, select] = useState(eventId),
    [draft, edit] = useState<Draft | null>(null),
    [inbox, showInbox] = useState(false),
    [sent, setSent] = useState(false),
    [error, fail] = useState(''),
    [ready, init] = useState(false);
  const newestNotice = useRef('0');
  useEffect(() => {
    setZone(myZone());
    init(true);
  }, []);
  const refresh = useCallback(async () => {
    if (person?.account) {
      const result = await request<Workspace>('/api/schedule?zone=' + encodeURIComponent(zone));
      newestNotice.current = result.notices[0]?.id ?? '0';
      setData(result);
      fail('');
    }
  }, [person?.id, person?.account, zone]);
  useEffect(() => {
    if (!ready || !person?.account) return;
    let active = true;
    const load = () => {
      if (!document.hidden && active)
        void refresh().catch((e) => {
          if (active) fail(e.message);
        });
    };
    load();
    window.addEventListener('focus', load);
    const check = async () => {
      if (document.hidden || !active) return;
      try {
        const { latest } = await request<{ latest: string }>('/api/schedule?updates=1');
        if (active && latest !== newestNotice.current) load();
      } catch {
        /* Retry on focus or the next tick. */
      }
    };
    const timer = setInterval(check, view === 'invitations' || selected || inbox ? 10000 : 60000);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', load);
    };
  }, [refresh, ready, person?.account, view, selected, inbox]);
  useEffect(() => {
    if (!compose || !ready) return;
    const next = Date.now() + 3600000;
    edit({
      day: localDate(next, myZone()),
      time: format(next, myZone(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    });
  }, [compose, ready]);
  useEffect(() => {
    const timer = setInterval(() => clock(Date.now()), view === 'upcoming' ? 1000 : 30000);
    return () => clearInterval(timer);
  }, [view]);
  const openDraft = (day?: string, time?: string) => {
    const next = now + 3600000;
    edit({
      day: day ?? localDate(next, zone),
      time: time ?? format(next, zone, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    });
  };
  const events =
      data?.events.filter((e) =>
        (e.title + ' ' + e.organizer).toLowerCase().includes(filter.toLowerCase()),
      ) ?? [],
    visible = events.filter((e) => !e.ended && e.answer !== 'declined'),
    upcoming = visible.filter((e) => e.start + e.minutes * 60000 > now),
    current = data?.events.find((e) => e.id === selected);
  const details = (e: CalendarEvent) => select(e.id);
  const account = (
    <Account
      person={person}
      onChange={(p) => {
        setData(null);
        setPerson(p);
        window.dispatchEvent(new Event('calendar-updated'));
      }}
    />
  );
  const zones = Array.from(
    new Set([
      myZone(),
      zone,
      'UTC',
      ...((Intl as unknown as { supportedValuesOf?: (s: string) => string[] }).supportedValuesOf?.(
        'timeZone',
      ) ?? ['America/New_York', 'Asia/Kolkata', 'Australia/Sydney', 'Europe/London']),
    ]),
  );
  return (
    <div className="cal-page">
      <Header showTheme={false} action={account} />
      <main id="main" className="cal-workspace">
        <header className="cal-title">
          <h1>Schedule</h1>
          {person?.account && (
            <div className="cal-tools">
              <button aria-label="Notifications" onClick={() => showInbox(true)}>
                <Bell size={17} />
                {data?.notices.filter((n) => !n.seen).length || ''}
              </button>
              <button className="cal-primary" onClick={() => openDraft()}>
                <Plus size={17} />
                Schedule meeting
              </button>
            </div>
          )}
        </header>
        <nav className="cal-tabs" aria-label="Schedule views">
          {tabs.map(([slug, label, Icon]) => (
            <Link
              key={slug}
              aria-current={view === slug ? 'page' : undefined}
              href={slug === 'calendar' ? '/schedule' : '/schedule/' + slug}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>
        {error && (
          <p role="alert">
            {error} <button onClick={() => refresh().catch((e) => fail(e.message))}>Retry</button>
          </p>
        )}
        {loading || !ready ? (
          <p role="status">Loading schedule…</p>
        ) : !person?.account ? (
          <div className="cal-empty">
            <CalendarDays />
            <h2>Your calendar</h2>
            <p>Sign in to schedule meetings, reply to invitations and share a booking link.</p>
            {account}
          </div>
        ) : !data || data.person !== person.id ? (
          <p role="status">Loading your calendar…</p>
        ) : (
          <>
            {view !== 'booking' && (
              <div className="cal-filter">
                <label>
                  <Search size={15} />
                  <input
                    aria-label="Search meetings"
                    placeholder="Search meetings"
                    value={filter}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
                <select
                  aria-label="Display time zone"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                >
                  {zones.map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </select>
              </div>
            )}
            <datalist id="cal-zones">
              {zones.map((z) => (
                <option key={z}>{z}</option>
              ))}
            </datalist>
            {view === 'calendar' && (
              <CalendarGrid
                events={events.filter((e) => e.answer !== 'declined')}
                zone={zone}
                now={now}
                onSlot={openDraft}
                onEvent={details}
              />
            )}
            {view === 'upcoming' && (
              <section>
                {upcoming[0] && (
                  <div className="cal-next">
                    <div>
                      <small>
                        {upcoming[0].start > now
                          ? 'Next meeting · ' + countdown(upcoming[0].start - now)
                          : 'In progress'}
                      </small>
                      <h2>{upcoming[0].title}</h2>
                      <p>
                        {format(upcoming[0].start, zone)} · {upcoming[0].minutes} min
                      </p>
                    </div>
                    <a href={roomPath(upcoming[0].id)}>
                      Join meeting <ArrowUpRight size={16} />
                    </a>
                  </div>
                )}
                {['Today', 'Tomorrow', 'This week', 'Later'].map((g) => {
                  const list = upcoming.filter(
                    (e) => groupDay(Math.max(now, e.start), now, zone) === g,
                  );
                  return (
                    list.length > 0 && (
                      <section key={g}>
                        <h3>{g}</h3>
                        {list.map((e) => (
                          <MeetingRow key={e.id} e={e} zone={zone} details={details} join />
                        ))}
                      </section>
                    )
                  );
                })}
                {!upcoming.length && (
                  <div className="cal-empty">
                    <CalendarClock />
                    <h2>{filter ? 'No matching meetings' : 'Your schedule is clear'}</h2>
                    <div className="cal-tools">
                      <button onClick={() => openDraft()}>Schedule a meeting</button>
                      <Link href="/schedule/booking">Create a booking link</Link>
                    </div>
                  </div>
                )}
              </section>
            )}
            {view === 'invitations' && (
              <section>
                <div className="cal-tools">
                  <h2>Invitations</h2>
                  {['Received', 'Sent'].map((l, i) => (
                    <button
                      key={l}
                      aria-pressed={Number(sent) === i}
                      onClick={() => setSent(Boolean(i))}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                {events
                  .filter((e) => e.invites.length > 0 && (e.answer === 'organizer') === sent)
                  .reverse()
                  .map((e) => (
                    <MeetingRow key={e.id} e={e} details={details} zone={zone} />
                  ))}
                {!events.some(
                  (e) => e.invites.length > 0 && (e.answer === 'organizer') === sent,
                ) && <p className="cal-empty">No {sent ? 'sent' : 'received'} invitations.</p>}
              </section>
            )}
            {view === 'booking' && <Availability data={data} refresh={refresh} />}
            {current && !draft && (
              <MeetingDetails
                key={current.id}
                event={current}
                zone={zone}
                close={() => select('')}
                refresh={refresh}
                edit={(duplicate) =>
                  edit({
                    day: localDate(now + 86400000, zone),
                    time: '09:00',
                    event: current,
                    duplicate,
                  })
                }
              />
            )}
            {draft && (
              <EventEditor
                date={draft.day}
                time={draft.time}
                zone={zone}
                event={draft.event}
                duplicate={draft.duplicate}
                initialTitle={initialTitle}
                templates={data.profile.types}
                onClose={() => edit(null)}
                onSave={(id) => {
                  edit(null);
                  select(id);
                  void refresh().catch((e) => fail(e.message));
                  window.dispatchEvent(new Event('calendar-updated'));
                }}
              />
            )}
            {inbox && (
              <Dialog
                open
                onClose={() => showInbox(false)}
                title="Notifications"
                className="cal-dialog"
              >
                <div className="cal-detail">
                  <details>
                    <summary>Reminder preferences</summary>
                    <ReminderSettings prefs={data.preferences} onSave={refresh} />
                  </details>
                  {data.notices.some((n) => !n.seen) && (
                    <button
                      onClick={() =>
                        act('seen')
                          .then(refresh)
                          .catch((e) => fail(e.message))
                      }
                    >
                      Mark all as read
                    </button>
                  )}
                  {data.notices.length ? (
                    data.notices.map((n) => (
                      <div key={n.id} className="cal-row">
                        <span>
                          {n.message}
                          <small>{format(n.created, zone)}</small>
                        </span>
                        {n.room && (
                          <button
                            onClick={() => {
                              select(n.room!);
                              showInbox(false);
                            }}
                          >
                            Details
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    <p>New invitations and meeting updates appear here.</p>
                  )}
                </div>
              </Dialog>
            )}
          </>
        )}
      </main>
    </div>
  );
}
function MeetingRow({
  e,
  zone,
  details,
  join = false,
}: {
  join?: boolean;
  e: CalendarEvent;
  zone: string;
  details: (e: CalendarEvent) => void;
}) {
  const [message, set] = useState('');
  return (
    <article className="cal-row">
      <button className="cal-text-button" onClick={() => details(e)}>
        <strong>{e.title}</strong>
        <small>
          {format(e.start, zone)} · {e.minutes} min · {e.ended ? 'Closed' : statusText[e.answer]}
        </small>
      </button>
      <div className="cal-initials" aria-label={e.invites.map((i) => i.address).join(', ')}>
        {e.invites.slice(0, 3).map((i) => (
          <span key={i.id} title={i.address}>
            {i.address.slice(0, 1).toUpperCase()}
          </span>
        ))}
      </div>
      {join && (
        <a className="cal-row-join" href={roomPath(e.id)}>
          Join <ArrowUpRight size={13} />
        </a>
      )}
      <button
        aria-label={'Copy link for ' + e.title}
        onClick={() =>
          navigator.clipboard
            .writeText(absolute(roomPath(e.id)))
            .then(() => set('Copied'))
            .catch(() => set(absolute(roomPath(e.id))))
        }
      >
        {message || <Link2 size={16} />}
      </button>
    </article>
  );
}
