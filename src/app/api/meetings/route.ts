import { api, body, sameOrigin } from '@/lib/http';
import { requirePerson } from '@/lib/session';
import { roomInput } from '@/lib/schemas';
import { transaction } from '@/lib/db';
import { meetingId } from '@/lib/ids';
import { limit } from '@/lib/rate-limit';
import { emptyState } from '@/lib/types';
import { reconcileListedMeetings } from '@/lib/meeting-lifecycle';
import { listMeetingHistory } from '@/lib/meeting-history';
export const GET = (req: Request) =>
  api(async () => {
    const p = await requirePerson();
    await reconcileListedMeetings(p.id);
    return listMeetingHistory(p.id, new URL(req.url).searchParams);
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
