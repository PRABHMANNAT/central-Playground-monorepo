import { PGlite } from '@electric-sql/pglite';
import { decodeJwt } from 'jose';
import { expect, test, vi } from 'vitest';
import { POST as join } from '../../src/app/api/meetings/[id]/join/route';
import { POST as token } from '../../src/app/api/meetings/[id]/token/route';
import { query, transaction } from '../../src/lib/db';
import { digest, meetingId } from '../../src/lib/ids';
import { schema } from '../../src/lib/schema';
import { currentPerson } from '../../src/lib/session';

const cookie = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: async () => cookie }));
vi.mock('../../src/lib/db', () => ({ query: vi.fn(), transaction: vi.fn() }));

test('only the named password-authenticated admins can use the logo in membership and media', async () => {
  const db = new PGlite();
  vi.mocked(query).mockImplementation(async (sql, args) => (await db.query(sql, args)).rows);
  vi.mocked(transaction).mockImplementation((fn) => db.transaction(fn));
  const origin = 'http://localhost:5179';
  vi.stubEnv('APP_URL', origin);
  vi.stubEnv('LIVEKIT_URL', 'ws://localhost:7888');
  vi.stubEnv('LIVEKIT_API_KEY', 'test-key');
  vi.stubEnv('LIVEKIT_API_SECRET', 'not-a-real-livekit-secret-for-testing');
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
  } finally {
    vi.unstubAllEnvs();
    await db.close();
  }
});
