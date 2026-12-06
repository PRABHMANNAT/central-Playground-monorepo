'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Radio, Users, RefreshCw, ArrowUpRight, Activity, Clock3, Video } from 'lucide-react';
import { AdminMeetingEnd } from '@/app/admin/meetings/[id]/end-meeting';
import type { liveMeetingMonitor } from '@/lib/admin-insights';
import { duration } from '@/lib/format';
import styles from './admin-dashboard.module.css';

export function AdminMonitor({ compact = false }: { compact?: boolean }) {
  const [report, setReport] = useState<Awaited<ReturnType<typeof liveMeetingMonitor>> | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const refresh = () => setVersion((v) => v + 1);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    async function load() {
      setBusy(true);
      try {
        const res = await fetch('/api/admin/monitor', {
          cache: 'no-store',
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not load live meetings.');
        if (!controller.signal.aborted) {
          setReport(data);
          setError('');
        }
      } catch (failure) {
        if (!controller.signal.aborted) {
          setError(failure instanceof Error ? failure.message : 'Could not load live meetings.');
          setReport(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setBusy(false);
          timer = setTimeout(load, document.hidden ? 60000 : 15000);
        }
      }
    }
    void load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [version]);
  const meetings = report?.meetings ?? [];
  const visible = compact ? meetings.slice(0, 3) : meetings;
  const Heading = compact ? 'h2' : 'h1';
  return (
    <section className={styles.monitor} aria-label="Live meeting monitor">
      <div className={styles.monitorHead}>
        <Heading>
          <Radio size={19} aria-hidden="true" />
          Live meeting monitor
        </Heading>
        <div className={styles.monitorTools}>
          {report && (
            <time dateTime={new Date(report.updatedAt).toISOString()}>
              Updated{' '}
              {new Date(report.updatedAt).toLocaleTimeString(undefined, {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </time>
          )}
          <button
            type="button"
            aria-label="Refresh live meetings"
            title="Refresh live meetings"
            className={styles.refresh}
            disabled={busy}
            onClick={refresh}
          >
            <RefreshCw size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      {error ? (
        <p role="alert" className={styles.quiet}>
          {error}
        </p>
      ) : !report ? (
        <p role="status" className={styles.quiet}>
          Checking live meetings…
        </p>
      ) : (
        <>
          <dl className={styles.liveStats}>
            <div>
              <dt>Ongoing meetings</dt>
              <dd>{meetings.length}</dd>
              <Video size={18} aria-hidden="true" />
            </div>
            <div>
              <dt>Connected participants</dt>
              <dd>{meetings.reduce((total, r) => total + r.participants, 0)}</dd>
              <Users size={18} aria-hidden="true" />
            </div>
          </dl>
          {visible.length ? (
            <ul className={styles.rooms}>
              {visible.map((room) => (
                <li key={room.id}>
                  <div className={styles.roomName}>
                    <Link href={'/admin/meetings/' + room.id}>
                      {room.title}
                      <ArrowUpRight size={14} />
                    </Link>
                    <small>Hosted by {room.host}</small>
                  </div>
                  <div className={styles.roomMeta}>
                    <span>
                      <Users size={14} />
                      {room.participants}
                    </span>
                    <span>
                      <Clock3 size={14} />
                      {duration((report.updatedAt - room.startedAt) / 1000)}
                    </span>
                    <span title="Weakest connection reported in the past 75 seconds">
                      <Activity size={14} />
                      {room.quality ? 'Signal · ' + room.quality : 'Signal pending'}
                    </span>
                  </div>
                  <AdminMeetingEnd
                    id={room.id}
                    title={room.title}
                    disconnectPending={room.disconnectPending}
                    onEnded={refresh}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.monitorEmpty}>
              <Video size={18} aria-hidden="true" />
              No meetings are live right now.
            </div>
          )}
        </>
      )}
      <nav className={styles.links} aria-label="Live monitor shortcuts">
        {compact && (
          <Link href="/admin/live">
            Full monitor <ArrowUpRight size={14} />
          </Link>
        )}
        <Link href="/admin">
          All meetings <ArrowUpRight size={14} />
        </Link>
        {compact && (
          <Link href="/admin/users">
            Manage users <ArrowUpRight size={14} />
          </Link>
        )}
      </nav>
    </section>
  );
}
