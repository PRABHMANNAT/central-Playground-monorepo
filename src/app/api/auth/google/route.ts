import { api, body, sameOrigin } from '@/lib/http';
import { invariant } from '@/lib/errors';
import { googleConfig, googleMode, googleReturnPage, startGoogle } from '@/lib/google-auth';
import { currentPerson } from '@/lib/session';
import { limit } from '@/lib/rate-limit';

export const POST = (req: Request) =>
  api(async () => {
    sameOrigin(req);
    const config = googleConfig();
    invariant(config, 503, 'Google sign-in is not configured.');
    const { mode: rawMode, returnPage: rawPage } = await body(req);
    const mode = googleMode.parse(rawMode);
    const returnPage = googleReturnPage.parse(rawPage);
    const person = mode === 'link' ? await currentPerson() : null;
    if (mode === 'link') invariant(person?.admin, 403, 'Sign in as an administrator first.');
    await limit('google-auth-global', 200);
    const origin = req.headers.get('origin')!;
    return { url: await startGoogle(config, { mode, returnPage, origin, person: person?.id }) };
  });
