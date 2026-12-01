'use client';
import { Check, ChevronDown, Minimize2 } from 'lucide-react';
import { Brand } from './brand';
import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Avatar } from './avatar';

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
  tiles: { id: string; name: string; avatar?: string; source: string; local: boolean }[];
  onSelect: (id: string) => void;
  onExit: () => void;
  exitRef: RefObject<HTMLButtonElement | null>;
  recordingStatus?: ReactNode;
}) {
  const picker = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const current = tiles.find((tile) => tile.id === selected);
  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (picker.current?.open && !picker.current.contains(event.target as Node))
        picker.current.open = false;
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);
  function closePicker() {
    if (picker.current) picker.current.open = false;
    trigger.current?.focus();
  }
  return (
    <header className="fullscreen-controls">
      <Brand />
      <span className="fullscreen-meeting" title={title}>
        {title}
      </span>
      <div className="fullscreen-actions">
        {recordingStatus}
        {current && tiles.length > 1 && (
          <details
            className="presenter-picker"
            ref={picker}
            onBlur={(event) => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
                event.currentTarget.open = false;
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && picker.current?.open) {
                event.preventDefault();
                event.stopPropagation();
                closePicker();
              }
            }}
          >
            <summary
              ref={trigger}
              aria-label={`Choose fullscreen tile, ${current.name}, ${current.source}`}
            >
              <Avatar name={current.name} avatar={current.avatar} />
              <span>
                <strong>{current.name}</strong>
                <small>
                  {current.source}
                  {current.local && ' · You'}
                </small>
              </span>
              <ChevronDown size={15} aria-hidden="true" />
            </summary>
            <div className="presenter-options" role="group" aria-label="Fullscreen tiles">
              {tiles.map((tile) => (
                <button
                  key={tile.id}
                  type="button"
                  aria-pressed={tile.id === selected}
                  onClick={() => {
                    onSelect(tile.id);
                    closePicker();
                  }}
                >
                  <Avatar name={tile.name} avatar={tile.avatar} />
                  <span>
                    <strong>{tile.name}</strong>
                    <small>
                      {tile.source}
                      {tile.local && ' · You'}
                    </small>
                  </span>
                  {tile.id === selected && <Check size={15} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </details>
        )}
        <button ref={exitRef} className="fullscreen-exit" onClick={onExit}>
          <Minimize2 size={17} aria-hidden="true" />
          <span>Exit fullscreen</span>
        </button>
      </div>
    </header>
  );
}
