import { beforeAll, afterAll, test, expect, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { schema } from '../../src/lib/schema';

const mocks = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock('../../src/lib/db', () => ({ query: mocks.query }));
import { listMeetingHistory } from '../../src/lib/meeting-history';

let db: PGlite;
const now = 1_800_000_000_000;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(schema);
  mocks.query.mockImplementation(
    async (sql: string, params: unknown[]) => (await db.query(sql, params)).rows,
  );
  await db.exec(
    "INSERT INTO people(id,name) VALUES('alice','Alice'),('bob','Bob'),('outsider','Outsider')",
  );
  for (let i = 0; i < 35; i++) {
    const id = 'meeting-' + String(i).padStart(2, '0');
    const created = now - i * 120000;
    const ended = i >= 3 && i < 23;
    const state = ended
      ? { lifecycle: { startedAt: created }, transcriptClosedAt: created + 90000 }
      : {};
    await db.query(
      'INSERT INTO rooms(id,title,host,created,ended,state,scheduled_at) VALUES($1,$2,$3,$4,$5,$6,$7)',
      [
        id,
        i === 34 ? '100% review_notes' : 'Design session ' + i,
        i === 0 ? 'bob' : 'alice',
        created,
        ended,
        JSON.stringify(state),
        i < 3 ? now + (3 - i) * 3600000 : null,
      ],
    );
    await db.query(
      "INSERT INTO members(room,person,status,joined) VALUES($1,'alice','admitted',$2)",
      [id, created],
    );
  }
  await db.exec(`
    INSERT INTO members(room,person,status,joined) VALUES('meeting-00','bob','admitted',1),('meeting-00','outsider','waiting',1);
    INSERT INTO rooms(id,title,host,created,state) VALUES('private','Private meeting','outsider',1,'{}'),('waiting','Waiting meeting','outsider',2,'{}'),('denied','Denied meeting','outsider',3,'{}');
    INSERT INTO members(room,person,status,joined) VALUES('private','outsider','admitted',1),('waiting','alice','waiting',1),('denied','alice','denied',1);
  `);
});
afterAll(async () => {
  await db.close();
});
const list = (params = '', person = 'alice') =>
  listMeetingHistory(person, new URLSearchParams(params), now);

test('homepage preview stays at four while pagination reaches history beyond thirty without duplicates', async () => {
  const preview = await list('limit=4');
  expect(preview.meetings).toHaveLength(4);
  expect(preview.total).toBe(35);
  expect(preview.meetings.slice(0, 3).map((meeting) => meeting.id)).toEqual([
    'meeting-02',
    'meeting-01',
    'meeting-00',
  ]);
  const first = await list('limit=20');
  const second = await list('limit=20&page=2');
  const ids = [...first.meetings, ...second.meetings].map((meeting) => meeting.id);
  expect(ids).toHaveLength(35);
  expect(new Set(ids).size).toBe(35);
  expect(ids.at(-1)).toBe('meeting-34');
  expect((await list()).meetings).toHaveLength(30);
  expect((await list('limit=20&page=999')).page).toBe(2);
});

test('history includes only admitted memberships and details count admitted people', async () => {
  const alice = await list();
  expect(alice.counts).toEqual({ all: 35, upcoming: 3, available: 12, ended: 20 });
  const hosted = alice.meetings.find((meeting) => meeting.id === 'meeting-00')!;
  expect(hosted.hostName).toBe('Bob');
  expect(hosted.participantCount).toBe(2);
  expect((await list('', 'bob')).meetings.map((meeting) => meeting.id)).toEqual(['meeting-00']);
  expect((await list('', 'outsider')).meetings.map((meeting) => meeting.id)).toEqual(['private']);
  const completed = alice.meetings.find((meeting) => meeting.id === 'meeting-03')!;
  expect(Number.isFinite(completed.startedAt)).toBe(true);
  expect(completed.endedAt! - completed.startedAt!).toBe(90000);
});

test('status filters and case-insensitive literal searches apply before pagination', async () => {
  expect((await list('status=ended&limit=5&page=2')).meetings).toHaveLength(5);
  expect((await list('status=upcoming')).total).toBe(3);
  expect((await list('status=available')).total).toBe(12);
  expect((await list('q=DESIGN%20SESSION%2034')).total).toBe(0);
  expect((await list('q=DESIGN%20SESSION%203')).total).toBe(5);
  expect((await list('q=%25')).total).toBe(1);
  expect((await list('q=_')).meetings[0].title).toBe('100% review_notes');
  expect((await list("q=' OR 1=1")).total).toBe(0);
  expect((await list('q=missing&page=8')).page).toBe(1);
});

test('invalid pagination and filters are rejected instead of producing unbounded queries', async () => {
  for (const params of [
    'limit=0',
    'limit=51',
    'page=0',
    'page=1.5',
    'status=private',
    'q=' + 'a'.repeat(101),
  ]) {
    await expect(list(params)).rejects.toThrow();
  }
});
