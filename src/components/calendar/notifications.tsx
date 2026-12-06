'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { Dialog } from '../dialog';
import { ReminderSettings } from './alerts';
import { act, format } from './shared';
import type { Workspace } from '@/lib/calendar/model';

export function ScheduleNotifications({
  data,
  error,
  zone,
  refresh,
  open,
  setOpen,
}: {
  data: Workspace | null;
  error: string;
  zone: string;
  refresh: () => Promise<void>;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const [actionError, setActionError] = useState('');
  const unread = data?.notices.filter((notice) => !notice.seen).length ?? 0;

  return (
    <>
      <button
        type="button"
        className="cal-notification-trigger"
        aria-label="Notifications"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setActionError('');
          setOpen(true);
        }}
      >
        <Bell size={17} aria-hidden="true" />
        {unread > 0 && <span className="cal-notification-count">{unread}</span>}
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Notifications"
        className="cal-dialog"
      >
        <div className="cal-detail">
          {(actionError || error) && <p role="alert">{actionError || error}</p>}
          {data ? (
            <>
              <details>
                <summary>Reminder preferences</summary>
                <ReminderSettings prefs={data.preferences} onSave={refresh} />
              </details>
              {unread > 0 && (
                <button
                  onClick={() => {
                    setActionError('');
                    void act('seen')
                      .then(refresh)
                      .catch((failure) => setActionError(failure.message));
                  }}
                >
                  Mark all as read
                </button>
              )}
              {data.notices.length ? (
                data.notices.map((notice) => (
                  <div key={notice.id} className="cal-row">
                    <span>
                      {notice.message}
                      <small>{format(notice.created, zone)}</small>
                    </span>
                    {notice.room && (
                      <Link
                        href={'/?event=' + encodeURIComponent(notice.room) + '#calendar'}
                        onClick={() => setOpen(false)}
                      >
                        Details
                      </Link>
                    )}
                  </div>
                ))
              ) : (
                <p>New invitations and meeting updates appear here.</p>
              )}
            </>
          ) : error ? (
            <button onClick={() => void refresh().catch(() => {})}>Retry</button>
          ) : (
            <p role="status">Loading notifications…</p>
          )}
        </div>
      </Dialog>
    </>
  );
}
