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
import { Avatar } from './avatar';
import { Dialog } from './dialog';
import {
  browserRecordingLimit,
  canChooseRecordingFile,
  chooseRecordingFile,
} from '@/lib/recording-destination';
import { preferredRecordingMime, recordingExtension } from '@/lib/recording-format';

export type Recorder = { id: string; name: string; avatar?: string; isLocal: boolean };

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
            <Avatar name={person.name} avatar={person.avatar} />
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
  const captureGuideId = useId();
  const [mime, setMime] = useState('');
  const [canChooseFile, setCanChooseFile] = useState(false);
  const [file, setFile] = useState<FileSystemFileHandle>();
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState('');
  const filePicker = useRef<HTMLButtonElement>(null);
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

  async function pickFile() {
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
      ) {
        setError(cause instanceof Error ? cause.message : 'Could not choose a save location.');
      }
    } finally {
      if (version === generation.current) setChoosing(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Record this meeting?"
      className="recording-dialog recording-confirm-dialog"
      descriptionId={descriptionId}
      headingIcon={
        <span className="recording-dialog-icon">
          <Disc aria-hidden="true" />
        </span>
      }
    >
      <p className="recording-description" id={descriptionId}>
        Everyone sees who’s recording. Video stays on your device.
      </p>
      {mime ? (
        <div className="recording-save-options">
          <div className="recording-format-line">
            <strong>{format} · 720p</strong>
            <span>About 720 MB/hour</span>
          </div>
          <div className="recording-location">
            <span className="recording-location-icon">
              {file ? (
                <FolderOpen size={16} aria-hidden="true" />
              ) : (
                <Download size={16} aria-hidden="true" />
              )}
            </span>
            <div className="recording-location-copy" aria-live="polite">
              <strong title={file?.name}>{file?.name ?? 'Download on stop'}</strong>
              <small>
                {file
                  ? 'Saves to this file only'
                  : `Recap copy up to ${browserRecordingLimit / 1024 ** 2}\u00a0MiB`}
              </small>
            </div>
            {canChooseFile && (
              <button
                ref={filePicker}
                type="button"
                className="recording-location-picker"
                aria-label={file ? 'Change save file' : 'Choose file'}
                aria-busy={choosing}
                disabled={choosing}
                onClick={pickFile}
              >
                {choosing ? (
                  <LoaderCircle className="spin" size={16} aria-hidden="true" />
                ) : file ? (
                  'Change'
                ) : (
                  'Choose file'
                )}
              </button>
            )}
          </div>
          {file && (
            <button
              type="button"
              className="recording-use-download"
              disabled={choosing}
              onClick={() => {
                setFile(undefined);
                setError('');
                filePicker.current?.focus();
              }}
            >
              Use download instead
            </button>
          )}
          {format !== 'MP4' && (
            <p className="recording-format-help">For MP4, use desktop Chrome or Edge.</p>
          )}
          {error && (
            <p className="recording-save-error" role="alert">
              {error}
            </p>
          )}
        </div>
      ) : (
        <p className="recording-format-help">
          Recording is unavailable. Try desktop Chrome or Edge.
        </p>
      )}
      {mime && (
        <div className="recording-capture-guide" id={captureGuideId}>
          <MonitorPlay size={18} aria-hidden="true" />
          <p>
            Select this tab. Share tab audio for media sound.
            <br />
            Your unmuted mic is included.
          </p>
        </div>
      )}
      <div className="recording-dialog-actions">
        <button type="button" className="recording-cancel" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="recording-primary"
          aria-describedby={mime ? captureGuideId : undefined}
          disabled={!mime || choosing}
          onClick={() => onConfirm({ mime, file })}
        >
          Choose meeting tab <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </div>
    </Dialog>
  );
}
