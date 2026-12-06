'use client';

import { useId, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { PhoneOff } from 'lucide-react';
import { Dialog } from '@/components/dialog';
import { request } from '@/lib/client';
import styles from '../../admin.module.css';

export function AdminMeetingEnd({
  id,
  title,
  disconnectPending,
  immediate = false,
  onEnded,
}: {
  id: string;
  title: string;
  disconnectPending: boolean;
  immediate?: boolean;
  onEnded?: () => void;
}) {
  const router = useRouter();
  const descriptionId = useId();
  const [open, setOpen] = useState(false);
  const [warning, setWarning] = useState('');
  const [error, setError] = useState('');
  const [busy, startEnding] = useTransition();
  const retry = disconnectPending || Boolean(warning);

  function end() {
    if (busy) return;
    setError('');
    startEnding(async () => {
      try {
        const result = await request<{ warning?: string }>(
          `/api/admin/meetings/${id}/end`,
          undefined,
          'POST',
        );
        setWarning(result.warning ?? '');
        if (!result.warning) {
          setOpen(false);
          onEnded?.();
        }
        router.refresh();
      } catch (failure) {
        setError(
          failure instanceof Error ? failure.message : 'Could not end the meeting. Try again.',
        );
      }
    });
  }

  if (immediate) {
    const label = retry ? 'Retry disconnection' : 'End meeting';
    return (
      <>
        <button
          type="button"
          className={styles.quickEnd}
          disabled={busy}
          onClick={end}
          aria-label={label + ' · ' + title}
        >
          <PhoneOff size={16} aria-hidden="true" />
          {busy ? (retry ? 'Retrying…' : 'Ending…') : label}
        </button>
        {(error || warning) && (
          <p className={styles.rowError} role="alert">
            {error || warning}
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <button
        className={`button secondary ${styles.endTrigger}`}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setError('');
          setOpen(true);
        }}
      >
        <PhoneOff size={16} aria-hidden="true" />
        {retry ? 'Retry disconnection' : 'End meeting'}
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={retry ? 'Retry disconnection?' : 'End meeting for everyone?'}
        className={styles.endDialog}
        descriptionId={descriptionId}
        dismissible={!busy}
      >
        <p id={descriptionId}>
          {retry ? (
            <>
              Try disconnecting anyone still in <strong>{title}</strong>.
            </>
          ) : (
            <>
              Everyone in <strong>{title}</strong> will be disconnected. The recap and attendance
              records will stay available.
            </>
          )}
        </p>
        {warning && <p role="alert">{warning}</p>}
        {error && <p role="alert">{error}</p>}
        <div className={styles.endActions} aria-busy={busy}>
          <button
            className="button secondary"
            type="button"
            data-autofocus
            disabled={busy}
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>
          <button
            className={`button ${styles.endConfirm}`}
            type="button"
            disabled={busy}
            onClick={end}
          >
            {busy ? 'Ending…' : retry ? 'Retry disconnection' : 'End meeting for everyone'}
          </button>
        </div>
      </Dialog>
    </>
  );
}
