'use client';

import { useId, useRef, useState } from 'react';
import {
  Captions,
  ChartNoAxesColumn,
  ChevronLeft,
  ChevronRight,
  Globe,
  MessageSquare,
  NotebookPen,
  PenLine,
} from 'lucide-react';
import type { Panel } from './panels/types';

const tools = [
  { id: 'chat', label: 'Chat', shortLabel: 'Chat', icon: MessageSquare },
  { id: 'board', label: 'Whiteboard', shortLabel: 'Board', icon: PenLine },
  { id: 'notes', label: 'Notes', shortLabel: 'Notes', icon: NotebookPen },
  { id: 'polls', label: 'Polls', shortLabel: 'Polls', icon: ChartNoAxesColumn },
  { id: 'transcript', label: 'Transcript', shortLabel: 'Transcript', icon: Captions },
  { id: 'browser', label: 'Shared browser', shortLabel: 'Browser', icon: Globe },
] as const;

export type MeetingTool = (typeof tools)[number]['id'];

type MeetingToolsProps = {
  active: Panel | 'board' | null;
  ready: boolean;
  transcribing: boolean;
  onSelect: (tool: MeetingTool, keyboard: boolean) => void;
};

export function MeetingToolButtons({
  active,
  ready,
  transcribing,
  onSelect,
  include,
}: MeetingToolsProps & { include?: readonly MeetingTool[] }) {
  return (
    <>
      {tools
        .filter((tool) => !include || include.includes(tool.id))
        .map(({ id, label, shortLabel, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-label={`Open ${label}`}
            title={label}
            data-tool={id}
            aria-description={
              id === 'transcript' && transcribing ? 'Transcription is on' : undefined
            }
            aria-pressed={active === id}
            disabled={!ready}
            onClick={(event) => onSelect(id, event.detail === 0)}
          >
            <Icon size={18} aria-hidden="true" />
            <span className="rail-label">{label}</span>
            <span className="rail-short-label">{shortLabel}</span>
            {id === 'transcript' && transcribing && (
              <i className="transcript-on" aria-label="Transcription on" />
            )}
          </button>
        ))}
    </>
  );
}

export function MeetingTools({ active, ready, transcribing, onSelect }: MeetingToolsProps) {
  const [expanded, setExpanded] = useState(false);
  const controlsId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <div
      className="meeting-rail"
      data-expanded={expanded}
      role="group"
      aria-label="Meeting tools"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && expanded) {
          event.preventDefault();
          event.stopPropagation();
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="rail-tools" data-expanded={expanded}>
        <div className="rail-header">
          <button
            ref={toggle}
            type="button"
            className="rail-toggle"
            aria-label={expanded ? 'Collapse meeting tools' : 'Expand meeting tools'}
            title={expanded ? 'Collapse meeting tools' : 'Expand meeting tools'}
            aria-expanded={expanded}
            aria-controls={controlsId}
            onClick={() => setExpanded((value) => !value)}
          >
            <span className="rail-label rail-heading" aria-hidden="true">
              Tools
            </span>
            {expanded ? (
              <ChevronRight size={17} aria-hidden="true" />
            ) : (
              <ChevronLeft size={17} aria-hidden="true" />
            )}
          </button>
        </div>
        <div id={controlsId} className="rail-tool-list">
          <MeetingToolButtons
            active={active}
            ready={ready}
            transcribing={transcribing}
            onSelect={onSelect}
          />
        </div>
      </div>
    </div>
  );
}
