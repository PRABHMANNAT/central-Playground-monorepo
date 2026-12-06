'use client';
import { useState } from 'react';
import { CalendarDays, Clock3, Copy, ArrowUpRight } from 'lucide-react';
import { Dialog } from '../dialog';
import { type CalendarEvent, roomPath } from '@/lib/calendar/model';
import { exportEvent } from '@/lib/calendar/export';
import { absolute, act, format, shareText, statusText } from './shared';
export function MeetingDetails({
  event: e,
  zone,
  close,
  edit,
  refresh,
}: {
  event: CalendarEvent;
  zone: string;
  close: () => void;
  edit: (duplicate: boolean) => void;
  refresh: () => Promise<void>;
}) {
  const [msg, message] = useState(''),
    [busy, working] = useState(false),
    [note, setNote] = useState(e.note);
  const owner = e.answer === 'organizer',
    future = e.start > Date.now() && !e.ended,
    active = !e.ended && e.start + e.minutes * 60000 > Date.now(),
    external = exportEvent(e, absolute('/'));
  const perform = async (fn: () => Promise<unknown>, success = '') => {
    if (busy) return;
    working(true);
    message('');
    try {
      await fn();
      await refresh();
      message(success);
    } catch (error) {
      message((error as Error).message);
    } finally {
      working(false);
    }
  };
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      message('Copied to clipboard.');
    } catch {
      message(text);
    }
  };
  function download() {
    const url = URL.createObjectURL(
      new Blob([external.ics], { type: 'text/calendar;charset=utf-8' }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = e.id + '.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }
  return (
    <Dialog open title={e.title} onClose={close} className="cal-dialog">
      <div className="cal-detail">
        <p>
          <CalendarDays size={18} />
          {format(e.start, zone)} · {zone}
        </p>
        <p>
          <Clock3 size={18} />
          {e.minutes} minutes · Hosted by {e.organizer}
        </p>
        {e.info.description && <p>{e.info.description}</p>}
        {e.ended && <strong>{e.info.cancelled ? 'Cancelled' : 'Ended'}</strong>}
        <div className="cal-tools">
          {active && (
            <a className="cal-primary" href={roomPath(e.id)}>
              Join meeting <ArrowUpRight size={16} />
            </a>
          )}
          <button onClick={() => void copy(absolute(roomPath(e.id)))}>
            <Copy size={15} />
            Meeting link
          </button>
        </div>
        {e.invites.length > 0 && (
          <section>
            <h3>{owner ? 'Participants' : 'Your invitation'}</h3>
            {e.invites.map((i) => (
              <div className="cal-row" key={i.id}>
                <span>
                  {i.address}
                  <small>{statusText[i.response]}</small>
                </span>
                {owner && !i.person && active && (
                  <button
                    disabled={busy}
                    onClick={async () => {
                      working(true);
                      try {
                        const { token } = await act<{ token: string }>('inviteLink', { id: i.id });
                        await copy(absolute('/invitation#' + token));
                      } catch (err) {
                        message((err as Error).message);
                      } finally {
                        working(false);
                      }
                    }}
                  >
                    Copy new RSVP link
                  </button>
                )}
              </div>
            ))}
            {!owner && active && (
              <div className="cal-tools">
                {(['accepted', 'tentative', 'declined'] as const).map((r, i) => (
                  <button
                    disabled={busy}
                    key={r}
                    aria-pressed={e.answer === r}
                    onClick={() =>
                      perform(
                        () => act('answer', { id: e.invites[0].id, response: r }),
                        'Response saved.',
                      )
                    }
                  >
                    {['Accept', 'Tentative', 'Decline'][i]}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}
        <details>
          <summary>Share or export</summary>
          <div className="cal-tools">
            <button onClick={() => void copy(shareText(e, zone))}>Copy invitation</button>
            <a
              href={
                'mailto:?subject=' +
                encodeURIComponent(e.title) +
                '&body=' +
                encodeURIComponent(shareText(e, zone))
              }
            >
              Email
            </a>
            <a
              target="_blank"
              rel="noreferrer"
              href={'https://wa.me/?text=' + encodeURIComponent(shareText(e, zone))}
            >
              WhatsApp
            </a>
            <a target="_blank" rel="noreferrer" href={external.google}>
              Google Calendar
            </a>
            <a target="_blank" rel="noreferrer" href={external.outlook}>
              Outlook
            </a>
            <button onClick={download}>Apple Calendar / ICS</button>
          </div>
        </details>
        <details>
          <summary>Private notes</summary>
          <label className="cal-form">
            Only visible to you
            <textarea maxLength={5000} value={note} onChange={(v) => setNote(v.target.value)} />
          </label>
          <button
            disabled={busy}
            onClick={() => perform(() => act('note', { id: e.id, note }), 'Notes saved.')}
          >
            Save notes
          </button>
        </details>
        <div className="cal-tools">
          {owner && future && (
            <button disabled={busy} onClick={() => edit(false)}>
              Edit or invite
            </button>
          )}
          <button onClick={() => edit(true)}>Duplicate meeting</button>
          {owner && future && (
            <button
              className="cal-danger"
              disabled={busy}
              onClick={() => {
                if (confirm('Cancel this meeting for all participants?'))
                  void perform(() => act('cancel', { id: e.id }), 'Meeting cancelled.');
              }}
            >
              Cancel meeting
            </button>
          )}
        </div>
        {msg && <p role="status">{msg}</p>}
      </div>
    </Dialog>
  );
}
