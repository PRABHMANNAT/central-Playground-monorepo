'use client';
import { useId, useState } from 'react';
import { ChevronDown, CircleUserRound } from 'lucide-react';
import { avatarCollections, meetingAvatarSrc, type MeetingAvatar } from '@/lib/meeting-avatars';

export function PrejoinAvatarPicker({
  avatar,
  onChange,
  disabled,
}: {
  avatar?: MeetingAvatar;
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
        {avatar ? (
          <img src={meetingAvatarSrc(avatar)} alt="" />
        ) : (
          <span className="avatar-picker-default">
            <CircleUserRound size={21} aria-hidden="true" />
          </span>
        )}
        <span>{avatar ? 'Change avatar' : 'Choose an avatar (optional)'}</span>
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
              <CircleUserRound size={25} aria-hidden="true" /> Default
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
