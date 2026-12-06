'use client';

import { useState } from 'react';
import { useMediaDeviceSelect } from '@livekit/components-react';
import { Mic, Video } from 'lucide-react';
import { MeetingOptionPicker } from './meeting-option-picker';

function describeDevice(device: MediaDeviceInfo, fallback: string) {
  const { deviceId: id, label } = device;
  if (id !== 'default' && id !== 'communications') return { id, name: label || fallback };
  const name = id === 'default' ? 'System default' : 'Communications default';
  const detail = label.replace(/^(default|communications)\s*[-–:]\s*/i, '').trim();
  return { id, name, detail: detail === name ? '' : detail };
}

export function MeetingDeviceSelect({ kind }: { kind: 'audioinput' | 'videoinput' }) {
  const label = kind === 'audioinput' ? 'Microphone' : 'Camera';
  const { devices, activeDeviceId, setActiveMediaDevice } = useMediaDeviceSelect({
    kind,
    requestPermissions: false,
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const options = devices
    .filter((device) => device.deviceId)
    .map((device, index) => describeDevice(device, `${label} ${index + 1}`));
  if (options.length && !options.some((option) => option.id === 'default'))
    options.unshift({ id: 'default', name: 'System default' });
  const selected = options.find((option) => option.id === activeDeviceId)?.id ?? 'default';

  async function choose(deviceId: string) {
    setPending(true);
    setError('');
    try {
      await setActiveMediaDevice(deviceId, { exact: deviceId !== 'default' });
    } catch {
      setError(`Couldn’t switch the ${label.toLowerCase()}. Check its connection and try again.`);
    } finally {
      setPending(false);
    }
  }

  return (
    <MeetingOptionPicker
      label={label}
      icon={kind === 'audioinput' ? Mic : Video}
      options={options}
      value={selected}
      onChange={choose}
      pending={pending}
      error={error}
      emptyLabel="No devices listed"
    />
  );
}
