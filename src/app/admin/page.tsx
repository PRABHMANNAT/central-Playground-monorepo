import Link from 'next/link';
import { ArrowUpRight, Check, Search, Video } from 'lucide-react';
import { AdminMeetingEnd } from './meetings/[id]/end-meeting';
import { adminMeetings, adminPageNumber, adminViewer } from '@/lib/admin';
import { AdminSignIn, AdminSignOut } from './admin-session';
import { AdminPagination, AdminTime, adminTimeZone } from './report-ui';
import styles from './admin.module.css';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const person = await adminViewer();
  if (!person?.admin) return <AdminSignIn signedIn={!!person?.account} />;
  const params = await searchParams;
  const filter = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const page = adminPageNumber(params.page);
  const { meetings, more } = await adminMeetings(filter, page);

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
        <AdminSignOut />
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
        <div
          className={styles.tableArea + ' ' + styles.meetingActivity}
          role="region"
          tabIndex={0}
          aria-label="Meetings"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Meeting</th>
                <th scope="col">Host</th>
                <th scope="col">Created</th>
                <th scope="col" className={styles.countCell}>
                  Attendees
                </th>
                <th scope="col" className={styles.countCell}>
                  Link opens
                </th>
                <th scope="col" className={styles.controlCell}>
                  Meeting control
                </th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((meeting) => (
                <tr key={meeting.id}>
                  <th scope="row">
                    <div className={styles.meetingIdentity}>
                      <Video size={35} className={styles.meetingIcon} aria-hidden="true" />
                      <div>
                        <Link className={styles.meetingLink} href={'/admin/meetings/' + meeting.id}>
                          {meeting.title} <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                        {!meeting.ended && (
                          <span className={styles.meetingStatus} data-live={!!meeting.connectedAt}>
                            {meeting.connectedAt ? 'Started' : 'Awaiting attendance'}
                          </span>
                        )}
                      </div>
                    </div>
                  </th>
                  <td>{meeting.hostName}</td>
                  <td>
                    <AdminTime value={meeting.created} />
                  </td>
                  <td className={styles.countCell}>{meeting.attendees}</td>
                  <td className={styles.countCell}>{meeting.openings}</td>
                  <td className={styles.controlCell}>
                    {meeting.ended && !meeting.disconnectPending ? (
                      <button type="button" className={styles.ended} disabled>
                        <Check size={16} aria-hidden="true" /> Ended
                      </button>
                    ) : (
                      <AdminMeetingEnd
                        id={meeting.id}
                        title={meeting.title}
                        disconnectPending={meeting.disconnectPending}
                        immediate
                      />
                    )}
                  </td>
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
