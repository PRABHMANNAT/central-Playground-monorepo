'use client';
import { useId } from 'react';
import { Grid2X2, SlidersHorizontal } from 'lucide-react';

export function BoardOptions({
  width,
  onWidthChange,
  strokeDisabled,
  disabled,
  snap,
  onSnapChange,
}: {
  width: number;
  onWidthChange: (width: number) => void;
  strokeDisabled: boolean;
  disabled: boolean;
  snap: boolean;
  onSnapChange: () => void;
}) {
  const snapHint = useId();
  return (
    <details className="board-popover board-options">
      <summary
        aria-label="Drawing options"
        title="Drawing options"
        aria-disabled={disabled}
        onClick={(event) => {
          if (disabled) event.preventDefault();
        }}
      >
        <SlidersHorizontal size={19} aria-hidden="true" />
        <span>Options</span>
      </summary>
      <div className="board-popover-body">
        <strong>Drawing options</strong>
        <fieldset className="board-weight-options" disabled={disabled || strokeDisabled}>
          <legend>Stroke weight</legend>
          <div role="group" aria-label="Stroke weight">
            {(
              [
                [2, 'Fine'],
                [4, 'Medium'],
                [9, 'Bold'],
              ] as const
            ).map(([value, label]) => (
              <button
                type="button"
                key={value}
                aria-label={`${label} stroke`}
                aria-pressed={width === value}
                onClick={() => onWidthChange(value)}
              >
                <span
                  className="board-weight-sample"
                  style={{ height: value / 2 }}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          className="board-option-action"
          role="switch"
          aria-label="Snap to grid"
          aria-checked={snap}
          aria-describedby={snapHint}
          disabled={disabled}
          onClick={onSnapChange}
        >
          <Grid2X2 size={18} aria-hidden="true" />
          <span className="board-option-copy">
            <strong>Snap to grid</strong>
            <small id={snapHint}>New drawings and text line up with the nearest grid dots.</small>
          </span>
          <span className="board-option-switch" aria-hidden="true" />
        </button>
      </div>
    </details>
  );
}
