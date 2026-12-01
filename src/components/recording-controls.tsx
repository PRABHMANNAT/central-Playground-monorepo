'use client';

import { useId } from 'react';
import { ArrowUpRight, Check, Disc, MonitorPlay } from 'lucide-react';
import { Dialog } from './dialog';

export type Recorder = { id: string; name: string; isLocal: boolean };

export function RecordingStatusButton({
  recorders,
  open,
  onClick,
}: {
  recorders: Recorder[];
  open: boolean;
  onClick: () => void;
}) {
  if (!recorders.length) return null;
  const names = recorders
    .map((person) => person.name + (person.isLocal ? ' (you)' : ''))
    .join(', ');
  return (
    <button
      type="button"
      className="recording-status-button"
      aria-label={`Recording: ${names}. Show who is recording`}
      aria-haspopup="dialog"
      aria-expanded={open}
      title={`Recording: ${names}`}
      onClick={onClick}
    >
      <Disc size={17} aria-hidden="true" />
      <span className="recording-status-label">Recording</span>
      <span className="recording-status-count" aria-hidden="true">
        {recorders.length}
      </span>
    </button>
  );
}

export function RecordingDetailsDialog({
  recorders,
  open,
  onClose,
}: {
  recorders: Recorder[];
  open: boolean;
  onClose: () => void;
}) {
  const descriptionId = useId();
  return (
    <Dialog
      open={open && recorders.length > 0}
      onClose={onClose}
      title="Who’s recording"
      className="recording-dialog recording-details-dialog"
      descriptionId={descriptionId}
      headingIcon={
        <span className="recording-dialog-icon">
          <Disc aria-hidden="true" />
        </span>
      }
    >
      <p className="recording-description" id={descriptionId}>
        These people are saving a recording on their own devices.
      </p>
      <ul className="recorder-list" aria-label="People recording">
        {recorders.map((person) => (
          <li key={person.id}>
            <span className="recorder-initial" aria-hidden="true">
              {Array.from(person.name.trim())[0]?.toLocaleUpperCase() || '?'}
            </span>
            <span className="recorder-name">
              {person.name}
              {person.isLocal && <small>You</small>}
            </span>
            <span className="recorder-live">
              <i aria-hidden="true" /> Recording
            </span>
          </li>
        ))}
      </ul>
      <button type="button" className="recording-primary recording-done" onClick={onClose}>
        <Check size={16} aria-hidden="true" /> Done
      </button>
    </Dialog>
  );
}

export function RecordingConfirmDialog({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const descriptionId = useId();
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Record this meeting?"
      className="recording-dialog"
      descriptionId={descriptionId}
      headingIcon={
        <span className="recording-dialog-icon">
          <Disc aria-hidden="true" />
        </span>
      }
    >
      <p className="recording-description" id={descriptionId}>
        Everyone can see who’s recording. Saved on this device.
      </p>
      <div className="recording-capture-guide">
        <MonitorPlay size={20} aria-hidden="true" />
        <p>
          Choose this meeting tab next.
          <small>Include tab audio for media sound. Your unmuted mic is included.</small>
        </p>
      </div>
      <div className="recording-dialog-actions">
        <button type="button" className="recording-cancel" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="recording-primary" onClick={onConfirm}>
          Choose meeting tab <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </div>
    </Dialog>
  );
}
