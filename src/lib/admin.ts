import 'server-only';
import { cache } from 'react';
import { notFound, redirect } from 'next/navigation';
import { currentPerson } from './session';
import { query } from './db';
import { validMeetingId } from './ids';

type Timestamp = string | number | null;
export type AdminMeeting = {
  id: string;
  title: string;
  host: string;
  hostName: string;
  created: Timestamp;
  scheduledAt: Timestamp;
  connectedAt: Timestamp;
  endedAt: Timestamp;
  ended: boolean;
  attendees: number;
  openings: number;
};
type Attendance = {
  connection: string;
  person: string;
  name: string;
  account: boolean;
  joinedAt: Timestamp;
  leftAt: Timestamp;
};
type Opening = {
  id: string;
  name: string | null;
  account: boolean | null;
  openedAt: Timestamp;
  access: 'admitted' | 'waiting' | 'denied' | null;
};
const detailsPage = 40;
const meetingsPage = 20;

export const adminViewer = cache(currentPerson);

async function requireAdmin() {
  if (!(await adminViewer())?.admin) redirect('/admin');
}

const meetingFields = `
  r.id,r.title,r.host,p.name AS "hostName",r.created,r.ended,
  r.scheduled_at AS "scheduledAt",(r.state->>'transcriptClosedAt')::bigint AS "endedAt",
  (SELECT MIN(a.joined_at) FROM meeting_attendance a WHERE a.room=r.id) AS "connectedAt",
  (SELECT count(DISTINCT a.person)::int FROM meeting_attendance a
    WHERE a.room=r.id AND a.joined_at IS NOT NULL) AS attendees,
  (SELECT count(*)::int FROM meeting_visits v WHERE v.room=r.id) AS openings`;

export function adminPageNumber(value: string | string[] | undefined) {
  if (typeof value !== 'string' || !/^\d{1,6}$/.test(value)) return 1;
  return Math.max(1, Number(value));
}

export async function adminMeetings(filter: string, page: number) {
  await requireAdmin();
  const rows = await query<AdminMeeting>(
    `SELECT ${meetingFields} FROM rooms r JOIN people p ON p.id=r.host
     WHERE $1='' OR strpos(lower(r.title),lower($1))>0 OR strpos(lower(p.name),lower($1))>0
       OR EXISTS(SELECT 1 FROM meeting_attendance a
         WHERE a.room=r.id AND a.joined_at IS NOT NULL AND strpos(lower(a.name),lower($1))>0)
     ORDER BY r.created DESC,r.id DESC LIMIT $2 OFFSET $3`,
    [filter, meetingsPage + 1, (page - 1) * meetingsPage],
  );
  return { meetings: rows.slice(0, meetingsPage), more: rows.length > meetingsPage };
}

export async function adminMeeting(id: string, attendancePage: number, openingPage: number) {
  await requireAdmin();
  if (!validMeetingId(id)) notFound();
  const [meeting] = await query<AdminMeeting>(
    `SELECT ${meetingFields} FROM rooms r JOIN people p ON p.id=r.host WHERE r.id=$1`,
    [id],
  );
  if (!meeting) notFound();
  const [attendance, openings] = await Promise.all([
    query<Attendance>(
      `SELECT connection,person,name,account,joined_at AS "joinedAt",left_at AS "leftAt"
       FROM meeting_attendance WHERE room=$1 AND joined_at IS NOT NULL
       ORDER BY joined_at DESC,connection LIMIT $2 OFFSET $3`,
      [id, detailsPage + 1, (attendancePage - 1) * detailsPage],
    ),
    query<Opening>(
      `SELECT v.id,v.name,v.account,v.opened_at AS "openedAt",m.status AS access
       FROM meeting_visits v LEFT JOIN members m ON m.room=v.room AND m.person=v.person
       WHERE v.room=$1 ORDER BY v.opened_at DESC,v.id LIMIT $2 OFFSET $3`,
      [id, detailsPage + 1, (openingPage - 1) * detailsPage],
    ),
  ]);
  return {
    meeting,
    attendance: attendance.slice(0, detailsPage),
    moreAttendance: attendance.length > detailsPage,
    openings: openings.slice(0, detailsPage),
    moreOpenings: openings.length > detailsPage,
  };
}
