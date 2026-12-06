'use client';
import { useRouter } from 'next/navigation';
import { History, Radio, CalendarDays, CalendarClock, Inbox } from 'lucide-react';
import type { Person } from '@/lib/types';
import type { useHomeSchedule } from '@/hooks/use-home-schedule';
import { AdminMonitor } from './admin-monitor';
import styles from './admin-dashboard.module.css';
import { ScheduleWorkspace } from './calendar/workspace';
export function AdminHome({
  children,
  admin,
  panel,
  view,
  person,
  loading,
  compose,
  initialTitle,
  eventId,
  schedule,
  setInspecting,
}: {
  children: React.ReactNode;
  admin: boolean;
  panel: 'calendar' | 'history' | 'monitor';
  view: string;
  person: Person | null;
  loading: boolean;
  compose: boolean;
  initialTitle: string;
  eventId: string;
  schedule: ReturnType<typeof useHomeSchedule>;
  setInspecting: (inspecting: boolean) => void;
}) {
  const router = useRouter();
  const active =
    panel === 'history' || (panel === 'monitor' && admin)
      ? panel
      : person?.account && (view === 'upcoming' || view === 'invitations' || view === 'booking')
        ? view
        : 'calendar';
  const setPanel = (next: Exclude<typeof active, 'booking'>) => {
    if (next === active) return;
    const params = next === 'history' || next === 'monitor' ? 'panel' : 'view';
    router.push(next === 'calendar' ? '/' : `/?${params}=${next}`, { scroll: false });
  };
  return (
    <div className={styles.homePanel}>
      <div className={styles.switcher} role="group" aria-label="Meeting views">
        <button aria-pressed={active === 'calendar'} onClick={() => setPanel('calendar')}>
          <CalendarDays size={16} />
          Calendar
        </button>
        <button aria-pressed={active === 'history'} onClick={() => setPanel('history')}>
          <History size={16} />
          Meeting history
        </button>
        {person?.account && (
          <>
            <button aria-pressed={active === 'upcoming'} onClick={() => setPanel('upcoming')}>
              <CalendarClock size={16} />
              Upcoming
            </button>
            <button
              className={styles.invitationTab}
              aria-pressed={active === 'invitations'}
              onClick={() => setPanel('invitations')}
            >
              <Inbox size={16} />
              Invitations
            </button>
          </>
        )}
        {admin && (
          <button aria-pressed={active === 'monitor'} onClick={() => setPanel('monitor')}>
            <Radio size={16} />
            Live monitor
          </button>
        )}
      </div>
      <div className={styles.workspaceBody}>
        {active === 'history' ? (
          children
        ) : active === 'monitor' ? (
          <AdminMonitor compact />
        ) : (
          <ScheduleWorkspace
            key={JSON.stringify([compose, eventId, initialTitle])}
            view={active}
            person={person}
            loading={loading}
            compose={compose}
            eventId={eventId}
            initialTitle={initialTitle}
            schedule={schedule}
            setInspecting={setInspecting}
          />
        )}
      </div>
    </div>
  );
}
