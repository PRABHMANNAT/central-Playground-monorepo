import { authorize } from '@/lib/authorization';
import { maxSearchQuery, searchWeb } from '@/lib/browser-search';
import { HttpError, invariant } from '@/lib/errors';
import { api, body, sameOrigin } from '@/lib/http';
import { limit } from '@/lib/rate-limit';
import { requirePerson } from '@/lib/session';

export const POST = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  api(async () => {
    sameOrigin(req);
    const person = await requirePerson();
    await authorize((await params).id, person);
    const input = await body(req);
    const query = typeof input?.query === 'string' ? input.query.trim() : '';
    invariant(query.length > 0 && query.length <= maxSearchQuery, 400, 'Enter a valid search.');
    await limit('browser-search:' + person.id, 20);
    try {
      return await searchWeb(query, AbortSignal.any([req.signal, AbortSignal.timeout(6000)]));
    } catch {
      throw new HttpError(502, 'Search is unavailable here. Try opening it in a new tab.');
    }
  });
