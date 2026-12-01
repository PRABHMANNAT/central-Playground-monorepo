import { test, expect } from 'vitest';
import { hitStroke, pickStroke } from '../../src/lib/board-hit-test';
import { drawingPoints } from '../../src/lib/board-geometry';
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

test('text labels can be erased by a sweep and selected above overlapping shapes', () => {
  const label = {
    id: crypto.randomUUID(),
    author: 'guest',
    color: '#9333EA',
    world: true,
    text: 'Review',
    fontSize: 24,
    points: [
      [20, 20],
      [120, 60],
    ],
  };
  expect(hitStroke(label, [140, 40], 2, [0, 40])).toBe(true);
  expect(hitStroke(label, [140, 80], 2, [0, 80])).toBe(false);
  const box = {
    ...label,
    id: crypto.randomUUID(),
    text: undefined,
    points: [
      [0, 0],
      [150, 0],
      [150, 100],
      [0, 100],
      [0, 0],
    ],
  };
  expect(pickStroke([box, label], [50, 35], 2)?.id).toBe(label.id);
  expect(pickStroke([box, label], [50, 85], 2)?.id).toBe(box.id);
});

test('closed shape selection tolerates floating point closure without selecting empty corners', () => {
  for (const tool of ['ellipse', 'diamond', 'triangle'] as const) {
    const mark = {
      id: crypto.randomUUID(),
      author: 'guest',
      color: '#2563EB',
      world: true,
      points: drawingPoints(tool, [
        [-100, -100],
        [100, 100],
      ]),
    };
    expect(pickStroke([mark], [0, 0], 2)?.id).toBe(mark.id);
    expect(pickStroke([mark], [-95, -95], 2)).toBeUndefined();
  }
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
