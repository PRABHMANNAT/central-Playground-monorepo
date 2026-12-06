import { PGlite } from '@electric-sql/pglite';
import { decodeJwt } from 'jose';
import { expect, test, vi } from 'vitest';
import { GET as getPortrait } from '../../src/app/api/meeting-avatars/[avatar]/route';
import { POST as join } from '../../src/app/api/meetings/[id]/join/route';
import { POST as token } from '../../src/app/api/meetings/[id]/token/route';
import { query, transaction } from '../../src/lib/db';
import { digest, meetingId } from '../../src/lib/ids';
import { schema } from '../../src/lib/schema';
import { currentPerson } from '../../src/lib/session';

const cookie = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: async () => cookie }));
vi.mock('../../src/lib/db', () => ({ query: vi.fn(), transaction: vi.fn() }));
vi.mock('../../src/lib/playground-portraits.json', async () => {
  const { createCipheriv, randomBytes } = await import('node:crypto');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', Buffer.alloc(32, 1), iv);
  cipher.setAAD(Buffer.from('playground_9'));
  const encrypted = Buffer.concat([cipher.update('portrait fixture'), cipher.final()]);
  return {
    default: {
      playground_9: [iv, cipher.getAuthTag(), encrypted]
        .map((part) => part.toString('base64'))
        .join('.'),
    },
  };
});

test('only the named password-authenticated admins can use the logo in membership and media', async () => {
  const db = new PGlite();
  vi.mocked(query).mockImplementation(async (sql, args) => (await db.query(sql, args)).rows);
  vi.mocked(transaction).mockImplementation((fn) => db.transaction(fn));
  const origin = 'http://localhost:5179';
  vi.stubEnv('APP_URL', origin);
  vi.stubEnv('LIVEKIT_URL', 'ws://localhost:7888');
  vi.stubEnv('LIVEKIT_API_KEY', 'test-key');
  vi.stubEnv('LIVEKIT_API_SECRET', 'not-a-real-livekit-secret-for-testing');
  vi.stubEnv('PLAYGROUND_PORTRAIT_KEY', Buffer.alloc(32, 1).toString('base64'));
  const id = meetingId();
  const call = (handler: typeof join, avatar: string) =>
    handler(
      new Request(`${origin}/api/meetings/${id}`, {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json' },
        body: JSON.stringify({ avatar }),
      }),
      { params: Promise.resolve({ id }) },
    );
  const readPortrait = () =>
    getPortrait(new Request(`${origin}/api/meeting-avatars/playground_9`), {
      params: Promise.resolve({ avatar: 'playground_9' }),
    });

  try {
    await db.exec(schema);
    await db.exec(`
      INSERT INTO people(id,name,username,account) VALUES
        ('prabh','Prabh','playgroundprabh',true),('veer','Veer','PlaygroundVeer',true),
        ('adi','Adi','playgroundadi',true),('other','Other admin','other-admin',true),
        ('guest','playgroundprabh',NULL,false);
      INSERT INTO meet_admin(person) VALUES ('prabh'),('veer'),('adi'),('other');
    `);
    const now = Date.now();
    await db.query(
      'INSERT INTO rooms(id,title,host,created,lobby,state) VALUES ($1,$2,$3,$4,false,$5)',
      [id, 'Avatar test', 'prabh', now, { lifecycle: { startedAt: now } }],
    );
    for (const [session, person, adminPassword, allowed] of [
      ['prabh-password', 'prabh', true, true],
      ['veer-password', 'veer', true, true],
      ['adi-password', 'adi', true, true],
      ['other-password', 'other', true, false],
      ['adi-sso', 'adi', false, false],
      ['guest', 'guest', false, false],
    ] as const) {
      await db.query(
        'INSERT INTO sessions(hash,person,expires,admin_password) VALUES ($1,$2,$3,$4)',
        [digest(session), person, now + 60000, adminPassword],
      );
      cookie.get.mockReturnValue({ value: session });
      expect(Boolean((await currentPerson())?.playgroundAvatars)).toBe(allowed);
      expect((await call(join, 'notion_1')).status).toBe(200);
      expect((await call(join, 'playground_3')).status).toBe(allowed ? 200 : 403);
      const response = await call(token, 'playground_3');
      expect(response.status).toBe(allowed ? 200 : 403);
      if (allowed) {
        expect(decodeJwt((await response.json()).token).attributes).toEqual({
          meetingAvatar: 'playground_3',
        });
      }
      const { rows } = await db.query('SELECT avatar FROM members WHERE room=$1 AND person=$2', [
        id,
        person,
      ]);
      expect(rows).toEqual([{ avatar: allowed ? 'playground_3' : 'notion_1' }]);
    }
    await db.query("DELETE FROM meet_admin WHERE person='prabh'");
    cookie.get.mockReturnValue({ value: 'prabh-password' });
    expect((await call(join, 'playground_3')).status).toBe(403);
    expect((await call(token, 'playground_3')).status).toBe(403);

    cookie.get.mockReturnValue({ value: 'guest' });
    expect((await readPortrait()).status).toBe(404);
    expect((await call(join, 'playground_9')).status).toBe(403);
    expect((await call(token, 'playground_9')).status).toBe(403);

    cookie.get.mockReturnValue({ value: 'veer-password' });
    expect(await (await readPortrait()).text()).toBe('portrait fixture');
    expect((await call(join, 'playground_5')).status).toBe(400);
    expect((await call(token, 'playground_5')).status).toBe(400);
    expect((await call(join, 'playground_9')).status).toBe(200);
    expect(decodeJwt((await (await call(token, 'playground_9')).json()).token).attributes).toEqual({
      meetingAvatar: 'playground_9',
    });

    cookie.get.mockReturnValue(undefined);
    expect((await readPortrait()).status).toBe(404);
    cookie.get.mockReturnValue({ value: 'guest' });
    const sharedPortrait = await readPortrait();
    expect(sharedPortrait.status).toBe(200);
    expect(sharedPortrait.headers.get('cache-control')).toBe('private, no-store');
    expect(await sharedPortrait.text()).toBe('portrait fixture');
    await db.query("UPDATE members SET status='waiting' WHERE person='guest' AND room=$1", [id]);
    expect((await readPortrait()).status).toBe(404);
  } finally {
    vi.unstubAllEnvs();
    await db.close();
  }
});
