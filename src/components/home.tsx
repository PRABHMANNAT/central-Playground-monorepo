'use client';
import { useState } from 'react';
import { Header } from './header';
import { Account } from './account';
import { MeetingForm } from './meeting-form';
import { History } from './history';
import { useSession } from '@/hooks/use-session';
export function Home() {
  const { person, setPerson, loading } = useSession();
  const [meetingsVersion, setMeetingsVersion] = useState(0);
  return (
    <div className="home-page">
      <Header showTheme={false} action={<Account person={person} onChange={setPerson} />} />
      <main id="main" className="home-main">
        <div className="home-heading">
          <h1>Meet with your team.</h1>
          <p>Start a video call, schedule one for later, or join with a link.</p>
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
