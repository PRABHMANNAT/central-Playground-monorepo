import {
  googleConfig,
  googleIdentity,
  googleRedirect,
  GoogleAccountError,
  readGoogleFlow,
  resolveGoogleAccount,
} from '@/lib/google-auth';
import { createSession, currentPerson, revokeSession } from '@/lib/session';

export async function GET(req: Request) {
  const config = googleConfig();
  if (!config) return googleRedirect(null, 'unavailable');
  const flow = await readGoogleFlow(config);
  const params = new URL(req.url).searchParams;
  if (!flow || flow.state !== params.get('state')) return googleRedirect(flow, 'retry');
  if (params.get('error') === 'access_denied') return googleRedirect(flow, 'cancelled');
  const code = params.get('code');
  if (!code || code.length > 4096) return googleRedirect(flow, 'retry');

  try {
    const identity = await googleIdentity(config, flow, code);
    const id = await resolveGoogleAccount(flow, identity, await currentPerson());
    if (flow.mode === 'link') return googleRedirect(flow, 'linked');
    await revokeSession();
    await createSession(id);
    return googleRedirect(flow);
  } catch (error) {
    return googleRedirect(flow, error instanceof GoogleAccountError ? error.message : 'retry');
  }
}
