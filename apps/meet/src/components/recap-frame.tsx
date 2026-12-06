import { ArrowLeft, CalendarDays } from 'lucide-react';
import { Header } from './header';
import { PreparingRecap } from './meeting-transition';

export function RecapHeader({ date }: { date?: Date }) {
  return (
    <Header
      showTheme={false}
      showMeetings={false}
      action={
        date && (
          <time className="recap-header-date" dateTime={date.toISOString()}>
            {date.toLocaleDateString(undefined, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            })}
          </time>
        )
      }
    />
  );
}

export function RecapTopbar({ date }: { date?: Date }) {
  return (
    <div className="recap-topbar">
      <a href="/meetings" className="recap-back">
        <ArrowLeft size={16} aria-hidden="true" /> Back to meetings
      </a>
      {date && (
        <span className="recap-date" aria-label="Current date">
          <CalendarDays size={17} aria-hidden="true" />
          <span>
            <small>Today</small>
            <time dateTime={date.toISOString()}>
              {date.toLocaleDateString(undefined, {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </time>
          </span>
        </span>
      )}
    </div>
  );
}

export function RecapLoadingScreen() {
  return (
    <div className="meeting-entry recap-page">
      <RecapHeader />
      <main className="recap" id="main">
        <RecapTopbar />
        <PreparingRecap />
      </main>
    </div>
  );
}
