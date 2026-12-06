'use client';
import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CalendarPlus,
  Clock,
  FileText,
  History as HistoryIcon,
  NotebookText,
  Link2,
  Video,
  Users,
  UserRound,
  ChevronDown,
} from 'lucide-react';
import { useMeetingHistory } from '@/hooks/use-meeting-history';
import type { MeetingSummary } from '@/lib/meeting-history-types';
import { duration } from '@/lib/format';
import { meetingPath, meetingInviteUrl } from '@/lib/meeting-links';
import { useToast } from './providers';
export function MeetingRows({
  items,
  detailed = false,
  personId,
}: {
  items: MeetingSummary[];
  detailed?: boolean;
  personId?: string;
}) {
  const toast = useToast();
  const RecapIcon = detailed ? FileText : NotebookText;
  return (
    <div className="history-list">
      {items.map((item) => {
        const upcoming = !item.ended && Number(item.scheduledAt) > Date.now();
        const date = Number(item.scheduledAt ?? item.startedAt ?? item.created);
        const length =
          item.ended && item.startedAt && item.endedAt && item.endedAt >= item.startedAt
            ? duration((item.endedAt - item.startedAt) / 1000)
            : null;
        return (
          <article
            className="history-row"
            data-kind={item.ended ? 'ended' : upcoming ? 'scheduled' : 'ready'}
            key={item.id}
          >
            <span className="history-icon" aria-hidden="true">
              {item.ended ? (
                <RecapIcon size={20} />
              ) : upcoming ? (
                <CalendarClock size={20} />
              ) : (
                <Video size={20} />
              )}
            </span>
            <div className="history-info">
              <h3>{item.title}</h3>
              <p>
                <time dateTime={new Date(date).toISOString()}>
                  {new Date(date).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    ...(item.scheduledAt || detailed
                      ? {
                          year: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          timeZoneName: 'short',
                        }
                      : {}),
                  })}
                </time>
                <span className="history-state">
                  {item.ended ? 'Ended' : upcoming ? 'Scheduled' : 'Available to join'}
                </span>
              </p>
              {detailed && (
                <div className="history-details">
                  <span>
                    <UserRound size={13} aria-hidden="true" />
                    Hosted by {item.host === personId ? 'you' : item.hostName}
                  </span>
                  <span title="People admitted to this meeting">
                    <Users size={13} aria-hidden="true" />
                    {item.participantCount}{' '}
                    {item.participantCount === 1 ? 'participant' : 'participants'}
                  </span>
                  {length && (
                    <span>
                      <Clock size={13} aria-hidden="true" />
                      {length}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="history-actions">
              {detailed && (
                <Link
                  className="icon-button"
                  aria-label={'Schedule a follow-up to ' + item.title}
                  title="Schedule a follow-up"
                  href={'/?new=1&title=' + encodeURIComponent(item.title) + '#calendar'}
                >
                  <CalendarPlus size={17} aria-hidden="true" />
                </Link>
              )}
              {upcoming ? (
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
                  <Link2 size={17} aria-hidden="true" />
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
        );
      })}
    </div>
  );
}
export function History({
  personId,
  sessionLoading = false,
  version = 0,
  recentOnly = false,
}: {
  personId?: string;
  sessionLoading?: boolean;
  version?: number;
  recentOnly?: boolean;
}) {
  const { data, loading, error, retry } = useMeetingHistory(personId, {
    limit: 4,
    version,
    status: recentOnly ? 'recent' : 'all',
  });
  const items = data?.meetings.slice(0, 4) ?? [];
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();
  const [now, setNow] = useState(0);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const upcoming = recentOnly
    ? []
    : items.filter((item) => !item.ended && Number(item.scheduledAt) > now);
  const recent = recentOnly
    ? items
    : items.filter((item) => item.ended || !item.scheduledAt || Number(item.scheduledAt) <= now);
  return (
    <section className="history-section" id="recent" aria-labelledby="recent-heading">
      <div className="history-heading">
        <h2 id="recent-heading">
          <span className="history-desktop-title">
            {upcoming.length ? (
              <CalendarClock size={19} aria-hidden="true" />
            ) : (
              <HistoryIcon size={19} strokeWidth={1.7} aria-hidden="true" />
            )}
            {upcoming.length ? 'Upcoming meetings' : 'Meeting history'}
          </span>
          <button
            type="button"
            className="history-mobile-toggle"
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => setExpanded(!expanded)}
          >
            {upcoming.length ? (
              <CalendarClock size={18} aria-hidden="true" />
            ) : (
              <HistoryIcon size={18} strokeWidth={1.7} aria-hidden="true" />
            )}
            {upcoming.length ? 'Upcoming meetings' : 'Meeting history'}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </h2>
        <Link className="history-view-all" href="/meetings" aria-label="View all meetings">
          View all
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </div>
      <div className="history-preview-body" id={contentId} data-expanded={expanded}>
        {sessionLoading || loading ? (
          <p className="history-empty" role="status">
            Loading meetings…
          </p>
        ) : error ? (
          <div className="history-empty">
            <p role="alert">{error}</p>
            <button className="button secondary small" onClick={retry}>
              Try again
            </button>
          </div>
        ) : items.length ? (
          <>
            {upcoming.length > 0 && <MeetingRows items={upcoming} />}
            {upcoming.length > 0 && recent.length > 0 && (
              <h2 className="history-recent-heading">
                <HistoryIcon size={19} strokeWidth={1.7} aria-hidden="true" />
                Meeting history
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
      </div>
    </section>
  );
}
