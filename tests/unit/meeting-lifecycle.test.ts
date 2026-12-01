import { beforeAll, beforeEach, afterAll, afterEach, test, expect, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { schema } from '../../src/lib/schema';
import { emptyState, type Meeting } from '../../src/lib/types';
import type { DB } from '../../src/lib/db';

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  transaction: vi.fn(),
  listParticipants: vi.fn(),
  listRooms: vi.fn(),
  deleteRoom: vi.fn(),
  mediaToken: vi.fn(),
}));
vi.mock('../../src/lib/db', () => ({ query: mocks.query, transaction: mocks.transaction }));
vi.mock('../../src/lib/session', () => ({
  requirePerson: async () => ({ id: 'host', name: 'Host', account: false }),
}));
vi.mock('../../src/lib/livekit', () => ({
  mediaToken: mocks.mediaToken,
  roomService: () => ({
    listParticipants: mocks.listParticipants,
    listRooms: mocks.listRooms,
    deleteRoom: mocks.deleteRoom,
  }),
}));
import {
  reconcileMeeting,
  recoverMeetingStart,
  soloMeetingDeadline,
  soloMeetingLimit,
  soloMeetingWarning,
} from '../../src/lib/meeting-lifecycle';

import { POST as tokenRoute } from '../../src/app/api/meetings/[id]/token/route';
import { GET as stateRoute } from '../../src/app/api/meetings/[id]/state/route';
import { authorize } from '../../src/lib/authorization';
import { HttpError } from '../../src/lib/errors';

let db: PGlite;
const startedAt = 1_800_000_000_000;
const roomId = 'abcdef-123456-abcdef';
beforeAll(async () => {
  db = new PGlite();
  await db.exec(schema);
});
afterAll(async () => {
  await db.close();
});
beforeEach(async () => {
  vi.clearAllMocks();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(startedAt + soloMeetingLimit - soloMeetingWarning);
  mocks.query.mockImplementation(
    async (sql: string, params?: unknown[]) => (await db.query(sql, params)).rows,
  );
  mocks.transaction.mockImplementation((fn: (connection: DB) => Promise<unknown>) =>
    db.transaction((tx) => fn(tx as DB)),
  );
  mocks.listParticipants.mockResolvedValue([{ identity: 'host' }]);
  mocks.listRooms.mockResolvedValue([]);
  mocks.deleteRoom.mockResolvedValue(undefined);
  mocks.mediaToken.mockResolvedValue({ token: 'test-token', url: 'ws://localhost:7880' });
  await db.exec('TRUNCATE people CASCADE');
  await db.exec("INSERT INTO people(id,name) VALUES('host','Host'),('guest','Guest')");
});
afterEach(() => vi.useRealTimers());

test('a call already running before the change recovers its media start and gets a warning', async () => {
  await seed();
  await db.query('UPDATE rooms SET state=$1 WHERE id=$2', [JSON.stringify(emptyState()), roomId]);
  mocks.listRooms.mockResolvedValue([{ creationTimeMs: BigInt(startedAt), creationTime: 0n }]);
  const response = await stateRoute(
    new Request('http://localhost:3000/api/meetings/' + roomId + '/state'),
    { params: Promise.resolve({ id: roomId }) },
  );
  expect(response.status).toBe(200);
  const data = await response.json();
  expect(data.meeting.state.lifecycle.startedAt).toBe(startedAt);
  expect(data.meeting.state.lifecycle.soloEndsAt).toBe(startedAt + soloMeetingLimit);
});

test('old unused meeting links remain unstarted when no media room exists', async () => {
  await seed();
  await db.query('UPDATE rooms SET state=$1 WHERE id=$2', [JSON.stringify(emptyState()), roomId]);
  const recovered = await recoverMeetingStart(await current());
  expect(recovered.state.lifecycle).toBeUndefined();
  expect(recovered.ended).toBe(false);
});

test('a failed token request does not start the two-hour clock', async () => {
  await seed();
  await db.query('UPDATE rooms SET state=$1 WHERE id=$2', [JSON.stringify(emptyState()), roomId]);
  mocks.mediaToken.mockRejectedValue(new HttpError(503, 'Calling is unavailable.'));
  const response = await tokenRoute(
    new Request('http://localhost:3000/api/meetings/' + roomId + '/token', {
      method: 'POST',
      headers: { Origin: 'http://localhost:3000', 'Content-Type': 'application/json' },
      body: '{}',
    }),
    { params: Promise.resolve({ id: roomId }) },
  );
  expect(response.status).toBe(503);
  expect((await current()).state.lifecycle).toBeUndefined();
});

test('cached presence checks preserve ETags until warning or room state changes', async () => {
  await seed();
  const first = await stateRoute(
    new Request('http://localhost:3000/api/meetings/' + roomId + '/state'),
    { params: Promise.resolve({ id: roomId }) },
  );
  const next = await stateRoute(
    new Request('http://localhost:3000/api/meetings/' + roomId + '/state', {
      headers: { 'If-None-Match': first.headers.get('etag')! },
    }),
    { params: Promise.resolve({ id: roomId }) },
  );
  expect(next.status).toBe(304);
  expect(mocks.listParticipants).toHaveBeenCalledTimes(1);
});

async function seed(lifecycle: Meeting['state']['lifecycle'] = { startedAt }) {
  await db.query('INSERT INTO rooms(id,title,host,created,state) VALUES($1,$2,$3,$4,$5)', [
    roomId,
    'Test meeting',
    'host',
    startedAt - 3 * 86400000,
    JSON.stringify({ ...emptyState(), lifecycle }),
  ]);
  await db.query(
    "INSERT INTO members(room,person,status,joined) VALUES($1,'host','admitted',$2),($1,'guest','admitted',$2)",
    [roomId, startedAt],
  );
}
async function current() {
  return (await db.query<Meeting>('SELECT * FROM rooms WHERE id=$1', [roomId])).rows[0];
}

test('solo deadline begins at two hours, cancels for groups and gives a late solo participant ten minutes', () => {
  expect(soloMeetingDeadline(startedAt, undefined, 1, startedAt)).toBeUndefined();
  expect(
    soloMeetingDeadline(startedAt, undefined, 1, startedAt + soloMeetingLimit - soloMeetingWarning),
  ).toBe(startedAt + soloMeetingLimit);
  expect(
    soloMeetingDeadline(startedAt, startedAt + soloMeetingLimit, 2, startedAt + soloMeetingLimit),
  ).toBeUndefined();
  expect(soloMeetingDeadline(startedAt, undefined, 1, startedAt + 3 * soloMeetingLimit)).toBe(
    startedAt + 3 * soloMeetingLimit + soloMeetingWarning,
  );
  expect(soloMeetingDeadline(startedAt, undefined, 0, startedAt + soloMeetingLimit)).toBe(
    startedAt + soloMeetingLimit,
  );
});
test('scheduled creation time and historical admitted members do not count as call duration or presence', async () => {
  await seed();
  vi.setSystemTime(startedAt + 60 * 60 * 1000);
  expect((await reconcileMeeting(await current())).state.lifecycle?.soloEndsAt).toBeUndefined();
  expect(mocks.listParticipants).not.toHaveBeenCalled();
  vi.setSystemTime(startedAt + soloMeetingLimit - soloMeetingWarning);
  const result = await reconcileMeeting(await current());
  expect(result.ended).toBe(false);
  expect(result.state.lifecycle?.soloEndsAt).toBe(startedAt + soloMeetingLimit);
  expect(result.revision).toBe(1);
});
test('rooms that have never started are unaffected', async () => {
  await seed();
  await db.query('UPDATE rooms SET state=$1 WHERE id=$2', [JSON.stringify(emptyState()), roomId]);
  expect((await reconcileMeeting(await current())).ended).toBe(false);
  expect(mocks.listParticipants).not.toHaveBeenCalled();
});
test('only the remaining guest also gets the solo warning', async () => {
  await seed();
  mocks.listParticipants.mockResolvedValue([{ identity: 'guest' }]);
  expect((await reconcileMeeting(await current())).state.lifecycle?.soloEndsAt).toBe(
    startedAt + soloMeetingLimit,
  );
});
test('a second connected person cancels the warning and keeps a call running past two hours', async () => {
  await seed({ startedAt, soloEndsAt: startedAt + soloMeetingLimit });
  vi.setSystemTime(startedAt + soloMeetingLimit);
  mocks.listParticipants.mockResolvedValue([{ identity: 'host' }, { identity: 'guest' }]);
  const result = await reconcileMeeting(await current());
  expect(result.ended).toBe(false);
  expect(result.state.lifecycle?.soloEndsAt).toBeUndefined();
  expect(mocks.deleteRoom).not.toHaveBeenCalled();
});
test('a newly connecting guest has a bounded token grace window, duplicate identities count once', async () => {
  await seed({
    startedAt,
    soloEndsAt: startedAt + soloMeetingLimit,
    pendingTokens: { guest: startedAt + soloMeetingLimit + 60000 },
  });
  vi.setSystemTime(startedAt + soloMeetingLimit);
  expect((await reconcileMeeting(await current())).ended).toBe(false);
  expect((await current()).state.lifecycle?.soloEndsAt).toBeUndefined();
  vi.setSystemTime(startedAt + soloMeetingLimit + 61000);
  const result = await reconcileMeeting(await current());
  expect(result.state.lifecycle?.soloEndsAt).toBe(Date.now() + soloMeetingWarning);
});
test('expired pending connections and unadmitted identities cannot prevent ending', async () => {
  await seed({
    startedAt,
    soloEndsAt: startedAt + soloMeetingLimit,
    pendingTokens: { guest: startedAt + soloMeetingLimit - 1 },
  });
  vi.setSystemTime(startedAt + soloMeetingLimit);
  mocks.listParticipants.mockResolvedValue([
    { identity: 'host' },
    { identity: 'outsider' },
    { identity: 'host' },
  ]);
  expect((await reconcileMeeting(await current())).ended).toBe(true);
});
test('automatic ending clears shared media and saves exactly one end event under concurrent checks', async () => {
  await seed({ startedAt, soloEndsAt: startedAt + soloMeetingLimit });
  const before = await current();
  before.state.boardPresenter = { id: 'host', name: 'Host' };
  before.state.browser = { url: 'https://example.com', sharedBy: 'host', name: 'Host' };
  await db.query('UPDATE rooms SET state=$1 WHERE id=$2', [JSON.stringify(before.state), roomId]);
  vi.setSystemTime(startedAt + soloMeetingLimit);
  await Promise.all([reconcileMeeting(await current()), reconcileMeeting(await current())]);
  const result = await current();
  expect(result.ended).toBe(true);
  expect(result.state.lifecycle?.endedAutomatically).toBe(true);
  expect(result.state.lifecycle?.mediaClosed).toBe(true);
  expect(result.state.transcriptClosedAt).toBe(Date.now());
  expect(result.state.browser).toBeNull();
  expect(result.state.boardPresenter).toBeNull();
  expect((await db.query("SELECT * FROM events WHERE kind='end'")).rows).toHaveLength(1);
  expect(mocks.deleteRoom).toHaveBeenCalledWith(roomId);
});
test('an empty expired room closes on the next server check, including missing media rooms', async () => {
  await seed();
  vi.setSystemTime(startedAt + soloMeetingLimit);
  mocks.listParticipants.mockRejectedValue({ code: 'not_found' });
  mocks.deleteRoom.mockRejectedValue({ code: 'not_found' });
  expect((await reconcileMeeting(await current())).ended).toBe(true);
  expect((await current()).state.lifecycle?.mediaClosed).toBe(true);
});
test('an unavailable media service cannot cause an active call to be ended', async () => {
  await seed({ startedAt, soloEndsAt: startedAt + soloMeetingLimit });
  vi.setSystemTime(startedAt + soloMeetingLimit);
  mocks.listParticipants.mockRejectedValue(new Error('Connection unavailable'));
  expect((await reconcileMeeting(await current())).ended).toBe(false);
  expect(mocks.deleteRoom).not.toHaveBeenCalled();
});
test('media shutdown is retried after a recoverable failure while the room stays ended', async () => {
  await seed({ startedAt, soloEndsAt: startedAt + soloMeetingLimit });
  vi.setSystemTime(startedAt + soloMeetingLimit);
  mocks.deleteRoom.mockRejectedValueOnce(new Error('Temporary outage'));
  await reconcileMeeting(await current());
  expect((await current()).ended).toBe(true);
  expect((await current()).state.lifecycle?.mediaClosed).toBeUndefined();
  vi.setSystemTime(Date.now() + 16000);
  await reconcileMeeting(await current());
  expect((await current()).state.lifecycle?.mediaClosed).toBe(true);
});

test('normal token entry starts a new scheduled call once and reconnection preserves the start', async () => {
  await seed();
  await db.query('UPDATE rooms SET state=$1 WHERE id=$2', [JSON.stringify(emptyState()), roomId]);
  const sendToken = () =>
    tokenRoute(
      new Request('http://localhost:3000/api/meetings/' + roomId + '/token', {
        method: 'POST',
        headers: { Origin: 'http://localhost:3000', 'Content-Type': 'application/json' },
        body: '{}',
      }),
      { params: Promise.resolve({ id: roomId }) },
    );
  const first = await sendToken();
  expect(first.status).toBe(200);
  const start = (await current()).state.lifecycle!.startedAt;
  expect(start).toBe(Date.now());
  vi.setSystemTime(Date.now() + 60000);
  expect((await sendToken()).status).toBe(200);
  expect((await current()).state.lifecycle?.startedAt).toBe(start);
});
test('state polling returns a warning instead of 304, then ends the room and rejects new access', async () => {
  await seed();
  const first = await stateRoute(
    new Request('http://localhost:3000/api/meetings/' + roomId + '/state', {
      headers: { 'If-None-Match': '"host:0"' },
    }),
    { params: Promise.resolve({ id: roomId }) },
  );
  expect(first.status).toBe(200);
  expect((await first.json()).meeting.state.lifecycle.soloEndsAt).toBe(
    startedAt + soloMeetingLimit,
  );
  vi.setSystemTime(startedAt + soloMeetingLimit);
  const ended = await stateRoute(
    new Request('http://localhost:3000/api/meetings/' + roomId + '/state', {
      headers: { 'If-None-Match': first.headers.get('etag')! },
    }),
    { params: Promise.resolve({ id: roomId }) },
  );
  expect(ended.status).toBe(200);
  expect((await ended.json()).meeting.ended).toBe(true);
  await expect(
    authorize(roomId, { id: 'host', name: 'Host', account: false }),
  ).rejects.toMatchObject({ status: 410 });
});
