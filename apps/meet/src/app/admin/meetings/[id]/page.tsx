import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { adminMeeting, adminPageNumber } from '@/lib/admin';
import { duration } from '@/lib/format';
import { AdminPagination, AdminTime, adminTimeZone } from '../../report-ui';
import styles from '../../admin.module.css';
import { AdminMeetingEnd } from './end-meeting';

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, search] = await Promise.all([params, searchParams]);
  const attendancePage = adminPageNumber(search.attendance);
  const openingPage = adminPageNumber(search.openings);
  const { meeting, attendance, openings, moreAttendance, moreOpenings } = await adminMeeting(
    id,
    attendancePage,
    openingPage,
  );

  function pageUrl(attendance: number, openings: number, section: string) {
    return (
      '/admin/meetings/' +
      id +
      '?' +
      new URLSearchParams({ attendance: String(attendance), openings: String(openings) }) +
      '#' +
      section
    );
  }

  return (
    <>
      <Link className={styles.back} href="/admin">
        <ArrowLeft size={16} aria-hidden="true" /> All meetings
      </Link>
      <div className={styles.heading}>
        <div>
          <h1>{meeting.title}</h1>
          <p>
            Hosted by {meeting.hostName}. Times are shown in {adminTimeZone}.
          </p>
        </div>
        {(!meeting.ended || meeting.disconnectPending) && (
          <AdminMeetingEnd
            id={id}
            title={meeting.title}
            disconnectPending={meeting.disconnectPending}
          />
        )}
      </div>
      <dl className={styles.facts}>
        <div>
          <dt>Created</dt>
          <dd>
            <AdminTime value={meeting.created} />
          </dd>
        </div>
        <div>
          <dt>Scheduled</dt>
          <dd>
            <AdminTime value={meeting.scheduledAt} />
          </dd>
        </div>
        <div>
          <dt>First connection</dt>
          <dd>
            <AdminTime value={meeting.connectedAt} />
          </dd>
        </div>
        <div>
          <dt>Meeting ended</dt>
          <dd>
            <AdminTime value={meeting.endedAt} />
          </dd>
        </div>
      </dl>
      <section id="attendance" className={styles.reportSection} aria-labelledby="attendance-title">
        <div>
          <h2 id="attendance-title">Attendance</h2>
          <p>{meeting.attendees} unique attendees. Each connection has its own row.</p>
        </div>
        {attendance.length ? (
          <div
            className={styles.tableArea}
            role="region"
            tabIndex={0}
            aria-label="Attendance records"
          >
            <table>
              <thead>
                <tr>
                  <th>Display name</th>
                  <th>Identity</th>
                  <th>Joined</th>
                  <th>Left</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((entry) => (
                  <tr key={entry.connection}>
                    <th scope="row">
                      {entry.name}
                      {entry.person === meeting.host && (
                        <span className={styles.secondary}>Host</span>
                      )}
                    </th>
                    <td>{entry.account ? 'Signed in' : 'Guest'}</td>
                    <td>
                      <AdminTime value={entry.joinedAt} />
                    </td>
                    <td>
                      {entry.leftAt === null ? (
                        'Leave not recorded'
                      ) : (
                        <AdminTime value={entry.leftAt} />
                      )}
                    </td>
                    <td>
                      {entry.leftAt === null
                        ? '—'
                        : duration(
                            Math.max(0, Number(entry.leftAt) - Number(entry.joinedAt)) / 1000,
                          )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.empty}>No connections recorded on this page.</p>
        )}
        <AdminPagination
          page={attendancePage}
          more={moreAttendance}
          label="Attendance pages"
          href={(next) => pageUrl(next, openingPage, 'attendance')}
        />
      </section>
      <section id="link-opens" className={styles.reportSection} aria-labelledby="link-opens-title">
        <div>
          <h2 id="link-opens-title">Link opens</h2>
          <p>
            {meeting.openings} openings. Visitors who never give a name can appear as anonymous.
          </p>
        </div>
        {openings.length ? (
          <div
            className={styles.tableArea}
            role="region"
            tabIndex={0}
            aria-label="Link opening records"
          >
            <table>
              <thead>
                <tr>
                  <th>Visitor</th>
                  <th>Identity</th>
                  <th>Opened</th>
                  <th>Room access</th>
                </tr>
              </thead>
              <tbody>
                {openings.map((entry) => (
                  <tr key={entry.id}>
                    <th scope="row">{entry.name ?? 'Anonymous visitor'}</th>
                    <td>
                      {entry.account === null ? 'Unknown' : entry.account ? 'Signed in' : 'Guest'}
                    </td>
                    <td>
                      <AdminTime value={entry.openedAt} />
                    </td>
                    <td>
                      {entry.access === 'admitted'
                        ? 'Admitted'
                        : entry.access === 'waiting'
                          ? 'Waiting'
                          : entry.access === 'denied'
                            ? 'Denied or removed'
                            : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.empty}>No link opens recorded on this page.</p>
        )}
        <AdminPagination
          page={openingPage}
          more={moreOpenings}
          label="Link opening pages"
          href={(next) => pageUrl(attendancePage, next, 'link-opens')}
        />
      </section>
    </>
  );
}
