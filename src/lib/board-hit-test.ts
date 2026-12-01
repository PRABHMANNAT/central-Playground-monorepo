import { paperPoints, clipSegment, type Point } from './board-geometry';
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
export function pickStroke(strokes: Stroke[], point: Point, radius: number) {
  return strokes.findLast((stroke) => {
    const points = paperPoints(stroke),
      first = points[0],
      last = points.at(-1)!;
    if (stroke.text || (points.length > 3 && first[0] === last[0] && first[1] === last[1])) {
      const xs = points.map((p) => p[0]),
        ys = points.map((p) => p[1]);
      if (
        point[0] >= Math.min(...xs) &&
        point[0] <= Math.max(...xs) &&
        point[1] >= Math.min(...ys) &&
        point[1] <= Math.max(...ys)
      )
        return true;
    }
    return hitStroke(stroke, point, radius);
  });
}
export function hitStroke(stroke: Stroke, point: Point, radius: number, previous: Point = point) {
  const points = paperPoints(stroke),
    r = radius + (stroke.width ?? 4.5) / 2;
  if (stroke.text)
    return !!clipSegment(previous, point, {
      x: points[0][0] - r,
      y: points[0][1] - r,
      width: Math.abs(points.at(-1)![0] - points[0][0]) + 2 * r,
      height: Math.abs(points.at(-1)![1] - points[0][1]) + 2 * r,
    });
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
