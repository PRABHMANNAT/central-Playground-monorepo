'use client';
import { useState, type CSSProperties } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Video,
  Link2 as LinkIcon,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { request } from '@/lib/client';
import { parseMeetingLink, meetingPath, meetingInviteUrl } from '@/lib/meeting-links';
import { useToast } from './providers';
import { SchedulePicker } from './schedule-picker';
import { scheduledTimestamp } from '@/lib/schedule-date-time';
import type { Person } from '@/lib/types';
export function MeetingForm({
  person,
  onChange,
  onScheduled,
}: {
  person: Person | null;
  onChange: (p: Person) => void;
  onScheduled: () => void;
}) {
  const [mode, setMode] = useState<'start' | 'schedule' | 'join'>('start'),
    [busy, setBusy] = useState(false);
  const [scheduled, setScheduled] = useState<{
    id: string;
    title: string;
    at: number;
    url: string;
  } | null>(null);
  const [scheduleError, setScheduleError] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [title, setTitle] = useState('Team meeting');
  const [link, setLink] = useState('');
  const [zone, setZone] = useState('');
  const router = useRouter(),
    toast = useToast();
  const quickSchedule = mode === 'schedule' && !!person?.account;
  return (
    <section className="launch-card" id="start">
      <div
        className="launch-tabs"
        role="group"
        aria-label="Meeting action"
        style={
          {
            '--selected-index': mode === 'start' ? 0 : mode === 'schedule' ? 1 : 2,
          } as CSSProperties
        }
      >
        <button
          type="button"
          disabled={busy}
          aria-pressed={mode === 'start'}
          onClick={() => {
            setMode('start');
            setScheduled(null);
            setScheduleError('');
          }}
        >
          <Video size={20} strokeWidth={1.7} aria-hidden="true" /> New meeting
        </button>
        <button
          type="button"
          disabled={busy}
          aria-pressed={mode === 'schedule'}
          onClick={() => {
            setMode('schedule');
            setScheduleError('');
            setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
          }}
        >
          <CalendarClock size={20} strokeWidth={1.7} aria-hidden="true" /> Schedule
        </button>
        <button
          type="button"
          disabled={busy}
          aria-pressed={mode === 'join'}
          onClick={() => {
            setMode('join');
            setScheduled(null);
            setScheduleError('');
          }}
        >
          <LinkIcon size={20} strokeWidth={1.7} aria-hidden="true" /> Join with link
        </button>
      </div>
      {scheduled && mode === 'schedule' ? (
        <div className="stack schedule-confirmation">
          <div className="schedule-result" role="status">
            <span className="schedule-result-icon">
              <Check size={19} strokeWidth={2.3} aria-hidden="true" />
            </span>
            <div>
              <h2>Meeting scheduled</h2>
              <p>{scheduled.title}</p>
              <small>
                <time dateTime={new Date(scheduled.at).toISOString()}>
                  {new Date(scheduled.at).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </time>
                {' · '}
                {zone}
              </small>
            </div>
          </div>
          <label>
            Invite link
            <input value={scheduled.url} readOnly onFocus={(event) => event.target.select()} />
          </label>
          <button
            className="button primary full"
            onClick={() =>
              navigator.clipboard
                .writeText(scheduled.url)
                .then(() => toast('Meeting link copied.'))
                .catch(() => toast('Select and copy the invite link above.'))
            }
          >
            <LinkIcon size={16} /> Copy invite link
          </button>
          <div className="schedule-followups">
            <Link className="button schedule-open" href={meetingPath(scheduled.id)}>
              Open meeting <ArrowRight size={15} aria-hidden="true" />
            </Link>
            {person?.account && (
              <Link className="button secondary" href={'/?event=' + scheduled.id + '#calendar'}>
                Meeting details
              </Link>
            )}
          </div>
          <button className="button schedule-reset" onClick={() => setScheduled(null)}>
            Schedule another meeting
          </button>
          <p className="muted">
            Share this link with your guests. You can join early to check your devices.
          </p>
        </div>
      ) : (
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const f = new FormData(e.currentTarget);
            setScheduleError('');
            const scheduledAt =
              mode === 'schedule' ? scheduledTimestamp(scheduleDate, scheduleTime) : undefined;
            if (mode === 'schedule' && (!scheduleDate || !scheduleTime)) {
              setScheduleError('Choose a date and time for your meeting.');
              e.currentTarget
                .querySelectorAll<HTMLButtonElement>('[aria-haspopup="dialog"]')
                [scheduleDate ? 1 : 0]?.focus();
              return;
            }
            if (scheduledAt === null) {
              setScheduleError(
                'That local time is not available on this date. Choose another time.',
              );
              return;
            }
            if (
              scheduledAt !== undefined &&
              (!Number.isFinite(scheduledAt) || scheduledAt <= Date.now())
            ) {
              setScheduleError('Choose a future date and time.');
              return;
            }
            setBusy(true);
            try {
              if (!quickSchedule) {
                const { person: p } = await request<{ person: Person }>('/api/session', {
                  name: f.get('name'),
                });
                onChange(p);
              }
              if (mode !== 'join') {
                const { id } = await request<{ id: string }>('/api/meetings', {
                  title: f.get('title'),
                  lobby: true,
                  scheduledAt,
                });
                if (scheduledAt !== undefined) {
                  setScheduled({
                    id,
                    title: String(f.get('title')),
                    at: scheduledAt,
                    url: meetingInviteUrl(id, location.origin),
                  });
                  onScheduled();
                } else router.push(meetingPath(id));
              } else {
                const id = parseMeetingLink(String(f.get('link')));
                if (!id) throw new Error('Paste a valid meeting link or code.');
                router.push(meetingPath(id));
              }
            } catch (e) {
              toast((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {!quickSchedule && (
            <label>
              Your name
              <span className="launch-field-control">
                <UserRound size={18} aria-hidden="true" />
                <input
                  name="name"
                  placeholder="Enter your name"
                  defaultValue={person?.name}
                  key={person?.id}
                  required
                  maxLength={60}
                  autoComplete="name"
                />
              </span>
            </label>
          )}
          {mode !== 'join' ? (
            <label key="title">
              Meeting name
              <span className="launch-field-control">
                <Video size={18} aria-hidden="true" />
                <input
                  name="title"
                  placeholder="e.g. Design review"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  maxLength={100}
                />
              </span>
            </label>
          ) : (
            <label key="link">
              Meeting link or code
              <span className="launch-field-control">
                <LinkIcon size={18} aria-hidden="true" />
                <input
                  name="link"
                  value={link}
                  onChange={(event) => setLink(event.target.value)}
                  placeholder="Paste your invite link"
                  required
                  autoComplete="off"
                />
              </span>
            </label>
          )}
          {mode === 'schedule' && (
            <div className="stack schedule-fields">
              <SchedulePicker
                date={scheduleDate}
                time={scheduleTime}
                zone={zone}
                invalid={!!scheduleError}
                onDateChange={(value) => {
                  setScheduleDate(value);
                  setScheduleError('');
                }}
                onTimeChange={(value) => {
                  setScheduleTime(value);
                  setScheduleError('');
                }}
              />
              <p id="schedule-zone" className="muted">
                Your time zone: {zone}. Guests see the time in their own time zone.
              </p>
              {scheduleError && (
                <p id="schedule-error" className="error-message" role="alert">
                  {scheduleError}
                </p>
              )}
            </div>
          )}
          <button className="button primary full" disabled={busy}>
            {busy
              ? 'Please wait…'
              : mode === 'start'
                ? 'Start meeting'
                : mode === 'schedule'
                  ? 'Schedule meeting'
                  : 'Join meeting'}
            <ArrowRight size={18} />
          </button>
          <div className="form-footnote">
            <ShieldCheck size={14} />
            <span>
              {mode !== 'join'
                ? 'Waiting room is on by default.'
                : 'Check your camera on the next screen.'}
            </span>
          </div>
        </form>
      )}
    </section>
  );
}
