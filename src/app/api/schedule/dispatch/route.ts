import { timingSafeEqual, createHash } from 'node:crypto';
import { api } from '@/lib/http';
import { invariant } from '@/lib/errors';
import { deliverPush } from '@/lib/calendar/push';
export const dynamic = 'force-dynamic';
export const GET = (req: Request) =>
  api(async () => {
    const secret = process.env.CRON_SECRET;
    const digest = (s: string) => createHash('sha256').update(s).digest();
    invariant(
      secret &&
        timingSafeEqual(digest(req.headers.get('authorization') ?? ''), digest('Bearer ' + secret)),
      403,
      'Access denied.',
    );
    await deliverPush();
    return { ok: true };
  });
