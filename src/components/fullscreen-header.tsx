'use client';
import { Minimize2 } from 'lucide-react';
import { Brand } from './brand';
import type { ReactNode, RefObject } from 'react';

export function FullscreenHeader({
  title,
  selected,
  tiles,
  onSelect,
  onExit,
  exitRef,
  recordingStatus,
}: {
  title: string;
  selected: string;
  tiles: { id: string; label: string }[];
  onSelect: (id: string) => void;
  onExit: () => void;
  exitRef: RefObject<HTMLButtonElement | null>;
  recordingStatus?: ReactNode;
}) {
  return (
    <header className="fullscreen-controls">
      <Brand />
      <span className="fullscreen-meeting" title={title}>
        {title}
      </span>
      <div className="fullscreen-actions">
        {recordingStatus}
        {tiles.length > 1 && (
          <select
            aria-label="Choose fullscreen tile"
            value={selected}
            onChange={(event) => onSelect(event.target.value)}
          >
            {tiles.map((tile) => (
              <option key={tile.id} value={tile.id}>
                {tile.label}
              </option>
            ))}
          </select>
        )}
        <button ref={exitRef} className="fullscreen-exit" onClick={onExit}>
          <Minimize2 size={17} aria-hidden="true" />
          <span>Exit fullscreen</span>
        </button>
      </div>
    </header>
  );
}
