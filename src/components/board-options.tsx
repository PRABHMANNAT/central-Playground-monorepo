'use client';
import { ChevronRight, Grid2X2, SlidersHorizontal, Trash2, Workflow } from 'lucide-react';

export function BoardOptions({
  width,
  onWidthChange,
  strokeDisabled,
  disabled,
  snap,
  onSnapChange,
  onDiagram,
  onClear,
  canClear,
}: {
  width: number;
  onWidthChange: (width: number) => void;
  strokeDisabled: boolean;
  disabled: boolean;
  snap: boolean;
  onSnapChange: () => void;
  onDiagram: () => void;
  onClear?: () => void;
  canClear: boolean;
}) {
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
          aria-label="Snap new marks to grid"
          aria-pressed={snap}
          disabled={disabled}
          onClick={onSnapChange}
        >
          <Grid2X2 size={18} aria-hidden="true" />
          <span>Snap to grid</span>
          <span className="board-option-state" aria-hidden="true">
            {snap ? 'On' : 'Off'}
          </span>
        </button>
        <button
          type="button"
          className="board-option-action"
          aria-label="Diagram templates"
          disabled={disabled}
          onClick={(event) => {
            event.currentTarget.closest('details')!.open = false;
            onDiagram();
          }}
        >
          <Workflow size={18} aria-hidden="true" />
          <span>Insert a diagram</span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
        {onClear && (
          <button
            type="button"
            className="board-option-action board-clear-action"
            aria-label="Clear whiteboard"
            disabled={disabled || !canClear}
            onClick={(event) => {
              event.currentTarget.closest('details')!.open = false;
              onClear();
            }}
          >
            <Trash2 size={17} aria-hidden="true" />
            <span>Clear whiteboard</span>
          </button>
        )}
      </div>
    </details>
  );
}
