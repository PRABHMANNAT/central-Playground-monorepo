import type { Point } from './board-geometry';
export function labelPoints(text: string, point: Point, size: number): Point[] {
  const lines = text.split('\n');
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d');
  if (ctx) ctx.font = `${size}px Manrope, sans-serif`;
  const width = Math.max(
    size,
    ...lines.map((line) => ctx?.measureText(line).width ?? line.length * size),
  );
  return [point, [point[0] + width + 4, point[1] + size * (lines.length * 1.35 + 0.15)]];
}
