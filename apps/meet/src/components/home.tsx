'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowUpRight } from 'lucide-react';
import { AdminHome } from './admin-home';
import styles from './admin-dashboard.module.css';
import { Header } from './header';
import { Account } from './account';
import { MeetingForm, type MeetingAction } from './meeting-form';
import { History } from './history';
import { useSession } from '@/hooks/use-session';
import { useHomeSchedule } from '@/hooks/use-home-schedule';
import { ScheduleNotifications } from './calendar/notifications';
export function Home({
  panel,
  view,
  compose,
  eventId,
  initialTitle,
}: {
  panel: 'calendar' | 'history' | 'monitor';
  view: string;
  compose: boolean;
  eventId: string;
  initialTitle: string;
}) {
  const { person, setPerson, loading } = useSession();
  const [meetingsVersion, setMeetingsVersion] = useState(0);
  const [inbox, setInbox] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [meetingMode, setMeetingMode] = useState<MeetingAction>('start');
  const schedule = useHomeSchedule(
    person?.account ? person.id : undefined,
    inbox || inspecting || view === 'invitations',
  );
  const history = (
    <History
      personId={person?.id}
      sessionLoading={loading}
      version={meetingsVersion}
      recentOnly={!!person?.account}
    />
  );
  return (
    <div className="home-page">
      <Header
        showTheme={false}
        action={
          <>
            {person?.admin && (
              <Link className={styles.entry} href="/admin/analytics" aria-label="Admin workspace">
                <ShieldCheck size={17} strokeWidth={1.9} aria-hidden="true" />
                <span>Admin workspace</span>
                <ArrowUpRight className={styles.entryArrow} size={14} aria-hidden="true" />
              </Link>
            )}
            {person?.account && (
              <ScheduleNotifications
                key={person.id}
                {...schedule}
                open={inbox}
                setOpen={setInbox}
              />
            )}
            <Account
              person={person}
              onChange={setPerson}
              dialogState={[accountOpen, setAccountOpen]}
            />
          </>
        }
      />
      <main id="main" className="home-main">
        <div className="meetings-workspace">
          <div className="home-heading">
            <h1>Meet with your team.</h1>
          </div>
          <MeetingForm
            mode={meetingMode}
            setMode={setMeetingMode}
            person={person}
            onChange={setPerson}
            onSignIn={() => setAccountOpen(true)}
            onScheduled={() => {
              setMeetingsVersion((value) => value + 1);
              window.dispatchEvent(new Event('calendar-updated'));
            }}
          />
          <AdminHome
            key={person?.id ?? 'guest'}
            admin={!!person?.admin}
            panel={panel}
            view={view}
            person={person}
            loading={loading}
            compose={compose}
            eventId={eventId}
            initialTitle={initialTitle}
            schedule={schedule}
            setInspecting={setInspecting}
            onSignIn={() => setAccountOpen(true)}
            onBookingLink={() => setMeetingMode('invite')}
          >
            {history}
          </AdminHome>
        </div>
      </main>
    </div>
  );
}
