'use client';

import { useState } from 'react';
import { useMediaDeviceSelect } from '@livekit/components-react';
import { ChevronDown, Mic, Video } from 'lucide-react';

export function MeetingDeviceSelect({ kind }: { kind: 'audioinput' | 'videoinput' }) {
  const label = kind === 'audioinput' ? 'Microphone' : 'Camera';
  const Icon = kind === 'audioinput' ? Mic : Video;
  const { devices, activeDeviceId, setActiveMediaDevice } = useMediaDeviceSelect({
    kind,
    requestPermissions: false,
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const available = devices.filter((device) => device.deviceId);
  const selected = available.some((device) => device.deviceId === activeDeviceId)
    ? activeDeviceId
    : 'default';

  async function choose(id: string) {
    setPending(true);
    setError('');
    try {
      await setActiveMediaDevice(id, { exact: id !== 'default' });
    } catch {
      setError(`Couldn’t switch the ${label.toLowerCase()}. Check its connection and try again.`);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="meeting-input">
      <label>
        <span>{label}</span>
        <span className="meeting-input-control">
          <Icon size={17} aria-hidden="true" />
          <select
            aria-label={label}
            value={selected}
            onChange={(event) => void choose(event.target.value)}
            disabled={pending || !available.length}
            aria-busy={pending}
          >
            {!available.some((device) => device.deviceId === 'default') && (
              <option value="default">System default</option>
            )}
            {available.map((device, index) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label || `${label} ${index + 1}`}
              </option>
            ))}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </span>
      </label>
      {error && (
        <p role="alert" className="error-message">
          {error}
        </p>
      )}
    </div>
  );
}
