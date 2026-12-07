'use client';
import { useState, useRef, useEffect, useId } from 'react';
import { Temporal } from '@js-temporal/polyfill';
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { localDate, type CalendarEvent } from '@/lib/calendar/model';
import { MeetingOptionPicker } from '../meeting-option-picker';
import { useToast } from '../providers';
import { format, dayPlus } from './shared';

function meetingStatus(event: CalendarEvent, now: number) {
  if (event.info.cancelled) return 'cancelled';
  if (event.ended) return 'ended';
  if (event.start + event.minutes * 60000 <= now) return 'past';
  if (event.answer === 'pending') return 'pending';
  if (event.answer === 'tentative') return 'tentative';
  return event.start > now ? 'scheduled' : 'in-progress';
}

const statusLabel = {
  cancelled: 'Cancelled',
  ended: 'Ended',
  past: 'Past',
  pending: 'Awaiting response',
  tentative: 'Tentative',
  scheduled: 'Scheduled',
  'in-progress': 'In progress',
};
const calendarViews = [
  { id: 'Month', name: 'Month' },
  { id: 'Week', name: 'Week' },
  { id: 'Day', name: 'Day' },
] as const;

export function CalendarGrid({
  events,
  zone,
  now,
  onEvent,
  onSlot,
  onRemove,
}: {
  events: CalendarEvent[];
  zone: string;
  now: number;
  onEvent: (e: CalendarEvent, confirmCancellation?: boolean) => void;
  onSlot: (day: string, time: string) => void;
  onRemove: (id: string) => Promise<void>;
}) {
  const today = localDate(now, zone),
    [selected, select] = useState(today),
    [mode, view] = useState<(typeof calendarViews)[number]['id']>('Month');
  const day = Temporal.PlainDate.from(selected),
    base = mode === 'Month' ? day.with({ day: 1 }) : day,
    first = mode === 'Day' ? selected : base.subtract({ days: base.dayOfWeek - 1 }).toString();
  const scroll = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<HTMLDivElement>(null);
  const todayButton = useRef<HTMLButtonElement>(null);
  const selectionId = useId();
  const [eventId, selectEvent] = useState('');
  const [removing, setRemoving] = useState(false);
  const toast = useToast();
  useEffect(() => {
    if (eventId) selectionRef.current?.scrollIntoView({ block: 'nearest' });
  }, [eventId]);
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
  const preview = events.find((e) => e.id === eventId && days.includes(localDate(e.start, zone)));
  const previewStatus = preview ? meetingStatus(preview, now) : null;
  const navigate = (date: string) => {
    selectEvent('');
    select(date);
  };
  const shift = (n: number) =>
    navigate(
      day
        .add(mode === 'Month' ? { months: n } : { days: n * (mode === 'Week' ? 7 : 1) })
        .toString(),
    );
  const meeting = (e: CalendarEvent) => {
    const status = meetingStatus(e, now);
    const time = format(e.start, zone, { hour: 'numeric', minute: '2-digit' });
    const label = `${e.title} · ${time} · ${statusLabel[status]}`;
    return (
      <button
        key={e.id}
        className="cal-item"
        data-status={status}
        title={label}
        aria-label={label}
        aria-pressed={preview?.id === e.id}
        aria-controls={preview?.id === e.id ? selectionId : undefined}
        onClick={() => selectEvent(e.id)}
      >
        <small>{time}</small>
        <span>{e.title}</span>
      </button>
    );
  };
  return (
    <section className="cal-grid">
      <div className="cal-tools cal-month-toolbar">
        <h2>{day.toLocaleString('en', { month: 'long', year: 'numeric' })}</h2>
        <button ref={todayButton} onClick={() => navigate(today)}>
          Today
        </button>
        <button aria-label="Previous period" onClick={() => shift(-1)}>
          <ChevronLeft size={16} />
        </button>
        <button aria-label="Next period" onClick={() => shift(1)}>
          <ChevronRight size={16} />
        </button>
        <div className="cal-view-picker">
          <MeetingOptionPicker
            compact
            label="Calendar view"
            icon={CalendarDays}
            options={calendarViews}
            value={mode}
            onChange={view}
          />
        </div>
      </div>
      {mode === 'Month' ? (
        <div key={base.toString()} className="cal-month">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <strong key={d}>{d}</strong>
          ))}
          {days.map((d) => {
            const dayEvents = buckets.get(d) ?? [];
            return (
              <div className="cal-day" key={d} data-out={d.slice(0, 7) !== selected.slice(0, 7)}>
                <button
                  className="cal-day-num"
                  data-today={d === today}
                  aria-current={d === today ? 'date' : undefined}
                  aria-label={'Schedule on ' + d}
                  onClick={() => onSlot(d, '09:00')}
                >
                  {Number(d.slice(-2))}
                </button>
                {dayEvents.slice(0, 2).map(meeting)}
                {dayEvents.length > 2 && (
                  <button
                    className="cal-day-more"
                    aria-label={`See all meetings on ${d}`}
                    onClick={() => {
                      navigate(d);
                      view('Day');
                    }}
                  >
                    +{dayEvents.length - 2} more
                  </button>
                )}
              </div>
            );
          })}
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
      {preview && previewStatus && (
        <div
          className="cal-selection"
          data-status={previewStatus}
          id={selectionId}
          ref={selectionRef}
        >
          <div className="cal-selection-info" role="status">
            <div className="cal-selection-title">
              <strong>{preview.title}</strong>
              <span className="cal-selection-status">{statusLabel[previewStatus]}</span>
            </div>
            <small>
              <time dateTime={new Date(preview.start).toISOString()}>
                {format(preview.start, zone)}
              </time>{' '}
              · {preview.minutes} min
            </small>
          </div>
          <div className="cal-selection-actions">
            <button
              type="button"
              className="cal-selection-details"
              onClick={() => onEvent(preview)}
            >
              Meeting details <ArrowRight size={14} aria-hidden="true" />
            </button>
            {preview.ended && (
              <button
                type="button"
                className="cal-selection-manage"
                disabled={removing}
                onClick={async ({ currentTarget }) => {
                  setRemoving(true);
                  try {
                    await onRemove(preview.id);
                    selectEvent((current) => (current === preview.id ? '' : current));
                    if (
                      document.activeElement === currentTarget ||
                      document.activeElement === document.body
                    ) {
                      todayButton.current?.focus({ preventScroll: true });
                    }
                    toast('Removed from your calendar.');
                  } catch (error) {
                    toast((error as Error).message);
                  } finally {
                    setRemoving(false);
                  }
                }}
              >
                Remove from calendar
              </button>
            )}
            {!preview.ended &&
              !preview.started &&
              preview.answer === 'organizer' &&
              preview.start > now && (
                <button
                  type="button"
                  className="cal-selection-manage cal-selection-cancel"
                  onClick={() => onEvent(preview, true)}
                >
                  Cancel meeting
                </button>
              )}
          </div>
          <button
            type="button"
            className="cal-selection-close"
            aria-label="Close meeting preview"
            onClick={() => {
              selectEvent('');
              const item = selectionRef.current
                ?.closest('section')
                ?.querySelector<HTMLElement>('.cal-item[aria-pressed="true"]');
              item?.focus({ preventScroll: true });
            }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
