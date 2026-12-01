import type { Stroke } from './types';
export const boardWidth = 1600,
  boardHeight = 900;
export type BoardTool =
  | 'pen'
  | 'line'
  | 'rectangle'
  | 'ellipse'
  | 'triangle'
  | 'diamond'
  | 'hexagon'
  | 'rounded'
  | 'parallelogram'
  | 'trapezoid'
  | 'chevron'
  | 'document'
  | 'database'
  | 'arrow'
  | 'double-arrow'
  | 'connector'
  | 'step-connector';
export type Point = [number, number];
export const boardGrid = 24;
export function snapPoint(point: Point, step = boardGrid): Point {
  return point.map((value) => Math.round(value / step) * step) as Point;
}
export function constrainEndpoint(
  tool: BoardTool,
  start: Point,
  end: Point,
  shift: boolean,
): Point {
  if (!shift || tool === 'pen') return end;
  const dx = end[0] - start[0],
    dy = end[1] - start[1];
  if (['line', 'arrow', 'double-arrow', 'connector', 'step-connector'].includes(tool)) {
    const angle = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI) / 4,
      length = Math.hypot(dx, dy);
    return [start[0] + Math.cos(angle) * length, start[1] + Math.sin(angle) * length];
  }
  const side = Math.max(Math.abs(dx), Math.abs(dy));
  return [start[0] + (dx < 0 ? -side : side), start[1] + (dy < 0 ? -side : side)];
}
export function drawingPoints(tool: BoardTool, points: Point[]): Point[] {
  const first = points[0],
    last = points[points.length - 1];
  if (
    tool === 'arrow' ||
    tool === 'double-arrow' ||
    tool === 'connector' ||
    tool === 'step-connector'
  ) {
    let route: Point[] = [first, last];
    if (tool === 'connector') route = [first, [last[0], first[1]], last];
    if (tool === 'step-connector') {
      const midX = (first[0] + last[0]) / 2;
      route = [first, [midX, first[1]], [midX, last[1]], last];
    }
    const from = route.slice(0, -1).findLast((p) => p[0] !== last[0] || p[1] !== last[1]) ?? first;
    const head = arrowHead(from, last);
    return tool === 'double-arrow'
      ? [...route, ...head, first, ...arrowHead(last, first)]
      : [...route, ...head];
  }
  const x = Math.min(first[0], last[0]),
    y = Math.min(first[1], last[1]);
  const w = Math.abs(last[0] - first[0]),
    h = Math.abs(last[1] - first[1]);
  if (tool === 'ellipse')
    return Array.from(
      { length: 65 },
      (_, i) =>
        [
          x + w / 2 + (Math.cos((i * Math.PI) / 32) * w) / 2,
          y + h / 2 + (Math.sin((i * Math.PI) / 32) * h) / 2,
        ] as Point,
    );
  if (tool === 'document') {
    const wave = h * 0.12;
    const edge = Array.from({ length: 17 }, (_, i): Point => {
      const t = i / 16;
      return [x + w * (1 - t), y + h - wave + wave * Math.sin(t * Math.PI * 2)];
    });
    return [[x, y], [x + w, y], ...edge, [x, y]];
  }
  if (tool === 'database') {
    const rx = w / 2;
    const ry = Math.min(h * 0.16, w * 0.2);
    const top = y + ry;
    function arc(cy: number, start: number, end: number) {
      return Array.from({ length: 17 }, (_, i): Point => {
        const angle = start + ((end - start) * i) / 16;
        return [x + rx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry];
      });
    }
    const rim = arc(top, Math.PI, 0);
    // Retrace the inner rim so it does not split the outline for hit testing.
    return [
      ...arc(top, Math.PI, 2 * Math.PI),
      ...arc(y + h - ry, 0, Math.PI),
      ...rim,
      ...rim.slice(0, -1).reverse(),
    ];
  }
  const polygons: Partial<Record<BoardTool, Point[]>> = {
    triangle: [
      [0.5, 0],
      [1, 1],
      [0, 1],
    ],
    diamond: [
      [0.5, 0],
      [1, 0.5],
      [0.5, 1],
      [0, 0.5],
    ],
    hexagon: [
      [0.25, 0],
      [0.75, 0],
      [1, 0.5],
      [0.75, 1],
      [0.25, 1],
      [0, 0.5],
    ],
    parallelogram: [
      [0.2, 0],
      [1, 0],
      [0.8, 1],
      [0, 1],
    ],
    trapezoid: [
      [0, 0],
      [1, 0],
      [0.9, 1],
      [0.1, 1],
    ],
    chevron: [
      [0, 0],
      [0.58, 0],
      [1, 0.5],
      [0.58, 1],
      [0, 1],
      [0.42, 0.5],
    ],
  };
  const polygon = polygons[tool];
  if (polygon) return [...polygon, polygon[0]].map(([a, b]) => [x + a * w, y + b * h]);
  if (tool === 'rounded') {
    const r = Math.min(w / 2, h / 2, 24);
    return [
      [x + w - r, y + r],
      [x + w - r, y + h - r],
      [x + r, y + h - r],
      [x + r, y + r],
    ]
      .flatMap(([cx, cy], corner) =>
        Array.from({ length: 9 }, (_, i) => {
          const angle = ((-90 + corner * 90 + (i * 90) / 8) * Math.PI) / 180;
          return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as Point;
        }),
      )
      .concat([[x + w - r, y]]);
  }
  if (tool === 'rectangle') return [first, [last[0], first[1]], last, [first[0], last[1]], first];
  if (tool === 'line' || points.length === 1) return [first, last];
  return points;
}
function arrowHead(from: Point, to: Point): Point[] {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const length = Math.min(22, Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.3);
  const side = (offset: number): Point => [
    to[0] - Math.cos(angle + offset) * length,
    to[1] - Math.sin(angle + offset) * length,
  ];
  return [side(0.5), to, side(-0.5), to];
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
export function inkBounds(
  strokes: Pick<Stroke, 'points' | 'wide' | 'world' | 'width'>[],
): BoardRect {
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
