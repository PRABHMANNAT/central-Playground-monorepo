'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CalendarClock, Clock3, Plus, Search, X } from 'lucide-react';
import { Header } from './header';
import { Account } from './account';
import { MeetingRows } from './history';
import { useSession } from '@/hooks/use-session';
import { useMeetingHistory } from '@/hooks/use-meeting-history';
import type { MeetingHistoryStatus } from '@/lib/meeting-history-types';

const filters: { id: MeetingHistoryStatus; label: string }[] = [
  { id: 'all', label: 'All meetings' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'available', label: 'Available' },
  { id: 'ended', label: 'Ended' },
];

export function Meetings({ googleEnabled }: { googleEnabled: boolean }) {
  const { person, setPerson, loading: sessionLoading } = useSession();
  const [status, setStatus] = useState<MeetingHistoryStatus>('all');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const results = useRef<HTMLParagraphElement>(null);
  const focusResults = useRef(false);
  useEffect(() => {
    const timeout = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timeout);
  }, [search]);
  const { data, loading, error, retry } = useMeetingHistory(person?.id, {
    page,
    limit: 20,
    status,
    q: query,
  });
  const busy = sessionLoading || loading || search.trim() !== query;
  const currentPage = data?.page ?? 1;
  const total = data?.total ?? 0;
  useEffect(() => {
    if (!busy && focusResults.current) {
      focusResults.current = false;
      results.current?.focus();
    }
  }, [busy, data]);
  function changePage(next: number) {
    focusResults.current = true;
    setPage(next);
  }
  return (
    <div className="home-page meetings-page">
      <Header
        showTheme={false}
        action={
          <Account
            person={person}
            googleEnabled={googleEnabled}
            onChange={(next) => {
              setPage(1);
              setPerson(next);
            }}
          />
        }
      />
      <main id="main" className="home-main meetings-main">
        <header className="meetings-page-heading">
          <nav className="meetings-page-nav" aria-label="Meetings navigation">
            <Link className="meetings-back" href="/">
              <ArrowLeft size={16} aria-hidden="true" />
              Back to home
            </Link>
            <Link className="meetings-create" href="/#start">
              <Plus size={16} aria-hidden="true" />
              New meeting
            </Link>
          </nav>
          <div className="meetings-page-intro">
            <h1>Your meetings.</h1>
            <p>Browse the meetings you’ve started or joined.</p>
          </div>
        </header>
        <section className="history-section meetings-history" aria-label="Meeting history">
          <div className="meetings-controls">
            <div className="meetings-filter" role="group" aria-label="Filter meetings">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  aria-label={filter.label}
                  aria-pressed={status === filter.id}
                  onClick={() => {
                    setStatus(filter.id);
                    setPage(1);
                  }}
                >
                  <span>
                    {filter.id === 'all' ? (
                      <>
                        All<span className="meetings-filter-label-suffix"> meetings</span>
                      </>
                    ) : (
                      filter.label
                    )}
                  </span>
                  {data && (
                    <span className="meetings-filter-count" aria-hidden="true">
                      {data.counts[filter.id]}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <label className="meetings-search">
              <Search size={17} aria-hidden="true" />
              <input
                type="search"
                aria-label="Search meetings"
                placeholder="Search meetings"
                maxLength={100}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && (
                <button type="button" aria-label="Clear search" onClick={() => setSearch('')}>
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </label>
          </div>
          {busy ? (
            <p className="meetings-results" role="status" ref={results} tabIndex={-1}>
              Loading meetings…
            </p>
          ) : (
            <p className="meetings-results" role="status" ref={results} tabIndex={-1}>
              {total
                ? `Showing ${(currentPage - 1) * 20 + 1}–${Math.min(currentPage * 20, total)} of ${total} ${total === 1 ? 'meeting' : 'meetings'}`
                : 'No meetings to display'}
            </p>
          )}
          {busy ? (
            <div className="meetings-loading" aria-hidden="true">
              {[0, 1, 2].map((index) => (
                <div key={index} />
              ))}
            </div>
          ) : error ? (
            <div className="meetings-empty">
              <p role="alert">{error}</p>
              <button className="meetings-create" onClick={retry}>
                Try again
              </button>
            </div>
          ) : data?.meetings.length ? (
            <MeetingRows items={data.meetings} detailed personId={person?.id} />
          ) : (
            <div className="meetings-empty">
              <span className="meetings-empty-icon" aria-hidden="true">
                {status === 'upcoming' ? <CalendarClock size={27} /> : <Clock3 size={27} />}
              </span>
              <h2>
                {query
                  ? 'No matching meetings'
                  : status !== 'all'
                    ? `No ${status} meetings`
                    : 'Your meeting history starts here'}
              </h2>
              <p>
                {query
                  ? 'Try another meeting name or clear your search.'
                  : status !== 'all'
                    ? 'Choose another filter to see your other meetings.'
                    : 'Start or join a meeting to see it here. Sign in to keep your history across devices.'}
              </p>
              {query || status !== 'all' ? (
                <button
                  className="meetings-create"
                  onClick={() => {
                    setSearch('');
                    setStatus('all');
                    setPage(1);
                  }}
                >
                  Show all meetings
                </button>
              ) : (
                <Link className="meetings-create" href="/#start">
                  Start a meeting
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
            </div>
          )}
          {!busy && !error && data && data.pages > 1 && (
            <nav className="meetings-pagination" aria-label="Meeting history pages">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => changePage(currentPage - 1)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                Previous
              </button>
              <span>
                Page {currentPage} of {data.pages}
              </span>
              <button
                type="button"
                disabled={currentPage >= data.pages}
                onClick={() => changePage(currentPage + 1)}
              >
                Next
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </nav>
          )}
        </section>
      </main>
    </div>
  );
}
