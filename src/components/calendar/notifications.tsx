'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BellRing, ChevronDown, Inbox, SlidersHorizontal } from 'lucide-react';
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
  const [showPreferences, setShowPreferences] = useState(false);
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
          setShowPreferences(false);
          setOpen(true);
        }}
      >
        <BellRing size={18} strokeWidth={1.75} aria-hidden="true" />
        {unread > 0 && <span className="cal-notification-count">{unread}</span>}
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Notifications"
        className="cal-dialog cal-notification-dialog"
        headingIcon={
          <span className="cal-dialog-icon">
            <BellRing size={19} aria-hidden="true" />
          </span>
        }
      >
        {open && (
          <div className="cal-detail">
            {(actionError || error) && <p role="alert">{actionError || error}</p>}
            {data ? (
              <>
                <details
                  className="cal-disclosure cal-reminder-preferences"
                  onToggle={(e) => setShowPreferences(e.currentTarget.open)}
                >
                  <summary>
                    <SlidersHorizontal size={17} aria-hidden="true" />
                    Reminder preferences
                    <ChevronDown size={16} aria-hidden="true" />
                  </summary>
                  {showPreferences && (
                    <div className="cal-disclosure-body">
                      <ReminderSettings prefs={data.preferences} onSave={refresh} />
                    </div>
                  )}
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
                {data.notices.length
                  ? data.notices.map((notice) => (
                      <div
                        key={notice.id}
                        className="cal-row cal-notice"
                        data-unread={!notice.seen}
                      >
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
                  : !showPreferences && (
                      <div className="cal-notification-empty">
                        <span className="cal-dialog-icon">
                          <Inbox size={19} aria-hidden="true" />
                        </span>
                        <strong>You’re all caught up</strong>
                        <p>New invitations and meeting updates appear here.</p>
                      </div>
                    )}
              </>
            ) : error ? (
              <button onClick={() => void refresh().catch(() => {})}>Retry</button>
            ) : (
              <p role="status">Loading notifications…</p>
            )}
          </div>
        )}
      </Dialog>
    </>
  );
}
