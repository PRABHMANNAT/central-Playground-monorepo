import { test, expect } from 'vitest';
import { stroke } from '../../src/lib/actions/stroke';
import { clearBoard } from '../../src/lib/actions/clear-board';
import { actionInput } from '../../src/lib/schemas';
import { context } from './fixtures';
import { clipSegment, inkBounds, paperPoints } from '../../src/lib/board-geometry';
import { boardColors } from '../../src/lib/board-palette';
test('labels retain bounded text and font metadata alongside authenticated ink', async () => {
  const c = context(),
    a = actionInput.parse({
      type: 'stroke',
      id: crypto.randomUUID(),
      world: true,
      points: [
        [0, 0],
        [160, 60],
      ],
      color: '#2563EB',
      text: 'Decision\nNext step',
      fontSize: 24,
    });
  await stroke(c, a);
  expect(c.room.state.strokes[0]).toMatchObject({
    text: 'Decision\nNext step',
    fontSize: 24,
    author: 'guest',
  });
  expect(actionInput.safeParse({ ...a, fontSize: 200 }).success).toBe(false);
  expect(actionInput.safeParse({ ...a, text: 'a'.repeat(241) }).success).toBe(false);
});
test('standard and custom colors validate while SVG/CSS injection is rejected', () => {
  const mark = {
    type: 'stroke',
    id: crypto.randomUUID(),
    world: true,
    points: [
      [0, 0],
      [10, 10],
    ],
  };
  expect(boardColors).toHaveLength(12);
  for (const color of [...boardColors.map((c) => c.hex), '#a1B2c3', '#FFFFFF'])
    expect(actionInput.safeParse({ ...mark, color }).success).toBe(true);
  for (const color of ['red', '#fff', 'url(#ink)', '#12345678'])
    expect(actionInput.safeParse({ ...mark, color }).success).toBe(false);
});
test('retried strokes are idempotent and retain authenticated authorship', async () => {
  const c = context();
  const a = {
    type: 'stroke' as const,
    id: crypto.randomUUID(),
    color: '#FF7548' as const,
    points: [
      [0, 0],
      [1, 1],
    ] as [number, number][],
  };
  await stroke(c, a);
  await stroke(c, a);
  expect(c.room.state.strokes).toHaveLength(1);
  expect(c.room.state.strokes[0].author).toBe('guest');
  await clearBoard(c, { type: 'clear-board' });
  expect(c.room.state.strokes).toHaveLength(0);
});
test('non-normalized drawing coordinates are rejected', () => {
  expect(
    actionInput.safeParse({
      type: 'stroke',
      id: crypto.randomUUID(),
      color: '#FF7548',
      points: [
        [0, 0],
        [2, 1],
      ],
    }).success,
  ).toBe(false);
});

test('off-sheet ink retains its world position from preview to saved stroke', async () => {
  const c = context();
  const id = crypto.randomUUID();
  const points = [
    [-3200, 4300],
    [-3000, 4400],
  ];
  await stroke(
    c,
    actionInput.parse({ type: 'board-preview', id, world: true, epoch: 0, width: 4, points }),
  );
  expect(c.room.state.boardPreviews?.guest).toMatchObject({ world: true, points });
  await stroke(
    c,
    actionInput.parse({ type: 'stroke', id, world: true, points, color: '#171717', width: 4 }),
  );
  expect(paperPoints(c.room.state.strokes[0])).toEqual(points);
  expect(inkBounds(c.room.state.strokes)).toEqual({ x: -3226, y: 4274, width: 252, height: 152 });
  expect(
    paperPoints({
      points: [
        [0, 0],
        [1, 1],
      ],
    }),
  ).toEqual([
    [350, 0],
    [1250, 900],
  ]);
  expect(
    paperPoints({
      wide: true,
      points: [
        [0, 0],
        [1, 1],
      ],
    }),
  ).toEqual([
    [0, 0],
    [1600, 900],
  ]);
});

test('a PDF crop keeps crossing segments and omits marks outside the selection', () => {
  const area = { x: -25, y: 20, width: 50, height: 40 };
  expect(clipSegment([-50, 40], [50, 40], area)).toEqual([
    [-25, 40],
    [25, 40],
  ]);
  expect(clipSegment([0, 80], [0, 0], area)).toEqual([
    [0, 60],
    [0, 20],
  ]);
  expect(clipSegment([30, 40], [50, 40], area)).toBeNull();
  expect(clipSegment([0, 30], [0, 30], area)).toEqual([
    [0, 30],
    [0, 30],
  ]);
});

test('only the presenter or host can stop presenting, and the canvas survives stopping', async () => {
  const c = context();
  await stroke(c, { type: 'board-share', active: true });
  expect(c.room.state.boardPresenter).toEqual({ id: 'guest', name: 'Guest' });
  c.person = { id: 'other', name: 'Other', account: false };
  await expect(stroke(c, { type: 'board-share', active: false })).rejects.toThrow();
  c.person.id = c.room.host;
  await stroke(c, { type: 'board-share', active: false });
  expect(c.room.state.boardPresenter).toBeNull();
});
test('committed ink clears its preview, undo is scoped to the author, and clearing rejects stale drafts', async () => {
  const c = context(),
    id = crypto.randomUUID(),
    points: [number, number][] = [
      [0, 0],
      [1, 1],
    ];
  const mark = {
    type: 'stroke' as const,
    id,
    points,
    color: '#171717' as const,
    width: 4,
    wide: true,
    epoch: 0,
  };
  const preview = { type: 'board-preview' as const, id, points, width: 4, epoch: 0 };
  await stroke(c, preview);
  expect(c.room.state.boardPreviews?.guest.name).toBe('Guest');
  await stroke(c, mark);
  await stroke(c, preview);
  expect(c.room.state.boardPreviews?.guest).toBeUndefined();
  c.person.id = 'other';
  await expect(stroke(c, { type: 'board-undo', id })).rejects.toThrow();
  c.person.id = 'guest';
  await stroke(c, { type: 'board-undo', id });
  expect(c.room.state.strokes).toHaveLength(0);
  await clearBoard(c, { type: 'clear-board' });
  await expect(stroke(c, mark)).rejects.toThrow();
  await stroke(c, preview);
  expect(c.room.state.boardPreviews).toEqual({});
});
