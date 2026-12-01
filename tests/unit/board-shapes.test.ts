import { test, expect } from 'vitest';
import {
  drawingPoints,
  snapPoint,
  constrainEndpoint,
  type BoardTool,
} from '../../src/lib/board-geometry';
test('grid snapping and Shift constraints work in negative canvas space', () => {
  expect(snapPoint([-37, 37])).toEqual([-48, 48]);
  expect(constrainEndpoint('ellipse', [0, 0], [-30, 80], true)).toEqual([-80, 80]);
  expect(constrainEndpoint('line', [0, 0], [100, 2], true)[1]).toBeCloseTo(0);
  expect(constrainEndpoint('pen', [0, 0], [100, 2], true)).toEqual([100, 2]);
  expect(constrainEndpoint('arrow', [0, 0], [0, 0], true)).toEqual([0, 0]);
});
test('arrows and elbow connectors keep both endpoints and produce finite geometry even for clicks', () => {
  for (const tool of ['arrow', 'double-arrow', 'connector'] as BoardTool[]) {
    for (const end of [
      [150, 200],
      [0, 0],
      [-60, 30],
    ] as [number, number][]) {
      const points = drawingPoints(tool, [[0, 0], end]);
      expect(points[0]).toEqual([0, 0]);
      expect(points).toContainEqual(end);
      expect(points.flat().every(Number.isFinite)).toBe(true);
    }
  }
  expect(
    drawingPoints('connector', [
      [10, 20],
      [150, 200],
    ])[1],
  ).toEqual([150, 20]);
});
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
