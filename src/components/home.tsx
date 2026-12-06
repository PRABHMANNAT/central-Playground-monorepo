'use client';
import { useState } from 'react';
import Link from 'next/link';
import { PanelsTopLeft, ArrowUpRight } from 'lucide-react';
import { AdminHome } from './admin-home';
import styles from './admin-dashboard.module.css';
import { Header } from './header';
import { Account } from './account';
import { MeetingForm } from './meeting-form';
import { History } from './history';
import { useSession } from '@/hooks/use-session';
export function Home() {
  const { person, setPerson, loading } = useSession();
  const [meetingsVersion, setMeetingsVersion] = useState(0);
  const history = (
    <History personId={person?.id} sessionLoading={loading} version={meetingsVersion} />
  );
  return (
    <div className="home-page">
      <Header
        showTheme={false}
        action={
          <>
            {person?.admin && (
              <Link className={styles.entry} href="/admin/analytics" aria-label="Admin workspace">
                <PanelsTopLeft size={16} />
                <span>Admin workspace</span>
                <ArrowUpRight className={styles.entryArrow} size={14} aria-hidden="true" />
              </Link>
            )}
            <Account person={person} onChange={setPerson} />
          </>
        }
      />
      <main id="main" className="home-main">
        <div className="home-heading">
          <h1>Meet with your team.</h1>
        </div>
        <div className="meetings-workspace">
          <MeetingForm
            person={person}
            onChange={setPerson}
            onScheduled={() => setMeetingsVersion((value) => value + 1)}
          />
          <AdminHome
            key={person?.id ?? 'guest'}
            admin={!!person?.admin}
            account={!!person?.account}
          >
            {history}
          </AdminHome>
        </div>
      </main>
    </div>
  );
}
