'use client';
import { useState } from 'react';
import { Header } from './header';
import { Account } from './account';
import { MeetingForm } from './meeting-form';
import { History } from './history';
import { useSession } from '@/hooks/use-session';
export function Home({ googleEnabled }: { googleEnabled: boolean }) {
  const { person, setPerson, loading } = useSession();
  const [meetingsVersion, setMeetingsVersion] = useState(0);
  return (
    <div className="home-page">
      <Header
        showTheme={false}
        action={<Account person={person} onChange={setPerson} googleEnabled={googleEnabled} />}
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
          <History personId={person?.id} sessionLoading={loading} version={meetingsVersion} />
        </div>
      </main>
    </div>
  );
}
