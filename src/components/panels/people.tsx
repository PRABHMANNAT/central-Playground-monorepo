'use client';
import { useRef, useState } from 'react';
import { Check, X, MicOff, Hand, UserMinus, UsersRound, Hourglass } from 'lucide-react';
import type { PanelProps } from './types';
import { Avatar } from '../avatar';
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
      members: data.members.filter((member) => member.status === 'admitted'),
    },
  ];
  const [pending, setPending] = useState(false);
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
                <Avatar name={m.name} status={byIdentity.has(m.id) ? 'online' : 'away'} />
                <div className="member-info">
                  <strong>
                    {m.name}
                    {m.id === data.me.id && <span className="member-self"> (you)</span>}
                  </strong>
                  <small>
                    {m.status === 'waiting'
                      ? 'Requesting to join'
                      : m.id === data.meeting.host
                        ? 'Host'
                        : byIdentity.has(m.id)
                          ? 'Connected'
                          : 'Away'}
                  </small>
                </div>
                {m.hand && <Hand size={15} aria-label="Hand raised" role="img" />}
                {host && m.id !== data.me.id && (
                  <div className="member-actions">
                    {m.status === 'waiting' ? (
                      <>
                        <button
                          className="icon-button"
                          aria-label={`Admit ${m.name}`}
                          disabled={pending}
                          onClick={() => moderate({ type: 'admit', memberId: m.id })}
                        >
                          <Check />
                        </button>
                        <button
                          className="icon-button"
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
                          className="icon-button"
                          aria-label={`Mute ${m.name}`}
                          disabled={pending}
                          onClick={() => moderate({ type: 'mute', memberId: m.id })}
                        >
                          <MicOff />
                        </button>
                        <button
                          className="icon-button"
                          aria-label={`Remove ${m.name}`}
                          disabled={pending}
                          onClick={() => moderate({ type: 'remove', memberId: m.id })}
                        >
                          <UserMinus />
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
      {host && (
        <div className="host-settings">
          <h3 className="people-section-title">Host controls</h3>
          <label className="toggle-row">
            <span>
              Waiting room<small>Require approval for new requests</small>
            </span>
            <input
              type="checkbox"
              checked={data.meeting.lobby}
              disabled={pending}
              onChange={(e) => moderate({ type: 'lobby', enabled: e.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>
              Lock meeting<small>Stop new requests to join</small>
            </span>
            <input
              type="checkbox"
              checked={data.meeting.locked}
              disabled={pending}
              onChange={(e) => moderate({ type: 'lock', locked: e.target.checked })}
            />
          </label>
          {pending && (
            <p role="status" className="panel-helper">
              Updating meeting…
            </p>
          )}
          <p className="panel-helper">
            People already admitted can reconnect. Muted participants can turn their microphone back
            on.
          </p>
        </div>
      )}
    </>
  );
}
