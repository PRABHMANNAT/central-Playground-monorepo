'use client';
import { useState, useRef, useEffect } from 'react';
import { Temporal } from '@js-temporal/polyfill';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { localDate, type CalendarEvent } from '@/lib/calendar/model';
import { format, dayPlus } from './shared';
export function CalendarGrid({
  events,
  zone,
  now,
  onEvent,
  onSlot,
}: {
  events: CalendarEvent[];
  zone: string;
  now: number;
  onEvent: (e: CalendarEvent) => void;
  onSlot: (day: string, time: string) => void;
}) {
  const today = localDate(now, zone),
    [selected, select] = useState(today),
    [mode, view] = useState<'Month' | 'Week' | 'Day'>('Month');
  const day = Temporal.PlainDate.from(selected),
    base = mode === 'Month' ? day.with({ day: 1 }) : day,
    first = mode === 'Day' ? selected : base.subtract({ days: base.dayOfWeek - 1 }).toString();
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mode !== 'Month' && scroll.current) {
      const hour = Temporal.Now.zonedDateTimeISO(zone).hour;
      const row =
        scroll.current.querySelectorAll<HTMLElement>('.cal-hour')[
          Math.max(0, Math.min(17, hour) - 1)
        ];
      if (row) scroll.current.scrollTop = row.offsetTop - scroll.current.offsetTop - 40;
    }
  }, [mode, selected, zone]);
  const days = Array.from(
    {
      length:
        mode === 'Month'
          ? Math.ceil((base.dayOfWeek - 1 + base.daysInMonth) / 7) * 7
          : mode === 'Week'
            ? 7
            : 1,
    },
    (_, i) => dayPlus(first, i),
  );
  const buckets = new Map<string, CalendarEvent[]>();
  for (const e of events) {
    const key = localDate(e.start, zone);
    buckets.set(key, [...(buckets.get(key) ?? []), e]);
  }
  const shift = (n: number) =>
    select(
      day
        .add(mode === 'Month' ? { months: n } : { days: n * (mode === 'Week' ? 7 : 1) })
        .toString(),
    );
  const meeting = (e: CalendarEvent) => (
    <button
      key={e.id}
      className="cal-item"
      data-answer={e.ended ? 'ended' : e.answer}
      title={e.title}
      onClick={() => onEvent(e)}
    >
      <small>{format(e.start, zone, { hour: 'numeric', minute: '2-digit' })}</small>
      <span>
        {e.title}
        {e.info.cancelled ? ' (cancelled)' : ''}
      </span>
    </button>
  );
  return (
    <section>
      <div className="cal-tools">
        <h2>{day.toLocaleString('en', { month: 'long', year: 'numeric' })}</h2>
        <button onClick={() => select(today)}>Today</button>
        <button aria-label="Previous period" onClick={() => shift(-1)}>
          <ChevronLeft size={16} />
        </button>
        <button aria-label="Next period" onClick={() => shift(1)}>
          <ChevronRight size={16} />
        </button>
        <select
          aria-label="Calendar view"
          value={mode}
          onChange={(e) => view(e.target.value as typeof mode)}
        >
          {['Month', 'Week', 'Day'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      {mode === 'Month' ? (
        <div className="cal-month">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <strong key={d}>{d}</strong>
          ))}
          {days.map((d) => (
            <div className="cal-day" key={d} data-out={d.slice(0, 7) !== selected.slice(0, 7)}>
              <button
                className="cal-day-num"
                data-today={d === today}
                aria-label={'Schedule on ' + d}
                onClick={() => onSlot(d, '09:00')}
              >
                {Number(d.slice(-2))}
              </button>
              {(buckets.get(d) ?? []).map(meeting)}
            </div>
          ))}
        </div>
      ) : (
        <div ref={scroll} className="cal-scroll">
          <div
            className="cal-hours"
            style={{ gridTemplateColumns: 'repeat(' + days.length + ', minmax(105px, 1fr))' }}
          >
            {days.map((d) => (
              <div key={d}>
                <h3>
                  {Temporal.PlainDate.from(d).toLocaleString('en', {
                    weekday: 'short',
                    day: 'numeric',
                  })}
                </h3>
                {Array.from({ length: 24 }, (_, h) => {
                  const hour = String(h).padStart(2, '0');
                  const current =
                    d === today &&
                    Temporal.Instant.fromEpochMilliseconds(now).toZonedDateTimeISO(zone).hour === h;
                  return (
                    <div key={h} className="cal-hour" data-now={current}>
                      <button
                        onClick={() => onSlot(d, hour + ':00')}
                        aria-label={'Schedule ' + d + ' ' + hour + ':00'}
                      >
                        {hour}:00
                      </button>
                      {current && (
                        <small>
                          Now · {format(now, zone, { hour: 'numeric', minute: '2-digit' })}
                        </small>
                      )}
                      {(buckets.get(d) ?? [])
                        .filter(
                          (e) =>
                            Temporal.Instant.fromEpochMilliseconds(e.start).toZonedDateTimeISO(zone)
                              .hour === h,
                        )
                        .map(meeting)}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
