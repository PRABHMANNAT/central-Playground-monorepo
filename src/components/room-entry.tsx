'use client';
import { lazy, Suspense, useCallback, useState } from 'react';
import { JoiningMeeting } from './meeting-transition';
import { Prejoin } from './prejoin';
import type { Devices } from './device-preview';
import type { MeetingAvatar } from '@/lib/meeting-avatars';
const Meeting = lazy(() => import('./meeting'));

export function RoomEntry({ id }: { id: string }) {
  const [joining, setJoining] = useState<{
    devices: Devices;
    roomTitle: string;
    avatar?: MeetingAvatar;
  } | null>(null);
  const [avatarChoice, setAvatarChoice] = useState<MeetingAvatar | null>();
  const join = useCallback((devices: Devices, roomTitle: string, avatar?: MeetingAvatar) => {
    setJoining({ devices, roomTitle, avatar });
  }, []);
  const back = useCallback(() => setJoining(null), []);
  return joining ? (
    <Suspense fallback={<JoiningMeeting roomTitle={joining.roomTitle} onBack={back} />}>
      <Meeting id={id} {...joining} onBack={back} />
    </Suspense>
  ) : (
    <Prejoin id={id} avatarChoice={avatarChoice} onAvatarChange={setAvatarChoice} onJoin={join} />
  );
}
