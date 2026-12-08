'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CalendarClock,
  ChevronDown,
  Inbox,
  Send,
  Link2,
  Search,
} from 'lucide-react';
import type { Person } from '@/lib/types';
import type { useHomeSchedule } from '@/hooks/use-home-schedule';
import { localDate, roomPath, type CalendarEvent } from '@/lib/calendar/model';
import { absolute, act, countdown, format, groupDay, myZone, statusText } from './shared';
import { Availability } from './availability';
import { CalendarGrid } from './grid';
import { EventEditor } from './editor';
import { MeetingDetails } from './details';

const titles = {
  calendar: 'Calendar',
  upcoming: 'Upcoming meetings',
  invitations: 'Invitations',
  booking: 'Booking settings',
};
type Draft = { day: string; time: string; event?: CalendarEvent; duplicate?: boolean };
export function ScheduleWorkspace({
  view,
  person,
  loading,
  compose = false,
  initialTitle = '',
  eventId = '',
  schedule,
  setInspecting,
  onSignIn,
  onBookingLink,
}: {
  view: keyof typeof titles;
  schedule: ReturnType<typeof useHomeSchedule>;
  setInspecting: (inspecting: boolean) => void;
  onSignIn: () => void;
  onBookingLink: () => void;
  person: Person | null;
  loading: boolean;
  compose?: boolean;
  initialTitle?: string;
  eventId?: string;
}) {
  const { data, error, refresh, zone, setZone } = schedule;
  const [now, clock] = useState(Date.now),
    [filter, search] = useState(''),
    [selected, select] = useState({ id: eventId, confirmCancellation: false }),
    [draft, edit] = useState<Draft | null>(null),
    [sent, setSent] = useState(false);
  const composed = useRef(false);
  useEffect(() => {
    if (!compose || !zone || composed.current) return;
    composed.current = true;
    const next = Date.now() + 3600000;
    edit({
      day: localDate(next, zone),
      time: format(next, zone, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
    });
  }, [compose, zone]);
  useEffect(() => {
    setInspecting(Boolean(selected.id));
    return () => setInspecting(false);
  }, [selected.id, setInspecting]);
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
    invitations = events.filter((e) => e.invites.length > 0 && (e.answer === 'organizer') === sent),
    current = data?.events.find((e) => e.id === selected.id);
  const details = (e: CalendarEvent, confirmCancellation = false) =>
    select({ id: e.id, confirmCancellation });
  const zones = Array.from(
    new Set([
      myZone(),
      zone || 'UTC',
      'UTC',
      ...((Intl as unknown as { supportedValuesOf?: (s: string) => string[] }).supportedValuesOf?.(
        'timeZone',
      ) ?? ['America/New_York', 'Asia/Kolkata', 'Australia/Sydney', 'Europe/London']),
    ]),
  );
  return (
    <section
      id="calendar"
      className={view === 'booking' ? 'cal-workspace' : 'cal-workspace cal-glass'}
      data-view={view}
      aria-label="Schedule"
    >
      <header className="cal-title">
        <h2>
          {view === 'calendar' && <CalendarDays size={19} aria-hidden="true" />}
          {view === 'invitations' && <Inbox size={19} aria-hidden="true" />}
          {view === 'upcoming' && <CalendarClock size={19} aria-hidden="true" />}
          {titles[view]}
        </h2>
        {view === 'booking' && (
          <Link href="/?view=invitations#calendar" className="cal-booking-nav">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to invitations
          </Link>
        )}
        {data && view !== 'booking' && (
          <details className="cal-filter-settings">
            <summary>
              <Search size={14} aria-hidden="true" />
              Search and time zone
              {filter && <span className="cal-filter-active" aria-label="Filter active" />}
              <ChevronDown size={14} aria-hidden="true" />
            </summary>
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
          </details>
        )}
      </header>
      {person?.account && error && (
        <p role="alert">
          {error} <button onClick={() => void refresh().catch(() => {})}>Retry</button>
        </p>
      )}
      {loading || !zone ? (
        <p role="status">Loading schedule…</p>
      ) : !person?.account ? (
        <div className="home-empty-panel cal-sign-in-empty">
          <span className="home-empty-icon" aria-hidden="true">
            <CalendarDays size={21} />
          </span>
          <div>
            <h3>Your calendar</h3>
            <p>Sign in to see your schedule and invitations.</p>
          </div>
          <button type="button" className="cal-primary" onClick={onSignIn}>
            Sign in
          </button>
        </div>
      ) : !data || data.person !== person.id ? (
        !error && <p role="status">Loading your calendar…</p>
      ) : (
        <>
          <datalist id="cal-zones">
            {zones.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </datalist>
          {view === 'calendar' && (
            <CalendarGrid
              events={events.filter((e) => !e.calendarHidden && e.answer !== 'declined')}
              zone={zone}
              now={now}
              onSlot={openDraft}
              onEvent={details}
              onRemove={async (id) => {
                await act('remove', { id });
                await refresh();
              }}
            />
          )}
          {view === 'upcoming' && (
            <section className="cal-upcoming-list">
              {upcoming[0] && (
                <div className="cal-next">
                  <div className="cal-next-info">
                    <small>
                      {upcoming[0].start > now
                        ? 'Next meeting · ' + countdown(upcoming[0].start - now)
                        : 'In progress'}
                    </small>
                    <h3>{upcoming[0].title}</h3>
                    <p>
                      <time dateTime={new Date(upcoming[0].start).toISOString()}>
                        {format(upcoming[0].start, zone)}
                      </time>
                      <span>{upcoming[0].minutes} min</span>
                    </p>
                  </div>
                  <a className="cal-row-join" href={roomPath(upcoming[0].id)}>
                    Join meeting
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
                <div className="cal-empty cal-agenda-empty">
                  <div className="cal-empty-icon">
                    <CalendarClock size={21} aria-hidden="true" />
                  </div>
                  <h3>{filter ? 'No matching meetings' : 'Your schedule is clear'}</h3>
                  {filter ? (
                    <button onClick={() => search('')}>Clear search</button>
                  ) : (
                    <button className="cal-primary" onClick={() => openDraft()}>
                      Schedule a meeting
                    </button>
                  )}
                </div>
              )}
            </section>
          )}
          {view === 'invitations' && (
            <section className="cal-invitation-list">
              <div className="cal-booking-entry">
                <div>
                  <strong>Let guests pick a time</strong>
                  <p>Share available times with a booking invitation.</p>
                </div>
                <a href="#start" onClick={onBookingLink} className="cal-booking-nav">
                  <Link2 size={15} aria-hidden="true" />
                  Create booking link
                </a>
              </div>
              <div className="cal-invite-switch" role="group" aria-label="Invitation direction">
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
              {invitations.reverse().map((e) => (
                <MeetingRow key={e.id} e={e} details={details} zone={zone} />
              ))}
              {!invitations.length && (
                <div key={String(sent)} className="cal-empty cal-invite-empty">
                  <div className="cal-empty-icon">
                    {sent ? (
                      <Send size={20} aria-hidden="true" />
                    ) : (
                      <Inbox size={20} aria-hidden="true" />
                    )}
                  </div>
                  <h3>
                    {filter
                      ? 'No matching invitations'
                      : sent
                        ? 'No sent invitations'
                        : 'No invitations yet'}
                  </h3>
                  {filter ? (
                    <button onClick={() => search('')}>Clear search</button>
                  ) : (
                    <p>
                      {sent
                        ? 'Invitations you send will appear here.'
                        : 'Meeting invitations you receive will appear here.'}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}
          {view === 'booking' && <Availability data={data} refresh={refresh} />}
          {current && !draft && (
            <MeetingDetails
              key={current.id}
              event={current}
              zone={zone}
              close={() => select({ id: '', confirmCancellation: false })}
              refresh={refresh}
              confirmCancellation={selected.confirmCancellation}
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
                select({ id, confirmCancellation: false });
                window.dispatchEvent(new Event('calendar-updated'));
              }}
            />
          )}
        </>
      )}
    </section>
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
          Join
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
