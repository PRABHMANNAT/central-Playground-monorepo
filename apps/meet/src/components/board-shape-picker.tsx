'use client';
import {
  Shapes,
  Square,
  Circle,
  Triangle,
  Diamond,
  Hexagon,
  RectangleHorizontal,
  ArrowUpRight,
  MoveHorizontal,
  CornerDownRight,
  ChevronRight,
  Database,
  FileText,
  createLucideIcon,
} from 'lucide-react';
import type { BoardTool } from '@/lib/board-geometry';

const Trapezoid = createLucideIcon('Trapezoid', [
  ['path', { d: 'M3 5h18l-3 14H6L3 5Z', key: 'outline' }],
]);
const StepConnector = createLucideIcon('StepConnector', [
  ['path', { d: 'M3 6h9v12h9m-4-4 4 4-4 4', key: 'arrow' }],
]);

const shapes = [
  ['rectangle', 'Rectangle', Square],
  ['rounded', 'Rounded rectangle', RectangleHorizontal],
  ['ellipse', 'Ellipse', Circle],
  ['triangle', 'Triangle', Triangle],
  ['diamond', 'Diamond', Diamond],
  ['hexagon', 'Hexagon', Hexagon],
  ['parallelogram', 'Parallelogram', RectangleHorizontal],
  ['trapezoid', 'Trapezoid', Trapezoid],
  ['chevron', 'Chevron', ChevronRight],
  ['document', 'Document', FileText],
  ['database', 'Database', Database],
  ['arrow', 'Arrow', ArrowUpRight],
  ['double-arrow', 'Double arrow', MoveHorizontal],
  ['connector', 'Elbow connector', CornerDownRight],
  ['step-connector', 'Step connector', StepConnector],
] as const;
export function BoardShapePicker({
  tool,
  onChange,
  disabled,
}: {
  tool: string;
  onChange: (tool: BoardTool) => void;
  disabled: boolean;
}) {
  const selected = shapes.find(([id]) => id === tool);
  const Icon = selected?.[2] ?? Shapes;
  return (
    <details className="board-popover board-shapes">
      <summary
        aria-label="Shapes and connectors"
        title={selected ? `Shapes · ${selected[1]}` : 'Shapes and connectors'}
        data-active={!!selected}
        aria-disabled={disabled}
        onClick={(event) => {
          if (disabled) event.preventDefault();
        }}
      >
        <Icon size={19} aria-hidden="true" />
        <span>{selected?.[1] ?? 'Shapes'}</span>
      </summary>
      <div className="board-popover-body">
        <strong>Shapes & connectors</strong>
        <div className="board-shape-grid">
          {shapes.map(([id, label, Icon]) => (
            <button
              type="button"
              key={id}
              disabled={disabled}
              aria-label={label}
              aria-pressed={tool === id}
              onClick={(event) => {
                onChange(id);
                const menu = event.currentTarget.closest('details');
                if (menu) menu.open = false;
              }}
            >
              <Icon size={17} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>
    </details>
  );
}
