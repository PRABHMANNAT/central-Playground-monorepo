import Link from 'next/link';
import { ArrowUpRight, Check, Video } from 'lucide-react';
import { AdminMeetingEnd } from './meetings/[id]/end-meeting';
import { adminMeetings, adminPageNumber, adminViewer } from '@/lib/admin';
import { AdminSignIn, AdminSignOut } from './admin-session';
import { AdminPagination, AdminSearch, AdminTime, adminTimeZone } from './report-ui';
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
      <h1 className={styles.visuallyHidden}>Meeting activity</h1>
      <div className={styles.reportToolbar}>
        <AdminSearch
          action="/admin"
          label="Search meetings"
          placeholder="Title, host, or attendee"
          query={filter}
        />
        <AdminSignOut />
      </div>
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
                <th scope="col" title={adminTimeZone}>
                  Created
                </th>
                <th scope="col" className={styles.countCell}>
                  Attendees
                </th>
                <th scope="col" className={styles.countCell}>
                  Link opens
                </th>
                <th scope="col" className={styles.controlCell}>
                  Status / action
                </th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((meeting) => (
                <tr key={meeting.id}>
                  <th scope="row">
                    <div className={styles.meetingIdentity}>
                      <Video size={32} className={styles.meetingIcon} aria-hidden="true" />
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
                  <td className={styles.activityHost}>{meeting.hostName}</td>
                  <td>
                    <AdminTime value={meeting.created} stacked />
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
