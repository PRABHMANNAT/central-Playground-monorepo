'use client';
import { useEffect, useState } from 'react';
import { LockKeyhole, Users, Radio, Volume2, VolumeX } from 'lucide-react';
import { useNoteSounds } from '@/hooks/use-note-sounds';
import type { PanelProps } from './types';
import { LiveNoteEditor } from './live-note-editor';
import { SavedMeetingNotes } from './saved-meeting-notes';

function stored(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function NotesPanel(props: PanelProps) {
  const { data, send, host } = props;
  const sounds = useNoteSounds();
  const { liveNote: live, notesVersion } = data.meeting.state;
  const key = 'meet-private-note:' + data.meeting.id + ':' + data.me.id;
  const [draft, setDraft] = useState(() => stored(key) ?? '');
  const [view, setView] = useState<'private' | 'meeting'>(live ? 'meeting' : 'private');
  const [requestedAccess, setRequestedAccess] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [storedHere, setStoredHere] = useState(true);
  const [recovery, setRecovery] = useState(() => stored(key + ':recovery'));
  function keepCopy(text: string | null) {
    setRecovery(text);
    try {
      if (text === null) sessionStorage.removeItem(key + ':recovery');
      else sessionStorage.setItem(key + ':recovery', text);
    } catch {}
  }
  const owner = live?.owner === data.me.id;
  const shared = !!live && (owner || view === 'meeting');
  useEffect(() => {
    if (live?.id && !owner) setView('meeting');
  }, [live?.id, owner]);
  function remember(text: string) {
    setDraft(text);
    try {
      sessionStorage.setItem(key, text);
      setStoredHere(true);
    } catch {
      setStoredHere(false);
    }
  }
  useEffect(() => {
    if (owner && live) remember(live.text);
  }, [owner, live?.id, live?.text]);
  async function share() {
    const acknowledge = sounds.prepare('share');
    setBusy(true);
    try {
      if (await send({ type: 'note-share', text: draft })) {
        setView('meeting');
        acknowledge?.();
      }
    } finally {
      setBusy(false);
    }
  }
  async function stop() {
    if (!live) return;
    const acknowledge = sounds.prepare('stop');
    setBusy(true);
    try {
      if (await send({ type: 'note-stop', id: live.id })) {
        setView('private');
        acknowledge?.();
      }
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="notebook">
      <div className="note-audience" data-shared={shared} aria-label="Note audience" role="group">
        <button
          aria-pressed={!shared}
          disabled={busy}
          onClick={() => (owner ? void stop() : setView('private'))}
        >
          <LockKeyhole size={14} /> Only me
        </button>
        <button
          aria-pressed={shared}
          aria-label={live ? 'Meeting note' : 'Share with everyone'}
          disabled={busy}
          onClick={() => (live ? setView('meeting') : void share())}
        >
          <Users size={15} /> {live ? 'Meeting note' : 'Share to all'}
        </button>
      </div>
      {!shared && recovery !== null && (
        <div className="note-resolution">
          An unsynced edit is available.{' '}
          <button
            className="text-button"
            onClick={() => {
              remember(recovery);
              keepCopy(null);
            }}
          >
            Use recovered text
          </button>{' '}
          <button className="text-button" onClick={() => keepCopy(null)}>
            Dismiss
          </button>
        </div>
      )}
      <section className="note-sheet">
        <header key={shared ? live.id : 'private'}>
          <h3>{shared ? (owner ? 'My shared note' : live.name + '’s note') : 'My note'}</h3>
        </header>
        {live && (
          <div className="live-note-body" hidden={!shared}>
            <LiveNoteEditor
              key={live.id}
              note={live}
              editable={owner || live.editable}
              send={send}
              storageKey={key + ':' + live.id}
              onRecover={(text) => {
                keepCopy(text);
                if (!owner) setView('private');
              }}
            />{' '}
          </div>
        )}
        {!shared && (
          <textarea
            className="notebook-input"
            aria-label="My private note"
            placeholder="Write a private note…"
            value={draft}
            maxLength={20000}
            onChange={(e) => remember(e.target.value)}
          />
        )}
      </section>
      {shared && owner && (
        <label className="note-access">
          <input
            type="checkbox"
            role="switch"
            checked={requestedAccess ?? live.editable}
            disabled={busy}
            onChange={async (e) => {
              const editable = e.target.checked;
              const acknowledge = sounds.prepare('access');
              setRequestedAccess(editable);
              setBusy(true);
              try {
                if (await send({ type: 'note-access', id: live.id, editable })) acknowledge?.();
              } finally {
                setRequestedAccess(null);
                setBusy(false);
              }
            }}
          />
          <span>Allow others to edit</span>
        </label>
      )}
      <div className="note-foot">
        <span>
          {shared ? <Radio size={14} /> : <LockKeyhole size={13} />}{' '}
          {shared
            ? owner
              ? 'Visible to everyone'
              : live.editable
                ? 'Changes sync to everyone'
                : 'Only the author can edit'
            : storedHere
              ? 'Private to this tab'
              : 'Available until this panel closes'}
        </span>
        {shared && (owner || host) && (
          <button className="text-button" disabled={busy} onClick={stop}>
            Stop sharing
          </button>
        )}
        <button
          className="note-sound"
          type="button"
          aria-label="Note sounds"
          aria-pressed={sounds.enabled}
          title={sounds.enabled ? 'Mute note sounds' : 'Enable note sounds'}
          onClick={sounds.toggle}
        >
          {sounds.enabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
        </button>
      </div>
      {(notesVersion > 0 || !!stored('meet-notes:' + data.meeting.id + ':' + data.me.id)) && (
        <details className="previous-note">
          <summary>Saved meeting notes</summary>
          <SavedMeetingNotes {...props} />
        </details>
      )}
    </div>
  );
}
