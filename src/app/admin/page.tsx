import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import { adminMeetings, adminPageNumber, adminViewer } from '@/lib/admin';
import { googleConfig } from '@/lib/google-auth';
import { query } from '@/lib/db';
import { AdminSignIn, AdminSignOut } from './admin-session';
import { AdminPagination, AdminTime, adminTimeZone } from './report-ui';
import styles from './admin.module.css';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [person, params] = await Promise.all([adminViewer(), searchParams]);
  const googleStatus = typeof params.google === 'string' ? params.google : undefined;
  const googleEnabled = !!googleConfig();
  if (!person?.admin) {
    return (
      <AdminSignIn
        signedIn={!!person?.account}
        googleEnabled={googleEnabled}
        googleStatus={googleStatus}
      />
    );
  }
  const filter = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const page = adminPageNumber(params.page);
  const [{ meetings, more }, googleLinks] = await Promise.all([
    adminMeetings(filter, page),
    googleEnabled ? query('SELECT 1 FROM meet_google_identities WHERE person=$1', [person.id]) : [],
  ]);

  return (
    <>
      <div className={styles.heading}>
        <div>
          <h1>Meeting activity</h1>
          <p>
            Open a meeting to review attendance and link activity. Times are shown in{' '}
            {adminTimeZone}.
          </p>
        </div>
        <AdminSignOut
          googleEnabled={googleEnabled}
          googleLinked={!!googleLinks.length}
          googleStatus={googleStatus}
        />
      </div>
      <form action="/admin" className={styles.search}>
        <label>
          Search meetings
          <input
            name="q"
            defaultValue={filter}
            placeholder="Title, host, or attendee"
            maxLength={100}
          />
        </label>
        <button className="button primary">
          <Search size={16} aria-hidden="true" /> Search
        </button>
        {filter && (
          <Link href="/admin" className="button secondary">
            Clear
          </Link>
        )}
      </form>
      {meetings.length ? (
        <div className={styles.tableArea} role="region" tabIndex={0} aria-label="Meetings">
          <table>
            <thead>
              <tr>
                <th>Meeting</th>
                <th>Host</th>
                <th>Created</th>
                <th>Attendees</th>
                <th>Link opens</th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((meeting) => (
                <tr key={meeting.id}>
                  <th scope="row">
                    <Link className={styles.meetingLink} href={'/admin/meetings/' + meeting.id}>
                      {meeting.title} <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                    <span className={styles.secondary}>
                      {meeting.ended
                        ? 'Ended'
                        : meeting.connectedAt
                          ? 'Started'
                          : 'Awaiting attendance'}
                    </span>
                  </th>
                  <td>{meeting.hostName}</td>
                  <td>
                    <AdminTime value={meeting.created} />
                  </td>
                  <td>{meeting.attendees}</td>
                  <td>{meeting.openings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.empty}>
          {filter ? 'No meetings match this search.' : 'No meetings on this page.'}
        </p>
      )}
      <AdminPagination
        page={page}
        more={more}
        label="Meeting pages"
        href={(next) => '/admin?' + new URLSearchParams({ q: filter, page: String(next) })}
      />
    </>
  );
}
