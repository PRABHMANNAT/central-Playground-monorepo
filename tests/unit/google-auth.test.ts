import { PGlite } from '@electric-sql/pglite';
import { createHash } from 'node:crypto';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { expect, test, vi } from 'vitest';
import { schema } from '../../src/lib/schema';
import {
  googleIdentity,
  readGoogleFlow,
  resolveGoogleAccount,
  startGoogle,
} from '../../src/lib/google-auth';

vi.mock('server-only', () => ({}));
vi.mock('../../src/lib/db', () => ({ transaction: vi.fn() }));
const cookie = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: async () => cookie }));

test('exchanges a Google code using PKCE and checks the signed identity and nonce', async () => {
  const origin = 'http://localhost:5179';
  const config = { clientId: 'mock-client', clientSecret: 'mock-secret' };
  const { publicKey, privateKey } = await generateKeyPair('RS256', { extractable: true });
  const key = { ...(await exportJWK(publicKey)), kid: 'auth-fixture', alg: 'RS256', use: 'sig' };
  vi.stubEnv('APP_URL', origin);
  try {
    const url = new URL(await startGoogle(config, { mode: 'register', returnPage: '/', origin }));
    expect(url.origin).toBe('https://accounts.google.com');
    expect(url.searchParams.get('redirect_uri')).toBe(origin + '/api/auth/google/callback');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    const [, proof, options] = cookie.set.mock.calls.at(-1)!;
    expect(options).toMatchObject({ httpOnly: true, sameSite: 'lax' });
    cookie.get.mockReturnValue({ value: proof });
    const flow = await readGoogleFlow(config);
    expect(flow).not.toBeNull();
    if (!flow) throw new Error('Expected saved Google sign-in state');
    expect(flow.state).toBe(url.searchParams.get('state'));
    expect(createHash('sha256').update(flow.verifier).digest('base64url')).toBe(
      url.searchParams.get('code_challenge'),
    );

    async function issueToken(nonce: string) {
      return new SignJWT({ nonce, name: 'Google Tester' })
        .setProtectedHeader({ alg: 'RS256', kid: key.kid })
        .setIssuer('https://accounts.google.com')
        .setAudience(config.clientId)
        .setSubject('google-test-subject')
        .setIssuedAt()
        .setExpirationTime('5m')
        .sign(privateKey);
    }
    let idToken = await issueToken(flow.nonce);
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, options?: RequestInit) => {
        if (String(url) === 'https://www.googleapis.com/oauth2/v3/certs')
          return Response.json({ keys: [key] });
        expect(String(url)).toBe('https://oauth2.googleapis.com/token');
        expect(options?.method).toBe('POST');
        expect((options?.body as URLSearchParams).get('code_verifier')).toBe(flow.verifier);
        return Response.json({ id_token: idToken });
      }),
    );
    await expect(googleIdentity(config, flow, 'fixture-code')).resolves.toEqual({
      subject: 'google-test-subject',
      name: 'Google Tester',
    });
    idToken = await issueToken('incorrect-nonce');
    await expect(googleIdentity(config, flow, 'fixture-code')).rejects.toMatchObject({
      status: 401,
    });
    await expect(
      readGoogleFlow({ ...config, clientSecret: 'different-secret' }),
    ).resolves.toBeNull();
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    cookie.get.mockReset();
    cookie.set.mockReset();
  }
});

test('requires an authenticated administrator to link Google and prevents cross-account linking', async () => {
  const { transaction } = await import('../../src/lib/db');
  const db = new PGlite();
  vi.mocked(transaction).mockImplementation((fn) => db.transaction(fn));
  try {
    await db.exec(schema);
    await db.exec(`
      INSERT INTO people(id,name,account) VALUES('admin','Administrator',TRUE),('guest','Guest',FALSE);
      INSERT INTO meet_admin(person) VALUES('admin');
    `);
    const flow = {
      origin: 'http://localhost:5179',
      returnPage: '/' as const,
      state: 'state',
      nonce: 'nonce',
      verifier: 'verifier',
    };
    const google = { subject: 'google-subject-admin', name: 'Google Admin' };
    const admin = { id: 'admin', name: 'Administrator', account: true, admin: true } as const;
    await expect(
      resolveGoogleAccount({ ...flow, mode: 'admin' }, google, null),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      resolveGoogleAccount({ ...flow, mode: 'link', person: 'someone-else' }, google, admin),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      resolveGoogleAccount({ ...flow, mode: 'link', person: admin.id }, google, admin),
    ).resolves.toBe(admin.id);
    await expect(resolveGoogleAccount({ ...flow, mode: 'admin' }, google, null)).resolves.toBe(
      admin.id,
    );

    const ordinary = { subject: 'google-subject-guest', name: 'Google Guest' };
    const guest = { id: 'guest', name: 'Guest', account: false };
    await expect(
      resolveGoogleAccount({ ...flow, mode: 'register' }, ordinary, guest),
    ).resolves.toBe(guest.id);
    await expect(resolveGoogleAccount({ ...flow, mode: 'login' }, ordinary, null)).resolves.toBe(
      guest.id,
    );
    await expect(
      resolveGoogleAccount({ ...flow, mode: 'admin' }, ordinary, null),
    ).rejects.toMatchObject({ status: 403 });
    await expect(
      resolveGoogleAccount({ ...flow, mode: 'link', person: admin.id }, ordinary, admin),
    ).rejects.toMatchObject({ status: 409 });
  } finally {
    await db.close();
  }
});
