import { PGlite } from '@electric-sql/pglite';
import { beforeAll, afterAll, beforeEach, expect, test, vi } from 'vitest';
import { schema } from '../../src/lib/schema';
import { createSession, currentPerson } from '../../src/lib/session';
import {
  changeAccountAccess,
  platformAnalytics,
  registeredUsers,
  userActivity,
  liveMeetingMonitor,
} from '../../src/lib/admin-insights';
import { POST as quality } from '../../src/app/api/meetings/[id]/quality/route';
import { GET as monitor } from '../../src/app/api/admin/monitor/route';
import { adminEndMeeting } from '../../src/lib/admin';

const fixture = vi.hoisted(() => ({
  cookie: '',
  listRooms: vi.fn(),
  removeParticipant: vi.fn(),
  deleteRoom: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: () => ({ value: fixture.cookie }),
    set: (_key: string, value: string) => {
      fixture.cookie = value;
    },
  }),
}));
vi.mock('../../src/lib/livekit', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../src/lib/livekit')>()),
  roomService: () => ({
    listRooms: fixture.listRooms,
    removeParticipant: fixture.removeParticipant,
    deleteRoom: fixture.deleteRoom,
  }),
}));
vi.mock('../../src/lib/db', () => ({
  query: async (sql: string, params: unknown[] = []) => (await db.query(sql, params)).rows,
  transaction: async (fn: Parameters<PGlite['transaction']>[0]) => db.transaction(fn),
}));
const db = new PGlite();
const now = Date.now();
const day = 86400000;
const room = '123456-123456-123456';
beforeAll(async () => {
  await db.exec(schema);
  await db.exec(`INSERT INTO people(id,name,account) VALUES ('admin','Admin',true),('u','Member',true),('guest','Guest',false);
    INSERT INTO meet_admin VALUES('admin');
    UPDATE people SET registered_at=NULL WHERE id='admin';
    UPDATE people SET registered_at=${now - 12 * day} WHERE id='u';
    INSERT INTO rooms(id,title,host,created,state) VALUES ('${room}','Design review','u',${now - 8 * day},'{}'),('open','Upcoming','admin',${now - day},'{}');
    INSERT INTO members(room,person,status,joined) VALUES('${room}','u','admitted',1),('${room}','guest','admitted',1);
    INSERT INTO meeting_attendance(room,connection,media_room,person,name,account,joined_at,left_at) VALUES
      ('${room}','c1','media','u','Member',true,${now - day},${now - day + 3600000}),
      ('${room}','c2','media','guest','Guest',false,${now - day + 1800000},${now - day + 5400000});`);
}, 60000);
beforeEach(async () => {
  fixture.listRooms
    .mockReset()
    .mockResolvedValue([{ name: room, numParticipants: 2, creationTimeMs: BigInt(now - day) }]);
  fixture.removeParticipant.mockReset().mockResolvedValue(undefined);
  fixture.deleteRoom.mockReset().mockResolvedValue(undefined);
  await createSession('admin', true);
});
afterAll(async () => {
  await db.close();
});

test('counts registrations, weekly cohorts and occupied room time without overlap', async () => {
  const report = await platformAnalytics(now);
  expect(report).toMatchObject({
    users: 2,
    unknown: 1,
    current: 2,
    previous: 1,
    returning: 1,
    meetings: 2,
    hours: 1.5,
  });
  expect(report.days).toHaveLength(14);
  expect(report.days.reduce((sum, day) => sum + day.count, 0)).toBe(1);
  expect((await registeredUsers('memb', 1)).users.map((u) => u.id)).toEqual(['u']);
  expect((await userActivity('u', 1)).rooms).toMatchObject([{ id: room, hosted: true }]);
});

test('revokes existing sessions, prevents new sessions until restored, and protects administrators', async () => {
  const adminSession = fixture.cookie;
  await createSession('u');
  const memberSession = fixture.cookie;
  fixture.cookie = adminSession;
  await expect(changeAccountAccess('admin', true)).rejects.toMatchObject({ status: 403 });
  await changeAccountAccess('u', true);
  expect(fixture.removeParticipant).toHaveBeenCalledWith(room, 'u');
  fixture.cookie = memberSession;
  expect(await currentPerson()).toBeNull();
  await expect(createSession('u')).rejects.toMatchObject({ status: 403 });
  fixture.cookie = adminSession;
  await changeAccountAccess('u', false);
  await changeAccountAccess('u', false);
  expect((await userActivity('u', 1)).changes.map((event) => event.suspended)).toEqual([
    false,
    true,
  ]);
  fixture.cookie = memberSession;
  expect(await currentPerson()).toBeNull();
  await createSession('u');
  expect(await currentPerson()).toMatchObject({ id: 'u' });
});

test('requires a password-authenticated admin session on report reads and writes', async () => {
  for (const [person, password] of [
    ['admin', false],
    ['u', false],
    ['guest', false],
  ] as const) {
    await createSession(person, password);
    expect((await monitor()).status).toBe(403);
    await expect(platformAnalytics()).rejects.toMatchObject({ status: 403 });
    await expect(registeredUsers('', 1)).rejects.toMatchObject({ status: 403 });
    await expect(userActivity('u', 1)).rejects.toMatchObject({ status: 403 });
    await expect(changeAccountAccess('u', true)).rejects.toMatchObject({ status: 403 });
  }
  fixture.cookie = '';
  expect((await monitor()).status).toBe(401);
});
test('combines live presence with fresh quality readings and distinguishes unavailable telemetry', async () => {
  vi.stubEnv('APP_URL', 'http://localhost:5179');
  const adminSession = fixture.cookie;
  try {
    await createSession('u');
    const response = await quality(
      new Request('http://localhost:5179/api/meetings/' + room + '/quality', {
        method: 'POST',
        headers: { origin: 'http://localhost:5179', 'content-type': 'application/json' },
        body: JSON.stringify({ quality: 'good' }),
      }),
      { params: Promise.resolve({ id: room }) },
    );
    expect(response.status).toBe(200);
    fixture.cookie = adminSession;
    expect((await liveMeetingMonitor()).meetings).toMatchObject([
      { id: room, participants: 2, quality: 'good', host: 'Member' },
    ]);
    await db.exec('UPDATE members SET quality_at=0');
    expect((await liveMeetingMonitor()).meetings[0].quality).toBeNull();
    fixture.listRooms.mockRejectedValueOnce(new Error('offline'));
    expect((await monitor()).status).toBe(503);
    fixture.listRooms.mockResolvedValueOnce([]);
    expect((await liveMeetingMonitor()).meetings).toEqual([]);
  } finally {
    vi.unstubAllEnvs();
  }
});

test('lets an admin retry a pending live disconnection without recording a second end', async () => {
  const id = 'aaa111-bbb222-ccc333';
  await db.query(
    "INSERT INTO rooms(id,title,host,created,state) VALUES($1,'Fixture','admin',$2,'{}')",
    [id, now],
  );
  fixture.listRooms.mockResolvedValue([
    { name: id, numParticipants: 1, creationTimeMs: BigInt(now) },
  ]);
  fixture.deleteRoom.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined);
  await expect(adminEndMeeting(id)).resolves.toHaveProperty('warning');
  expect((await liveMeetingMonitor()).meetings).toMatchObject([{ id, disconnectPending: true }]);
  await expect(adminEndMeeting(id)).resolves.toEqual({ ok: true });
  expect((await liveMeetingMonitor()).meetings).toEqual([]);
  expect(
    (await db.query("SELECT actor FROM events WHERE kind='end' AND room=$1", [id])).rows,
  ).toEqual([{ actor: 'admin' }]);
  await db.query('DELETE FROM rooms WHERE id=$1', [id]);
});

test('clears pending disconnection only when the refused endpoint directly hosts local calls', async () => {
  const id = 'aaa222-bbb333-ccc444';
  await db.query(
    "INSERT INTO rooms(id,title,host,created,state) VALUES($1,'Local fixture','admin',$2,'{}')",
    [id, now],
  );
  const refused = new TypeError('fetch failed', { cause: { code: 'ECONNREFUSED' } });
  fixture.deleteRoom.mockRejectedValue(refused);
  fixture.listRooms.mockRejectedValue(refused);
  vi.stubEnv('LIVEKIT_URL', 'ws://localhost:7888');
  vi.stubEnv('LIVEKIT_INTERNAL_URL', 'http://localhost:7999');
  try {
    await expect(adminEndMeeting(id)).resolves.toHaveProperty('warning');
    expect(
      (await db.query('SELECT ended,state FROM rooms WHERE id=$1', [id])).rows[0],
    ).toMatchObject({
      ended: true,
      state: { adminDisconnectPending: true },
    });

    vi.stubEnv('LIVEKIT_INTERNAL_URL', 'http://localhost:7888');
    await expect(adminEndMeeting(id)).resolves.toEqual({ ok: true });
    expect(
      (
        await db.query(
          "SELECT state ? 'adminDisconnectPending' AS pending FROM rooms WHERE id=$1",
          [id],
        )
      ).rows,
    ).toEqual([{ pending: false }]);
    await expect(liveMeetingMonitor()).rejects.toMatchObject({
      status: 503,
      message: 'Local LiveKit is stopped. No calls are connected to it.',
    });
  } finally {
    vi.unstubAllEnvs();
    await db.query('DELETE FROM rooms WHERE id=$1', [id]);
  }
});

test('records the date of a guest becoming an account once', async () => {
  await db.exec("INSERT INTO people(id,name) VALUES('upgrade','Guest')");
  const registration = async () =>
    (
      await db.query<{ registered_at: string | null }>(
        "SELECT registered_at FROM people WHERE id='upgrade'",
      )
    ).rows[0].registered_at;
  expect(await registration()).toBeNull();
  await db.exec("UPDATE people SET account=true WHERE id='upgrade'");
  const first = await registration();
  expect(Number(first)).toBeGreaterThan(0);
  await db.exec("UPDATE people SET account=true WHERE id='upgrade'");
  expect(await registration()).toBe(first);
  await db.exec("DELETE FROM people WHERE id='upgrade'");
});
