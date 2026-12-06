import { z } from 'zod';
import { query } from '@/lib/db';
import { invariant } from '@/lib/errors';
import { api, body, sameOrigin } from '@/lib/http';
import { validMeetingId } from '@/lib/ids';
import { limit } from '@/lib/rate-limit';
import { currentPerson } from '@/lib/session';

const input = z.object({ visitId: z.uuid() });

export const POST = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  api(async () => {
    const openedAt = Date.now();
    sameOrigin(req);
    const { id } = await params;
    invariant(validMeetingId(id), 404, 'Meeting not found.');
    const { visitId } = input.parse(await body(req));
    const [meeting] = await query('SELECT id FROM rooms WHERE id=$1', [id]);
    invariant(meeting, 404, 'Meeting not found.');
    await limit('meeting-visit:' + id, 120);
    const person = await currentPerson();
    await query(
      `INSERT INTO meeting_visits(room,id,person,name,account,opened_at)
       SELECT id,$2,$3,$4,$5,$6 FROM rooms WHERE id=$1 ON CONFLICT(room,id) DO NOTHING`,
      [id, visitId, person?.id ?? null, person?.name ?? null, person?.account ?? null, openedAt],
    );
    return { ok: true };
  });
