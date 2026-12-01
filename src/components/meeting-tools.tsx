'use client';

import {
  Captions,
  ChartNoAxesColumn,
  Globe,
  MessageSquare,
  NotebookPen,
  PenLine,
} from 'lucide-react';
import type { Panel } from './panels/types';

const tools = [
  { id: 'chat', label: 'Chat', shortLabel: 'Chat', icon: MessageSquare },
  { id: 'notes', label: 'Notes', shortLabel: 'Notes', icon: NotebookPen },
  { id: 'polls', label: 'Polls', shortLabel: 'Polls', icon: ChartNoAxesColumn },
  { id: 'transcript', label: 'Transcript', shortLabel: 'Transcript', icon: Captions },
  { id: 'browser', label: 'Shared browser', shortLabel: 'Browser', icon: Globe },
  { id: 'board', label: 'Whiteboard', shortLabel: 'Board', icon: PenLine },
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
  excludeChat = false,
}: MeetingToolsProps & { excludeChat?: boolean }) {
  return (
    <>
      {tools
        .filter((tool) => !excludeChat || tool.id !== 'chat')
        .map(({ id, label, shortLabel, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-label={`Open ${label}`}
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
  return (
    <div className="meeting-rail" role="group" aria-label="Meeting tools">
      <div className="rail-tools">
        <MeetingToolButtons
          active={active}
          ready={ready}
          transcribing={transcribing}
          onSelect={onSelect}
        />
      </div>
    </div>
  );
}
