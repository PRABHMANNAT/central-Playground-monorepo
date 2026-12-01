'use client';
import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Avatar } from './avatar';
import { avatarCollections, meetingAvatarSrc, type MeetingAvatar } from '@/lib/meeting-avatars';

export function PrejoinAvatarPicker({
  avatar,
  name,
  onChange,
  disabled,
}: {
  avatar?: MeetingAvatar;
  name: string;
  onChange: (avatar?: MeetingAvatar) => void;
  disabled: boolean;
}) {
  const group = useId();
  const [collectionIndex, setCollectionIndex] = useState(() =>
    Math.max(
      0,
      avatarCollections.findIndex(({ options }) => options.some((option) => option.id === avatar)),
    ),
  );
  const choices = avatarCollections[collectionIndex].options;

  return (
    <details className="prejoin-avatar-picker">
      <summary>
        {avatar ? <img src={meetingAvatarSrc(avatar)} alt="" /> : <Avatar name={name} />}
        <span className="avatar-picker-label">
          <span>{avatar ? 'Your avatar' : 'Choose an avatar'}</span>
          <small>
            {avatar ? avatarCollections[collectionIndex].label : 'Your initials · Optional'}
          </small>
        </span>
        <ChevronDown className="avatar-picker-chevron" size={16} />
      </summary>
      <fieldset disabled={disabled} aria-label="Meeting avatar">
        <div className="avatar-collection-select">
          <select
            aria-label="Avatar collection"
            value={collectionIndex}
            onChange={(e) => setCollectionIndex(Number(e.target.value))}
          >
            {avatarCollections.map(({ id, label }, index) => (
              <option key={id} value={index}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </div>
        <div className="prejoin-avatar-options">
          <label title="Default avatar">
            <input
              type="radio"
              name={group}
              checked={!avatar}
              aria-label="Default avatar"
              onChange={() => onChange()}
            />
            <span>
              <Avatar name={name} /> <small>Default</small>
            </span>
          </label>
          {choices.map(({ id, label }) => (
            <label key={id} title={label}>
              <input
                type="radio"
                name={group}
                checked={avatar === id}
                aria-label={label}
                onChange={() => onChange(id)}
              />
              <span>
                <img src={meetingAvatarSrc(id)} alt="" width={48} height={48} loading="lazy" />
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </details>
  );
}
