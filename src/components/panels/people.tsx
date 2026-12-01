'use client';
import { useRef, useState } from 'react';
import {
  Check,
  X,
  MicOff,
  UserMinus,
  UsersRound,
  Hourglass,
  Settings2,
  ChevronDown,
  LockKeyhole,
  DoorOpen,
} from 'lucide-react';
import type { PanelProps } from './types';
import { SpeakRequestIcon } from '../speak-request-icon';
import { Avatar } from '../avatar';
import { meetingAvatarAttribute } from '@/lib/meeting-avatars';
import { Dialog } from '../dialog';
import { useParticipants } from '@livekit/components-react';
export function PeoplePanel({ data, send, host }: PanelProps) {
  const connected = useParticipants();
  const byIdentity = new Map(connected.map((person) => [person.identity, person]));
  const waiting = data.members.filter((member) => member.status === 'waiting');
  const groups = [
    ...(host && waiting.length
      ? [{ title: 'Waiting room', icon: Hourglass, members: waiting }]
      : []),
    {
      title: 'Participants',
      icon: UsersRound,
      members: data.members.filter(
        (member) =>
          member.status === 'admitted' ||
          (host && member.status === 'denied' && byIdentity.has(member.id)),
      ),
    },
  ];
  const [pending, setPending] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const target = data.members.find(
    (member) => member.id === removeId && member.id !== data.meeting.host,
  );
  const [settingsDraft, setSettingsDraft] = useState<{ lobby?: boolean; locked?: boolean }>({});
  const inFlight = useRef(false);
  const moderate: PanelProps['send'] = async (action) => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setPending(true);
    try {
      return await send(action);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  };
  async function changeSetting(key: 'lobby' | 'locked', value: boolean) {
    if (inFlight.current) return;
    setSettingsDraft({ [key]: value });
    try {
      await moderate(
        key === 'lobby' ? { type: 'lobby', enabled: value } : { type: 'lock', locked: value },
      );
    } finally {
      setSettingsDraft({});
    }
  }
  return (
    <>
      {groups.map(({ title, icon: Icon, members }) => (
        <section className="people-group" aria-label={title} key={title}>
          <h3 className="people-section-title">
            <Icon size={16} aria-hidden="true" />
            {title} <span>{members.length}</span>
          </h3>
          <div className="people-list">
            {members.map((m) => (
              <div className="member" key={m.id}>
                <Avatar
                  name={m.name}
                  avatar={
                    byIdentity.get(m.id)?.attributes[meetingAvatarAttribute] ||
                    m.avatar ||
                    undefined
                  }
                  status={byIdentity.has(m.id) ? 'online' : 'away'}
                />
                <div className="member-info">
                  <strong>
                    {m.name}
                    {m.id === data.me.id && <span className="member-self"> (you)</span>}
                  </strong>
                  <small>
                    {m.status === 'waiting'
                      ? 'Requesting to join'
                      : m.status === 'denied'
                        ? 'Removal pending'
                        : m.id === data.meeting.host
                          ? 'Host'
                          : byIdentity.has(m.id)
                            ? 'Connected'
                            : 'Away'}
                  </small>
                </div>
                {m.hand && (
                  <span role="img" aria-label="Wants to speak" title="Wants to speak">
                    <SpeakRequestIcon pending size={16} />
                  </span>
                )}
                {host && m.id !== data.me.id && (
                  <div className="member-actions">
                    {m.status === 'waiting' ? (
                      <>
                        <button
                          className="member-action admit"
                          title={'Admit ' + m.name}
                          aria-label={`Admit ${m.name}`}
                          disabled={pending}
                          onClick={() => moderate({ type: 'admit', memberId: m.id })}
                        >
                          <Check />
                        </button>
                        <button
                          className="member-action decline"
                          title={'Decline ' + m.name}
                          aria-label={`Decline ${m.name}`}
                          disabled={pending}
                          onClick={() => moderate({ type: 'remove', memberId: m.id })}
                        >
                          <X />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="member-action mute"
                          title={'Mute ' + m.name}
                          aria-label={`Mute ${m.name}`}
                          disabled={pending}
                          onClick={() => moderate({ type: 'mute', memberId: m.id })}
                        >
                          <MicOff />
                        </button>
                        <button
                          className="member-action remove"
                          title={'Remove ' + m.name}
                          aria-label={`Remove ${m.name}`}
                          disabled={pending}
                          onClick={() => setRemoveId(m.id)}
                        >
                          <UserMinus aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
      {host && target && (
        <Dialog
          open
          title={'Remove ' + target.name + '?'}
          className="leave-dialog member-remove-dialog"
          dismissible={!pending}
          onClose={() => setRemoveId(null)}
        >
          <p className="leave-description">
            They’ll leave the call and won’t be able to rejoin this meeting with this identity.
          </p>
          <div className="leave-actions">
            <button
              type="button"
              className="leave-stay"
              data-autofocus
              disabled={pending}
              onClick={() => setRemoveId(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="leave-self"
              disabled={pending}
              onClick={async () => {
                if (await moderate({ type: 'remove', memberId: target.id })) setRemoveId(null);
              }}
            >
              <UserMinus size={16} /> Remove participant
            </button>
          </div>
        </Dialog>
      )}
      {host && (
        <details className="people-settings">
          <summary>
            <Settings2 size={16} aria-hidden="true" />
            Host controls
            <ChevronDown size={15} aria-hidden="true" />
          </summary>
          <div>
            <label className="toggle-row" title="Require approval before joining">
              <DoorOpen size={15} aria-hidden="true" />
              <span>Waiting room</span>
              <input
                type="checkbox"
                role="switch"
                checked={settingsDraft.lobby ?? data.meeting.lobby}
                disabled={pending}
                onChange={(e) => changeSetting('lobby', e.target.checked)}
              />
            </label>
            <label className="toggle-row" title="Stop new requests to join">
              <LockKeyhole size={15} aria-hidden="true" />
              <span>Lock meeting</span>
              <input
                type="checkbox"
                role="switch"
                checked={settingsDraft.locked ?? data.meeting.locked}
                disabled={pending}
                onChange={(e) => changeSetting('locked', e.target.checked)}
              />
            </label>
          </div>
        </details>
      )}
    </>
  );
}
