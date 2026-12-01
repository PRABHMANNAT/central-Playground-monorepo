import { paperPoints, type Point } from './board-geometry';
import type { Stroke } from './types';
function distance(p: Point, a: Point, b: Point) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = dx * dx + dy * dy;
  const t = length
    ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length))
    : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
function crosses(a: Point, b: Point, c: Point, d: Point) {
  const cross = (x: Point, y: Point, z: Point) =>
    (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]);
  return cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;
}
export function hitStroke(stroke: Stroke, point: Point, radius: number, previous: Point = point) {
  const points = paperPoints(stroke),
    r = radius + (stroke.width ?? 4.5) / 2;
  return points.some((b, i) => {
    const a = points[Math.max(0, i - 1)];
    return (
      crosses(a, b, previous, point) ||
      Math.min(
        distance(point, a, b),
        distance(previous, a, b),
        distance(a, previous, point),
        distance(b, previous, point),
      ) <= r
    );
  });
}
