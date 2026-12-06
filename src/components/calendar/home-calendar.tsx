'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { request } from '@/lib/client';
import type { Workspace } from '@/lib/calendar/model';
import { format, myZone } from './shared';
export function HomeCalendar({ account }: { account: boolean }) {
  const [data, set] = useState<Workspace['events'] | null>(null),
    [error, fail] = useState('');
  useEffect(() => {
    if (!account) return;
    let active = true;
    request<{ events: Workspace['events'] }>('/api/schedule?upcoming=1')
      .then((v) => {
        if (active) set(v.events);
      })
      .catch((e) => {
        if (active) fail(e.message);
      });
    return () => {
      active = false;
    };
  }, [account]);
  return (
    <section className="cal-home">
      <header>
        <h2>
          <CalendarDays size={19} />
          Upcoming
        </h2>
        <Link href="/schedule">
          Open calendar <ArrowUpRight size={14} />
        </Link>
      </header>
      {error ? (
        <p role="alert">{error}</p>
      ) : !account ? (
        <p>Sign in to see your calendar and invitations.</p>
      ) : !data ? (
        <p>Loading schedule…</p>
      ) : data.length ? (
        data.map((e) => (
          <Link className="cal-home-row" key={e.id} href={'/schedule?event=' + e.id}>
            <strong>{e.title}</strong>
            <small>
              {format(e.start, myZone())} · {e.minutes} min
            </small>
          </Link>
        ))
      ) : (
        <p>No upcoming meetings.</p>
      )}
      <footer>
        <Link href="/schedule?new=1">Schedule meeting</Link>
        <Link href="/schedule/booking">Booking links</Link>
      </footer>
    </section>
  );
}
