import { test, expect } from 'vitest';
import { drawingPoints, type BoardTool } from '../../src/lib/board-geometry';
test('closed shapes support reversed drags, stay inside their bounds and close their outlines', () => {
  for (const tool of [
    'ellipse',
    'triangle',
    'diamond',
    'hexagon',
    'rounded',
    'parallelogram',
  ] as BoardTool[]) {
    const points = drawingPoints(tool, [
      [300, 240],
      [100, 80],
    ]);
    expect(points.length).toBeGreaterThan(3);
    for (const [x, y] of points) {
      expect(x).toBeGreaterThanOrEqual(100 - 1e-8);
      expect(x).toBeLessThanOrEqual(300 + 1e-8);
      expect(y).toBeGreaterThanOrEqual(80 - 1e-8);
      expect(y).toBeLessThanOrEqual(240 + 1e-8);
    }
    expect(points[0][0]).toBeCloseTo(points.at(-1)![0]);
    expect(points[0][1]).toBeCloseTo(points.at(-1)![1]);
  }
});
