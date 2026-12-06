import { z } from 'zod';
import { query } from './db';
import type { MeetingHistoryPage, MeetingSummary } from './meeting-history-types';

const options = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(30),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  q: z.string().trim().max(100).default(''),
  status: z.enum(['all', 'upcoming', 'available', 'ended', 'recent']).default('all'),
});

export async function listMeetingHistory(
  personId: string,
  params: URLSearchParams,
  now = Date.now(),
): Promise<MeetingHistoryPage> {
  const { limit, page: requestedPage, q, status } = options.parse(Object.fromEntries(params));
  const upcoming = 'NOT r.ended AND r.scheduled_at > $2';
  const available = 'NOT r.ended AND (r.scheduled_at IS NULL OR r.scheduled_at <= $2)';
  const scope =
    "m.person=$1 AND m.status='admitted' AND ($3='' OR strpos(lower(r.title),lower($3)) > 0)";
  const values = [personId, now, q];
  const [counts] = await query<MeetingHistoryPage['counts']>(
    `SELECT count(*)::int AS all,
       count(*) FILTER (WHERE ${upcoming})::int AS upcoming,
       count(*) FILTER (WHERE ${available})::int AS available,
       count(*) FILTER (WHERE r.ended)::int AS ended
     FROM rooms r JOIN members m ON m.room=r.id WHERE ${scope}`,
    values,
  );
  const total = status === 'recent' ? counts.available + counts.ended : counts[status];
  const pages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(requestedPage, pages);
  const filter = {
    all: 'TRUE',
    upcoming,
    available,
    ended: 'r.ended',
    recent: `r.ended OR (${available})`,
  }[status];
  const meetings = await query<MeetingSummary>(
    `SELECT r.id,r.title,r.created,r.ended,r.host,p.name AS "hostName",
       r.scheduled_at AS "scheduledAt",
       (SELECT count(*)::int FROM members members_in_room WHERE members_in_room.room=r.id AND members_in_room.status='admitted') AS "participantCount",
       (r.state->'lifecycle'->>'startedAt')::bigint AS "startedAt",
       (r.state->>'transcriptClosedAt')::bigint AS "endedAt"
     FROM rooms r JOIN members m ON m.room=r.id JOIN people p ON p.id=r.host
     WHERE ${scope} AND (${filter})
     ORDER BY CASE WHEN ${upcoming} THEN 0 ELSE 1 END,
       CASE WHEN ${upcoming} THEN r.scheduled_at END ASC, r.created DESC, r.id DESC
     LIMIT $4 OFFSET $5`,
    [...values, limit, (page - 1) * limit],
  );
  return {
    meetings: meetings.map((meeting) => ({
      ...meeting,
      created: Number(meeting.created),
      scheduledAt: meeting.scheduledAt === null ? null : Number(meeting.scheduledAt),
      startedAt: meeting.startedAt === null ? null : Number(meeting.startedAt),
      endedAt: meeting.endedAt === null ? null : Number(meeting.endedAt),
    })),
    counts,
    total,
    page,
    pages,
    pageSize: limit,
  };
}
