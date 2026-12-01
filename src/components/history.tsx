'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Clock,
  NotebookText,
  Link2,
  Video,
} from 'lucide-react';
import { request } from '@/lib/client';
import { meetingPath, meetingInviteUrl } from '@/lib/meeting-links';
import { useToast } from './providers';
type Recent = {
  id: string;
  title: string;
  created: number;
  ended: boolean;
  scheduledAt?: number | null;
};
function MeetingRows({ items }: { items: Recent[] }) {
  const toast = useToast();
  return (
    <div className="history-list">
      {items.slice(0, 6).map((item) => (
        <article
          className="history-row"
          data-kind={item.ended ? 'ended' : item.scheduledAt ? 'scheduled' : 'ready'}
          key={item.id}
        >
          <span className="history-icon" aria-hidden="true">
            {item.ended ? (
              <NotebookText size={20} />
            ) : item.scheduledAt ? (
              <CalendarClock size={20} />
            ) : (
              <Video size={20} />
            )}
          </span>
          <div className="history-info">
            <h3>{item.title}</h3>
            <p>
              <time dateTime={new Date(Number(item.scheduledAt ?? item.created)).toISOString()}>
                {new Date(Number(item.scheduledAt ?? item.created)).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  ...(item.scheduledAt
                    ? { year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }
                    : {}),
                })}
              </time>
              <span>·</span>
              {item.ended ? 'Ended' : item.scheduledAt ? 'Scheduled' : 'Available to join'}
            </p>
          </div>
          <div className="history-actions">
            {item.scheduledAt && !item.ended ? (
              <button
                className="icon-button"
                aria-label={`Copy invite link for ${item.title}`}
                title="Copy invite link"
                onClick={() =>
                  navigator.clipboard
                    .writeText(meetingInviteUrl(item.id, location.origin))
                    .then(() => toast('Meeting link copied.'))
                    .catch(() => toast('Open the meeting to copy its invite link.'))
                }
              >
                <Link2 size={16} />
              </button>
            ) : null}
            <Link
              className="history-action"
              aria-label={`${item.ended ? 'View recap for' : 'Join'} ${item.title}`}
              href={meetingPath(item.id, item.ended)}
            >
              <span>{item.ended ? 'View recap' : 'Join'}</span>
              {item.ended ? (
                <ArrowUpRight size={15} aria-hidden="true" />
              ) : (
                <ArrowRight size={15} aria-hidden="true" />
              )}
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
export function History({
  personId,
  sessionLoading = false,
  version = 0,
}: {
  personId?: string;
  sessionLoading?: boolean;
  version?: number;
}) {
  const [items, setItems] = useState<Recent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    setItems([]);
    setError('');
    if (!personId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    request<{ meetings: Recent[] }>('/api/meetings')
      .then((r) => {
        if (active) setItems(r.meetings);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [personId, attempt, version]);
  const upcoming = items.filter((item) => !item.ended && Number(item.scheduledAt) > now);
  const recent = items.filter(
    (item) => item.ended || !item.scheduledAt || Number(item.scheduledAt) <= now,
  );
  return (
    <section className="history-section" id="recent" aria-labelledby="recent-heading">
      <h2 id="recent-heading">
        {upcoming.length ? (
          <CalendarClock size={19} aria-hidden="true" />
        ) : (
          <Clock size={19} aria-hidden="true" />
        )}
        {upcoming.length ? 'Upcoming meetings' : 'Recent meetings'}
      </h2>
      {sessionLoading || loading ? (
        <p className="history-empty" role="status">
          Loading meetings…
        </p>
      ) : error ? (
        <div className="history-empty">
          <p role="alert">{error}</p>
          <button className="button secondary small" onClick={() => setAttempt((v) => v + 1)}>
            Try again
          </button>
        </div>
      ) : items.length ? (
        <>
          {upcoming.length > 0 && <MeetingRows items={upcoming} />}
          {upcoming.length > 0 && recent.length > 0 && (
            <h2 className="history-recent-heading">
              <Clock size={19} aria-hidden="true" />
              Recent meetings
            </h2>
          )}
          {recent.length > 0 && <MeetingRows items={recent} />}
        </>
      ) : (
        <div className="history-empty">
          <span className="history-empty-icon" aria-hidden="true">
            <Video size={25} strokeWidth={1.7} />
            <span className="history-empty-badge">
              <Clock size={12} strokeWidth={2} />
            </span>
          </span>
          <div>
            <h3>No meetings yet</h3>
            <p>Start, schedule or join a meeting to see it here.</p>
          </div>
        </div>
      )}
      {!personId && !sessionLoading && (
        <p className="history-note">Sign in to keep your meeting history across devices.</p>
      )}
    </section>
  );
}
