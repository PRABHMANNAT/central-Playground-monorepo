import type { Stroke } from './types';
export const boardWidth = 1600,
  boardHeight = 900;
export type BoardTool = 'pen' | 'line' | 'rectangle';
export type Point = [number, number];
export function drawingPoints(tool: BoardTool, points: Point[]): Point[] {
  const first = points[0],
    last = points[points.length - 1];
  if (tool === 'rectangle') return [first, [last[0], first[1]], last, [first[0], last[1]], first];
  if (tool === 'line' || points.length === 1) return [first, last];
  return points;
}
export function paperPoints(stroke: Pick<Stroke, 'points' | 'wide' | 'world'>): Point[] {
  if (stroke.world) return stroke.points.map(([x, y]) => [x, y]);
  // Earlier rooms used a square sheet. Center it without stretching the ink.
  return stroke.points.map(([x, y]) => [
    stroke.wide ? x * boardWidth : (boardWidth - boardHeight) / 2 + x * boardHeight,
    y * boardHeight,
  ]);
}
export type BoardRect = { x: number; y: number; width: number; height: number };
export function inkBounds(strokes: Stroke[]): BoardRect {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  for (const stroke of strokes) {
    const pad = (stroke.width ?? 4.5) / 2 + 24;
    for (const [x, y] of paperPoints(stroke)) {
      left = Math.min(left, x - pad);
      top = Math.min(top, y - pad);
      right = Math.max(right, x + pad);
      bottom = Math.max(bottom, y + pad);
    }
  }
  return Number.isFinite(left)
    ? { x: left, y: top, width: right - left, height: bottom - top }
    : { x: 0, y: 0, width: boardWidth, height: boardHeight };
}

// Parametric clipping keeps off-page drawing coordinates out of a cropped PDF.
export function clipSegment(a: Point, b: Point, area: BoardRect): [Point, Point] | null {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  let start = 0,
    end = 1;
  for (const [p, q] of [
    [-dx, a[0] - area.x],
    [dx, area.x + area.width - a[0]],
    [-dy, a[1] - area.y],
    [dy, area.y + area.height - a[1]],
  ]) {
    if (p === 0) {
      if (q < 0) return null;
    } else if (p < 0) start = Math.max(start, q / p);
    else end = Math.min(end, q / p);
    if (start > end) return null;
  }
  return [
    [a[0] + start * dx, a[1] + start * dy],
    [a[0] + end * dx, a[1] + end * dy],
  ];
}
export function isDot(points: Point[]) {
  return points.every((p) => p[0] === points[0][0] && p[1] === points[0][1]);
}
