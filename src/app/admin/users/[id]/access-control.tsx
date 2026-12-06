'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ShieldMinus } from 'lucide-react';
import { Dialog } from '@/components/dialog';
import { request } from '@/lib/client';
import styles from '../../admin.module.css';
export function AccessControl({
  id,
  name,
  suspended,
}: {
  id: string;
  name: string;
  suspended: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(''),
    [retry, setRetry] = useState(false);
  const suspend = retry || !suspended;
  const action = retry ? 'Retry disconnection' : suspend ? 'Suspend account' : 'Restore access';
  async function apply() {
    setBusy(true);
    setMessage('');
    try {
      const result = await request<{ warning?: string }>(
        '/api/admin/users/' + encodeURIComponent(id) + '/access',
        { suspend },
      );
      if (result.warning) {
        setRetry(true);
        setMessage(result.warning);
      } else {
        setRetry(false);
        setOpen(false);
      }
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not update account access.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className={'button secondary ' + (suspend ? styles.endTrigger : '')}
        onClick={() => {
          setMessage('');
          setOpen(true);
        }}
      >
        {suspend ? <ShieldMinus size={16} /> : <ShieldCheck size={16} />} {action}
      </button>
      {retry && !open && (
        <button
          className="button secondary"
          onClick={() => {
            setRetry(false);
            setMessage('');
            setOpen(true);
          }}
        >
          Restore access
        </button>
      )}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        dismissible={!busy}
        title={action + '?'}
        className={styles.endDialog}
      >
        <p>
          {suspend ? (
            <>
              Sign <strong>{name}</strong> out, disconnect their meetings, and block account sign-in
              until access is restored.
            </>
          ) : (
            <>
              Allow <strong>{name}</strong> to sign in again.
            </>
          )}
        </p>
        {message && <p role="alert">{message}</p>}
        <div className={styles.endActions}>
          <button
            className="button secondary"
            data-autofocus
            disabled={busy}
            onClick={() => setOpen(false)}
          >
            Cancel
          </button>
          <button
            className={'button ' + (suspend ? styles.endConfirm : 'primary')}
            disabled={busy}
            onClick={apply}
          >
            {busy ? 'Saving…' : action}
          </button>
        </div>
      </Dialog>
    </>
  );
}
