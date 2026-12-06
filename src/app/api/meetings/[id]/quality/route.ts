import { z } from 'zod';
import { api, body, sameOrigin } from '@/lib/http';
import { requirePerson } from '@/lib/session';
import { query } from '@/lib/db';
import { limit } from '@/lib/rate-limit';
import { invariant } from '@/lib/errors';
export const POST = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  api(async () => {
    sameOrigin(req);
    const person = await requirePerson();
    const { quality } = z
      .object({ quality: z.enum(['excellent', 'good', 'poor', 'lost']) })
      .parse(await body(req));
    await limit('quality:' + person.id, 12);
    const updated = await query(
      `UPDATE members m SET connection_quality=$3,quality_at=$4 FROM rooms r
    WHERE m.room=$1 AND m.person=$2 AND m.status='admitted' AND r.id=m.room AND NOT r.ended RETURNING m.room`,
      [(await params).id, person.id, quality, Date.now()],
    );
    invariant(updated.length, 403, 'An active meeting membership is required.');
    return { ok: true };
  });
