import { test, expect } from 'vitest';
import { hitStroke } from '../../src/lib/board-hit-test';
import { stroke } from '../../src/lib/actions/stroke';
import { clearBoard } from '../../src/lib/actions/clear-board';
import { context } from './fixtures';
test('eraser sweeps hit crossings, thin lines and dots without touching distant ink', () => {
  const mark = {
    id: crypto.randomUUID(),
    author: 'guest',
    color: '#171717',
    world: true,
    points: [
      [0, 0],
      [100, 0],
    ],
    width: 2,
  };
  expect(hitStroke(mark, [50, 2], 2)).toBe(true);
  expect(hitStroke(mark, [50, 20], 2)).toBe(false);
  expect(hitStroke(mark, [50, 40], 2, [50, -40])).toBe(true);
  expect(
    hitStroke(
      {
        ...mark,
        points: [
          [5, 5],
          [5, 5],
        ],
      },
      [5, 5],
      1,
    ),
  ).toBe(true);
});
test('shared erasure is reversible by its actor, preserves authors and cannot cross a clear epoch', async () => {
  const c = context(),
    id = crypto.randomUUID();
  await stroke(c, {
    type: 'stroke',
    id,
    world: true,
    color: '#171717',
    points: [
      [0, 0],
      [100, 100],
    ],
  });
  c.person.id = 'other';
  await stroke(c, { type: 'board-erase', ids: [id], epoch: 0 });
  expect(c.room.state.strokes).toHaveLength(0);
  c.person.id = 'guest';
  await expect(stroke(c, { type: 'board-restore', epoch: 0 })).rejects.toThrow();
  c.person.id = 'other';
  await stroke(c, { type: 'board-restore', epoch: 0 });
  expect(c.room.state.strokes[0].author).toBe('guest');
  await stroke(c, { type: 'board-erase', ids: [id], epoch: 0 });
  await clearBoard(c, { type: 'clear-board' });
  await expect(stroke(c, { type: 'board-restore', epoch: 0 })).rejects.toThrow();
});
