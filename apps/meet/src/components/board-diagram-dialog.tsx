'use client';

import { useId, useMemo, useState } from 'react';
import { ArrowRight, Check, LoaderCircle, Search, Workflow } from 'lucide-react';
import { diagramLayout, diagramTemplates, type DiagramTemplate } from '@/lib/board-templates';
import { BoardInk } from './board-ink';
import { Dialog } from './dialog';

const categories = ['All', 'Workflows', 'Planning', 'Systems'] as const;

export function BoardDiagramDialog({
  busy,
  error,
  onClose,
  onInsert,
}: {
  busy: boolean;
  error: string;
  onClose: () => void;
  onInsert: (template: DiagramTemplate) => void;
}) {
  const group = useId();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const [choice, setChoice] = useState<DiagramTemplate>('flow');
  const layouts = useMemo(
    () => new Map(diagramTemplates.map(({ id }) => [id, diagramLayout(id)])),
    [],
  );
  const term = query.trim().toLowerCase();
  const matches = diagramTemplates.filter(
    (item) =>
      (category === 'All' || item.category === category) &&
      (item.name + ' ' + item.description).toLowerCase().includes(term),
  );
  const selected = matches.find(({ id }) => id === choice) ?? matches[0];

  return (
    <Dialog
      open
      onClose={onClose}
      title="Insert a diagram"
      className="board-diagram-dialog"
      dismissible={!busy}
      headingIcon={
        <span className="board-emblem">
          <Workflow size={19} aria-hidden="true" />
        </span>
      }
    >
      <div className="board-diagram-browser">
        <label className="board-diagram-search">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search diagram templates"
            placeholder="Search diagrams"
            value={query}
            disabled={busy}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="board-diagram-filters" role="group" aria-label="Diagram categories">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={item === category}
              disabled={busy}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="board-template-scroll">
        {matches.length ? (
          <fieldset
            className="board-template-options"
            aria-label="Diagram templates"
            disabled={busy}
          >
            {matches.map((item) => {
              const { bounds, marks } = layouts.get(item.id)!;
              return (
                <label className="board-template-card" key={item.id}>
                  <input
                    type="radio"
                    name={group}
                    checked={selected?.id === item.id}
                    onChange={() => setChoice(item.id)}
                    onFocus={(event) =>
                      event.currentTarget.closest('label')?.scrollIntoView({ block: 'nearest' })
                    }
                  />
                  <span className="board-template-preview" aria-hidden="true">
                    <svg
                      viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
                      focusable="false"
                    >
                      {marks.map((mark, index) => (
                        <BoardInk
                          key={index}
                          stroke={{
                            ...mark,
                            id: String(index),
                            author: '',
                            color: '#343631',
                            world: true,
                          }}
                        />
                      ))}
                    </svg>
                    <span className="board-template-check">
                      <Check size={12} strokeWidth={2.5} />
                    </span>
                  </span>
                  <strong>{item.name}</strong>
                </label>
              );
            })}
          </fieldset>
        ) : (
          <p className="board-diagram-empty" role="status">
            No diagrams match your search.
          </p>
        )}
      </div>
      {error && (
        <p className="board-diagram-error" role="alert">
          {error}
        </p>
      )}
      <div className="board-diagram-footer">
        <div className="board-diagram-selection" aria-live="polite">
          {selected && (
            <>
              <strong>{selected.name}</strong>
              <small>{selected.description}</small>
            </>
          )}
        </div>
        <button
          type="button"
          className="board-primary"
          disabled={busy || !selected}
          onClick={() => selected && onInsert(selected.id)}
        >
          {busy ? 'Inserting…' : 'Insert diagram'}
          {busy ? (
            <LoaderCircle size={15} className="spin" aria-hidden="true" />
          ) : (
            <ArrowRight size={15} aria-hidden="true" />
          )}
        </button>
      </div>
    </Dialog>
  );
}
