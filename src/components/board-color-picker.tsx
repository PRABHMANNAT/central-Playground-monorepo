'use client';
import type { CSSProperties } from 'react';
import { Palette, Check } from 'lucide-react';
import { boardColors } from '@/lib/board-palette';
export function BoardColorPicker({
  color,
  onChange,
  disabled,
}: {
  color: string;
  onChange: (color: string) => void;
  disabled: boolean;
}) {
  return (
    <details className="board-popover board-colors">
      <summary aria-label="Ink color" title="Ink color">
        <span className="board-current-color" style={{ background: color }} />
        <Palette size={16} aria-hidden="true" />
      </summary>
      <div className="board-popover-body">
        <strong>Ink color</strong>
        <div className="board-color-grid" role="group" aria-label="Standard colors">
          {boardColors.map((item) => (
            <button
              type="button"
              key={item.hex}
              disabled={disabled}
              aria-label={item.name}
              aria-pressed={color.toUpperCase() === item.hex.toUpperCase()}
              onClick={() => onChange(item.hex)}
              style={{ '--swatch': item.hex } as CSSProperties}
            >
              <span style={{ background: item.hex }} />
              {color.toUpperCase() === item.hex.toUpperCase() && (
                <Check size={12} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
        <label className="board-custom-color">
          Custom color
          <input
            type="color"
            aria-label="Custom ink color"
            value={color}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        </label>
      </div>
    </details>
  );
}
