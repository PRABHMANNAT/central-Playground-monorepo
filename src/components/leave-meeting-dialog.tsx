'use client';
import { useId, useRef, useState } from 'react';
import { ArrowUpRight, LoaderCircle, LogOut, PhoneOff, Video } from 'lucide-react';
import { Dialog } from './dialog';

export function LeaveMeetingDialog({
  open,
  onClose,
  meetingTitle,
  participants,
  host,
  onLeave,
  onEnd,
}: {
  open: boolean;
  onClose: () => void;
  meetingTitle: string;
  participants: number;
  host: boolean;
  onLeave: () => Promise<void>;
  onEnd: () => Promise<boolean>;
}) {
  const descriptionId = useId();
  const [pending, setPending] = useState<'leave' | 'end' | null>(null);
  const [error, setError] = useState('');
  const busy = useRef(false);
  function close() {
    if (busy.current) return;
    setError('');
    onClose();
  }
  async function choose(action: 'leave' | 'end') {
    if (busy.current) return;
    busy.current = true;
    setPending(action);
    setError('');
    try {
      if (action === 'leave') await onLeave();
      else if (!(await onEnd())) setError('The meeting is still open. Please try again.');
    } catch {
      setError(
        action === 'leave'
          ? 'Couldn’t leave the meeting. Please try again.'
          : 'Couldn’t end the meeting. Please try again.',
      );
    } finally {
      busy.current = false;
      setPending(null);
    }
  }
  return (
    <Dialog
      open={open}
      onClose={close}
      title="Leave meeting?"
      className="leave-dialog"
      descriptionId={descriptionId}
      dismissible={!pending}
    >
      <div className="leave-meeting-context">
        <Video size={16} aria-hidden="true" />
        <span title={meetingTitle}>{meetingTitle}</span>
        <small>
          {participants} {participants === 1 ? 'person' : 'people'} in call
        </small>
      </div>
      <p id={descriptionId} className="leave-description">
        Your notes and feedback will be waiting in the meeting recap.
      </p>
      <div className="leave-options" aria-busy={!!pending}>
        <button
          type="button"
          className="leave-option leave-self"
          aria-label={pending === 'leave' ? 'Leaving…' : 'Leave meeting'}
          aria-describedby={descriptionId + '-self'}
          disabled={!!pending}
          onClick={() => void choose('leave')}
        >
          <span className="leave-option-icon">
            <LogOut size={21} aria-hidden="true" />
          </span>
          <span className="leave-option-copy">
            <strong>{pending === 'leave' ? 'Leaving…' : 'Leave meeting'}</strong>
            <small id={descriptionId + '-self'}>
              {participants > 1
                ? 'Everyone else can keep talking.'
                : 'Continue to your meeting recap.'}
            </small>
          </span>
          {pending === 'leave' ? (
            <LoaderCircle size={18} className="spin" aria-hidden="true" />
          ) : (
            <ArrowUpRight size={18} className="leave-option-arrow" aria-hidden="true" />
          )}
        </button>
        {host && (
          <button
            type="button"
            className="leave-option leave-end"
            aria-label={pending === 'end' ? 'Ending for everyone…' : 'End meeting for everyone'}
            aria-describedby={descriptionId + '-end'}
            disabled={!!pending}
            onClick={() => void choose('end')}
          >
            <span className="leave-option-icon">
              <PhoneOff size={21} aria-hidden="true" />
            </span>
            <span className="leave-option-copy">
              <strong>
                {pending === 'end' ? 'Ending for everyone…' : 'End meeting for everyone'}
              </strong>
              <small id={descriptionId + '-end'}>Close the room for all participants.</small>
            </span>
            {pending === 'end' ? (
              <LoaderCircle size={18} className="spin" aria-hidden="true" />
            ) : (
              <ArrowUpRight size={18} className="leave-option-arrow" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error && (
        <p className="leave-error" role="alert">
          {error}
        </p>
      )}
      <button
        type="button"
        className="leave-stay"
        data-autofocus
        disabled={!!pending}
        onClick={close}
      >
        Stay in meeting
      </button>
    </Dialog>
  );
}
