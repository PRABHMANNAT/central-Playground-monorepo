import { paperPoints, isDot } from '@/lib/board-geometry';
import type { Stroke } from '@/lib/types';
export function BoardInk({ stroke }: { stroke: Stroke }) {
  const points = paperPoints(stroke),
    w = stroke.width ?? 4.5,
    title = <title>{stroke.name || 'Participant'}</title>;
  if (stroke.text) {
    const size = stroke.fontSize ?? 24;
    return (
      <text
        fill={stroke.color}
        fontSize={size}
        fontFamily="Manrope, sans-serif"
        xmlSpace="preserve"
      >
        {title}
        {stroke.text.split('\n').map((line, i) => (
          <tspan key={i} x={points[0][0]} y={points[0][1] + size * (1 + i * 1.35)}>
            {line}
          </tspan>
        ))}
      </text>
    );
  }
  return isDot(points) ? (
    <circle cx={points[0][0]} cy={points[0][1]} r={w / 2} fill={stroke.color}>
      {title}
    </circle>
  ) : (
    <polyline
      points={points.map((p) => p.join(',')).join(' ')}
      fill="none"
      stroke={stroke.color}
      strokeWidth={w}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {title}
    </polyline>
  );
}
