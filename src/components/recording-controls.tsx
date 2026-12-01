'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Disc,
  Download,
  FolderOpen,
  LoaderCircle,
  MonitorPlay,
} from 'lucide-react';
import { Dialog } from './dialog';
import { canChooseRecordingFile, chooseRecordingFile } from '@/lib/recording-destination';
import { preferredRecordingMime, recordingExtension } from '@/lib/recording-format';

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
  meetingTitle,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (options: { mime: string; file?: FileSystemFileHandle }) => void;
  meetingTitle: string;
}) {
  const descriptionId = useId();
  const [mime, setMime] = useState('');
  const [canChooseFile, setCanChooseFile] = useState(false);
  const [file, setFile] = useState<FileSystemFileHandle>();
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState('');
  const generation = useRef(0);
  useEffect(() => {
    generation.current++;
    if (open) {
      setMime(
        typeof MediaRecorder === 'undefined'
          ? ''
          : preferredRecordingMime((type) => MediaRecorder.isTypeSupported(type)),
      );
      setCanChooseFile(canChooseRecordingFile());
      setFile(undefined);
      setError('');
      setChoosing(false);
    }
    return () => {
      generation.current++;
    };
  }, [open]);
  const format = mime ? recordingExtension(mime).toUpperCase() : '';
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
        Everyone can see who’s recording. Video stays on your device.
      </p>
      <div className="recording-save-options">
        <div className="recording-format-line">
          <strong>
            {format || 'Recording unavailable'}
            {mime && ' · 720p'}
          </strong>
          {mime && <span>About 720 MB/hour</span>}
        </div>
        {mime && format !== 'MP4' && (
          <p className="recording-format-help">
            This browser records WebM. Use current Chrome or Edge for MP4.
          </p>
        )}
        {canChooseFile && mime && (
          <button
            type="button"
            className="recording-location"
            aria-label={file ? 'Change save location' : 'Choose save location'}
            aria-description={
              file
                ? `Selected file: ${file.name}`
                : 'Save directly to a file on your device without a browser copy.'
            }
            disabled={choosing}
            onClick={async () => {
              const version = generation.current;
              setChoosing(true);
              setError('');
              try {
                const selected = await chooseRecordingFile(meetingTitle, mime);
                if (version === generation.current) setFile(selected);
              } catch (cause) {
                if (
                  version === generation.current &&
                  !(cause instanceof DOMException && cause.name === 'AbortError')
                )
                  setError(
                    cause instanceof Error ? cause.message : 'Could not choose a save location.',
                  );
              } finally {
                if (version === generation.current) setChoosing(false);
              }
            }}
          >
            {choosing ? (
              <LoaderCircle className="spin" size={18} aria-hidden="true" />
            ) : (
              <FolderOpen size={18} aria-hidden="true" />
            )}
            <span>
              {file ? file.name : 'Choose save location'}
              <small>
                {file
                  ? 'Saves directly to this file · No browser copy'
                  : 'Save directly to your laptop or device'}
              </small>
            </span>
            {file && <Check size={16} aria-hidden="true" />}
          </button>
        )}
        {file ? (
          <button
            type="button"
            className="recording-use-download"
            onClick={() => setFile(undefined)}
          >
            Use download instead
          </button>
        ) : mime ? (
          <p className="recording-format-help">
            <Download size={13} aria-hidden="true" /> Downloads when stopped. A browser copy stays
            in your recap until you delete it.
          </p>
        ) : (
          <p className="recording-format-help">Try recording in desktop Chrome or Edge.</p>
        )}
        {mime && !file && (
          <p className="recording-format-help">
            Browser copy: up to 512 MB, depending on free space. Choose a file for longer
            recordings.
          </p>
        )}
        {file && <p className="recording-format-help">Keep this tab open until saving finishes.</p>}
        {error && (
          <p className="recording-save-error" role="alert">
            {error}
          </p>
        )}
      </div>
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
        <button
          type="button"
          className="recording-primary"
          disabled={!mime || choosing}
          onClick={() => onConfirm({ mime, file })}
        >
          Choose meeting tab <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </div>
    </Dialog>
  );
}
