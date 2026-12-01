import { api, body, sameOrigin } from '@/lib/http';
import { requirePerson } from '@/lib/session';
import { roomInput } from '@/lib/schemas';
import { query, transaction } from '@/lib/db';
import { meetingId } from '@/lib/ids';
import { limit } from '@/lib/rate-limit';
import { emptyState } from '@/lib/types';
import { reconcileListedMeetings } from '@/lib/meeting-lifecycle';
export const GET = () =>
  api(async () => {
    const p = await requirePerson();
    await reconcileListedMeetings(p.id);
    return {
      meetings: await query(
        'SELECT r.id,r.title,r.created,r.ended,r.host,r.scheduled_at AS "scheduledAt" FROM rooms r JOIN members m ON m.room=r.id WHERE m.person=$1 AND m.status=$2 ORDER BY CASE WHEN NOT r.ended AND r.scheduled_at>$3 THEN 0 ELSE 1 END, CASE WHEN NOT r.ended AND r.scheduled_at>$3 THEN r.scheduled_at END ASC, r.created DESC LIMIT 30',
        [p.id, 'admitted', Date.now()],
      ),
    };
  });
export const POST = (req: Request) =>
  api(async () => {
    sameOrigin(req);
    const p = await requirePerson();
    await limit('create:' + p.id, 10);
    const input = roomInput.parse(await body(req));
    const id = meetingId(),
      now = Date.now();
    await transaction(async (db) => {
      await db.query(
        'INSERT INTO rooms(id,title,host,created,lobby,state,scheduled_at) VALUES($1,$2,$3,$4,$5,$6,$7)',
        [
          id,
          input.title,
          p.id,
          now,
          input.lobby,
          JSON.stringify(emptyState()),
          input.scheduledAt ?? null,
        ],
      );
      await db.query('INSERT INTO members(room,person,status,joined) VALUES($1,$2,$3,$4)', [
        id,
        p.id,
        'admitted',
        now,
      ]);
    });
    return { id };
  });
