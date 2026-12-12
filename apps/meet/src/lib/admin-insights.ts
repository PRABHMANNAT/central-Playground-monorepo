import 'server-only';
import { notFound } from 'next/navigation';
import { query, transaction } from './db';
import { requireAdminAccount } from './admin';
import { localMediaServerStopped, roomService } from './livekit';
import { invariant, HttpError } from './errors';
import { limit } from './rate-limit';

const day = 86400000;
const pageSize = 20;
type UserRecord = {
  id: string;
  name: string;
  username: string | null;
  registered: string | null;
  signedIn: string | null;
  suspended: boolean;
  admin: boolean;
  lastMeeting: string | null;
};
const userFields = `p.id,p.name,p.username,p.registered_at AS registered,p.last_sign_in AS "signedIn",
  p.suspended_at IS NOT NULL AS suspended,EXISTS(SELECT 1 FROM meet_admin WHERE person=p.id) AS admin,
  greatest((SELECT max(created) FROM rooms WHERE host=p.id),
    (SELECT max(joined_at) FROM meeting_attendance WHERE person=p.id AND joined_at IS NOT NULL)) AS "lastMeeting"`;

export async function platformAnalytics(now = Date.now()) {
  await requireAdminAccount();
  const today = Math.floor(now / day) * day;
  const [totals, activity, series, time] = await Promise.all([
    query<{ users: number; unknown: number; meetings: number }>(`SELECT count(*)::int AS users,
      count(*) FILTER(WHERE registered_at IS NULL)::int AS unknown,
      (SELECT count(*)::int FROM rooms) AS meetings FROM people WHERE account`),
    query<{ current: number; previous: number; returning: number }>(
      `
      WITH activity AS (
        SELECT r.host AS person,r.created AS at FROM rooms r JOIN people p ON p.id=r.host
        WHERE p.account AND r.created >= $1 AND (p.registered_at IS NULL OR r.created>=p.registered_at)
        UNION ALL SELECT person,joined_at FROM meeting_attendance WHERE account AND joined_at >= $1
      ), periods AS (
        SELECT person,bool_or(at >= $2) AS recent,bool_or(at < $2) AS prior
        FROM activity WHERE at <= $3 GROUP BY person
      ) SELECT count(*) FILTER(WHERE recent)::int AS current,
        count(*) FILTER(WHERE prior)::int AS previous,
        count(*) FILTER(WHERE recent AND prior)::int AS returning FROM periods`,
      [now - 14 * day, now - 7 * day, now],
    ),
    query<{ date: string; count: number }>(
      `WITH registrations AS (
      SELECT registered_at / 86400000 * 86400000 AS dt,count(*)::int AS n
      FROM people WHERE account AND registered_at >= $1 AND registered_at <= $3 GROUP BY 1
    ) SELECT d::text AS date,coalesce(n,0) AS count
      FROM generate_series($1::bigint,$2::bigint,86400000::bigint) d
      LEFT JOIN registrations ON dt=d ORDER BY d`,
      [today - 13 * day, today, now],
    ),
    query<{ hours: number }>(`WITH spans AS (
      SELECT a.room,a.joined_at AS start_at,coalesce(a.left_at,(r.state->>'transcriptClosedAt')::bigint) AS end_at
      FROM meeting_attendance a JOIN rooms r ON r.id=a.room WHERE a.joined_at IS NOT NULL
    ), occupied AS (
      SELECT room,range_agg(int8range(start_at,end_at,'[)')) AS intervals
      FROM spans WHERE end_at > start_at GROUP BY room
    ) SELECT coalesce(sum(upper(i)-lower(i)),0)::float8/3600000 AS hours
      FROM occupied CROSS JOIN LATERAL unnest(intervals) i`),
  ]);
  return { ...totals[0], ...activity[0], hours: time[0].hours, days: series };
}

export async function registeredUsers(filter: string, page: number) {
  await requireAdminAccount();
  const users = await query<UserRecord>(
    `SELECT ${userFields} FROM people p WHERE account
    AND ($1='' OR strpos(lower(p.name),lower($1))>0 OR strpos(lower(p.username),lower($1))>0)
    ORDER BY p.registered_at DESC NULLS LAST,p.id LIMIT $2 OFFSET $3`,
    [filter, pageSize + 1, (page - 1) * pageSize],
  );
  return { users: users.slice(0, pageSize), more: users.length > pageSize };
}

export async function userActivity(id: string, page: number) {
  await requireAdminAccount();
  const [[user], changes] = await Promise.all([
    query<UserRecord>(`SELECT ${userFields} FROM people p WHERE p.account AND p.id=$1`, [id]),
    query<{ operator: string; suspended: boolean; at: string }>(
      `SELECT coalesce(p.username,p.name) AS operator,e.suspended,e.changed_at AS at
     FROM account_access_events e JOIN people p ON p.id=e.actor
     WHERE e.person=$1 ORDER BY e.id DESC LIMIT 5`,
      [id],
    ),
  ]);
  if (!user) notFound();
  const rooms = await query<{
    id: string;
    title: string;
    hosted: boolean;
    at: string;
    ended: boolean;
  }>(
    `WITH attended AS (
    SELECT room,max(joined_at) AS last_join FROM meeting_attendance WHERE person=$1 AND joined_at IS NOT NULL GROUP BY room
  ) SELECT r.id,r.title,r.host=$1 AS hosted,r.ended,greatest(a.last_join,r.created) AS at
    FROM rooms r LEFT JOIN attended a ON r.id=a.room WHERE r.host=$1 OR a.room IS NOT NULL
    ORDER BY at DESC,r.id LIMIT $2 OFFSET $3`,
    [id, pageSize + 1, (page - 1) * pageSize],
  );
  return { user, changes, rooms: rooms.slice(0, pageSize), more: rooms.length > pageSize };
}

export async function changeAccountAccess(id: string, suspend: boolean) {
  const actor = await requireAdminAccount();
  await limit('admin-account-access:' + actor.id, 30);
  await transaction(async (db) => {
    const result = await db.query<{ admin: boolean }>(
      `SELECT EXISTS(SELECT 1 FROM meet_admin WHERE person=p.id) AS admin
      FROM people p WHERE p.id=$1 AND p.account FOR UPDATE`,
      [id],
    );
    invariant(result.rows.length, 404, 'Account not found.');
    invariant(
      !result.rows[0].admin && id !== actor.id,
      403,
      'Administrator accounts are protected.',
    );
    const at = Date.now();
    const changed = await db.query(
      'UPDATE people SET suspended_at=$2 WHERE id=$1 AND (suspended_at IS NOT NULL) <> $3 RETURNING id',
      [id, suspend ? at : null, suspend],
    );
    if (changed.rows.length) {
      await db.query(
        'INSERT INTO account_access_events(person,actor,suspended,changed_at) VALUES($1,$2,$3,$4)',
        [id, actor.id, suspend, at],
      );
    }
    if (suspend) await db.query('DELETE FROM sessions WHERE person=$1', [id]);
  });
  if (suspend) {
    try {
      const rooms = await query<{ room: string }>(
        `SELECT m.room FROM members m JOIN rooms r ON r.id=m.room
        WHERE m.person=$1 AND m.status='admitted' AND NOT r.ended`,
        [id],
      );
      if (rooms.length) {
        const media = roomService(5);
        const active = await media.listRooms(rooms.map((r) => r.room));
        await Promise.all(
          active.map(async (room) => {
            try {
              await media.removeParticipant(room.name, id);
            } catch (error) {
              if (!(
                error &&
                typeof error === 'object' &&
                'code' in error &&
                error.code === 'not_found'
              ))
                throw error;
            }
          }),
        );
      }
    } catch {
      return {
        warning:
          'Account access is suspended. Live disconnection could not be confirmed. Retry disconnection.',
      };
    }
  }
  return { ok: true };
}

export async function liveMeetingMonitor() {
  await requireAdminAccount();
  let rooms;
  try {
    rooms = await roomService(5).listRooms();
  } catch (error) {
    if (localMediaServerStopped(error)) {
      throw new HttpError(503, 'Local LiveKit is stopped. No calls are connected to it.');
    }
    throw new HttpError(503, 'The live meeting service is unavailable. Try refreshing.');
  }
  const active = new Map(rooms.filter((r) => r.numParticipants > 0).map((r) => [r.name, r]));
  const now = Date.now();
  if (!active.size) return { meetings: [], updatedAt: now };
  const rows = await query<{
    id: string;
    title: string;
    host: string;
    quality: string | null;
    disconnectPending: boolean;
  }>(
    `SELECT r.id,r.title,p.name AS host,coalesce((r.state->>'adminDisconnectPending')::boolean,false) AS "disconnectPending",
    (SELECT m.connection_quality FROM members m WHERE m.room=r.id AND m.status='admitted'
     AND m.quality_at >= $2 AND m.connection_quality IN ('lost','poor','good','excellent')
     AND NOT EXISTS(SELECT 1 FROM meeting_attendance a WHERE a.room=m.room AND a.person=m.person AND a.left_at>=m.quality_at)
     ORDER BY array_position(ARRAY['lost','poor','good','excellent'],m.connection_quality) LIMIT 1) AS quality
    FROM rooms r JOIN people p ON p.id=r.host WHERE (NOT r.ended OR r.state->>'adminDisconnectPending'='true')
      AND r.id=ANY($1::text[]) ORDER BY r.created DESC,r.id`,
    [[...active.keys()], now - 75000],
  );
  return {
    updatedAt: now,
    meetings: rows.map((row) => {
      const room = active.get(row.id)!;
      return {
        ...row,
        participants: room.numParticipants,
        startedAt: Number(room.creationTimeMs) || Number(room.creationTime) * 1000,
      };
    }),
  };
}
