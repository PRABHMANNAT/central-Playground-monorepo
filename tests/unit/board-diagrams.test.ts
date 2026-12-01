import { test, expect } from 'vitest';
import { createDiagram, diagramTemplates } from '../../src/lib/board-templates';
import { inkBounds } from '../../src/lib/board-geometry';
import { stroke } from '../../src/lib/actions/stroke';
import { context } from './fixtures';
import { actionInput } from '../../src/lib/schemas';
test('group moves preserve authorship, migrate world coordinates and ignore network retries', async () => {
  const c = context(),
    diagram = createDiagram('flow', [800, 450], '#171717');
  await stroke(c, { type: 'board-insert', epoch: 0, ...diagram });
  const before = c.room.state.strokes.map((s) => s.points[0]);
  c.person.id = 'collaborator';
  const move = {
    type: 'board-move' as const,
    id: diagram.marks[0].id,
    operation: crypto.randomUUID(),
    epoch: 0,
    dx: 32,
    dy: -16,
  };
  await stroke(c, move);
  await stroke(c, move);
  expect(c.room.state.strokes.map((s) => s.points[0])).toEqual(
    before.map(([x, y]) => [x + 32, y - 16]),
  );
  expect(c.room.state.strokes.every((s) => s.author === 'guest')).toBe(true);
  await expect(stroke(c, { ...move, epoch: 1, operation: crypto.randomUUID() })).rejects.toThrow();
});
test('templates insert atomically, preserve authenticated authorship and undo as one group', async () => {
  expect(diagramTemplates).toHaveLength(13);
  for (const template of diagramTemplates) {
    const c = context(),
      diagram = createDiagram(template.id, [800, 450], '#2563EB'),
      action = actionInput.parse({ type: 'board-insert', epoch: 0, ...diagram });
    await stroke(c, action);
    await stroke(c, action);
    expect(c.room.state.strokes).toHaveLength(diagram.marks.length);
    expect(
      c.room.state.strokes.every((s) => s.author === 'guest' && s.groupId === diagram.groupId),
    ).toBe(true);
    await stroke(c, { type: 'board-undo', id: diagram.marks[0].id });
    expect(c.room.state.strokes).toHaveLength(0);
  }
});
test('new diagrams skip existing groups near the insertion point and keep nearby free space', async () => {
  const c = context();
  const first = createDiagram('flow', [800, 450], '#171717');
  const distant = createDiagram('org', [10000, 450], '#171717');
  await stroke(c, { type: 'board-insert', epoch: 0, ...first });
  await stroke(c, { type: 'board-insert', epoch: 0, ...distant });

  const inserted = createDiagram('flow', [800, 450], '#171717', c.room.state.strokes);
  const firstBounds = inkBounds(first.marks.map((mark) => ({ ...mark, world: true })));
  const insertedBounds = inkBounds(inserted.marks.map((mark) => ({ ...mark, world: true })));
  expect(insertedBounds.x).toBeCloseTo(firstBounds.x + firstBounds.width);
  expect(insertedBounds.y).toBeCloseTo(firstBounds.y);

  const below = createDiagram('flow', [800, 800], '#171717', c.room.state.strokes);
  const belowBounds = inkBounds(below.marks.map((mark) => ({ ...mark, world: true })));
  expect(belowBounds.x).toBeCloseTo(firstBounds.x);
});
test('diagram batches reject duplicate identifiers, stale canvases and overflow before changing state', async () => {
  const c = context(),
    diagram = createDiagram('flow', [0, 0], '#171717');
  await expect(stroke(c, { type: 'board-insert', epoch: 1, ...diagram })).rejects.toThrow();
  await expect(
    stroke(c, {
      type: 'board-insert',
      epoch: 0,
      ...diagram,
      marks: [diagram.marks[0], diagram.marks[0]],
    }),
  ).rejects.toThrow();
  expect(c.room.state.strokes).toHaveLength(0);
  c.room.state.strokes = Array.from({ length: 499 }, () => ({
    id: crypto.randomUUID(),
    author: 'other',
    color: '#171717',
    points: [
      [0, 0],
      [1, 1],
    ],
  }));
  await expect(stroke(c, { type: 'board-insert', epoch: 0, ...diagram })).rejects.toThrow();
  expect(c.room.state.strokes).toHaveLength(499);
});
