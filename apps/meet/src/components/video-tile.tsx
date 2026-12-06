'use client';
import { useRef } from 'react';
import {
  VideoTrack,
  useIsSpeaking,
  useParticipantAttribute,
  isTrackReference,
  type TrackReferenceOrPlaceholder,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import {
  MicOff,
  Mic,
  PictureInPicture2,
  Maximize,
  Pin,
  PinOff,
  AudioLines,
  VideoOff,
} from 'lucide-react';
import { SpeakRequestIcon } from './speak-request-icon';
import { Avatar } from './avatar';
import { useToast } from './providers';
import { meetingAvatarAttribute } from '@/lib/meeting-avatars';
export function VideoTile({
  track,
  raised,
  pinned = false,
  onPin,
  expanded,
  onExpand,
}: {
  track: TrackReferenceOrPlaceholder;
  raised: boolean;
  pinned?: boolean;
  onPin?: () => void;
  expanded: boolean;
  onExpand: (button: HTMLButtonElement) => void;
}) {
  const microphoneOn = track.participant.isMicrophoneEnabled;
  const speaking = useIsSpeaking(track.participant) && microphoneOn;
  const ref = useRef<HTMLDivElement>(null),
    toast = useToast();
  const screen = track.source === Track.Source.ScreenShare;
  const avatar = useParticipantAttribute(meetingAvatarAttribute, {
    participant: track.participant,
  });
  const available =
    isTrackReference(track) && !!track.publication.track && !track.publication.isMuted;
  return (
    <div
      ref={ref}
      className={`tile ${speaking ? 'speaking' : ''} ${screen ? 'screen' : ''} ${track.participant.isLocal && !screen ? 'local' : ''}`}
      data-testid="participant-tile"
      data-focused={pinned}
      data-expanded={expanded}
      data-camera-off={!available}
    >
      {!available && (
        <div className="tile-avatar">
          <Avatar
            name={track.participant.name || 'Guest'}
            avatar={screen ? undefined : avatar}
            size="large"
          >
            {!screen && (
              <span
                className="avatar-mic"
                data-speaking={speaking}
                title={speaking ? 'Speaking' : microphoneOn ? 'Microphone on' : 'Microphone muted'}
              >
                {speaking ? (
                  <span className="voice-bars">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                ) : microphoneOn ? (
                  <Mic size={14} />
                ) : (
                  <MicOff size={14} />
                )}
              </span>
            )}
          </Avatar>
          <div className="tile-identity">
            <strong>{track.participant.name || 'Guest'}</strong>
            <small className="camera-status">
              <VideoOff size={13} aria-hidden="true" />
              {screen ? 'Screen share paused' : 'Camera off'}
              {!screen && (
                <span className="sr-only">
                  {speaking
                    ? ', speaking'
                    : microphoneOn
                      ? ', microphone on'
                      : ', microphone muted'}
                </span>
              )}
            </small>
          </div>
        </div>
      )}
      {available && <VideoTrack trackRef={track} className={screen ? 'screen-video' : ''} />}
      <div className="tile-label">
        {!microphoneOn && (available || screen) && <MicOff size={13} aria-label="Microphone off" />}
        {(available || track.participant.isLocal) && (
          <span>
            {available ? track.participant.name || 'Guest' : 'You'}
            {available && track.participant.isLocal ? ' (you)' : ''}
            {available && screen ? ' · screen' : ''}
          </span>
        )}
      </div>
      {(raised || (speaking && (available || screen))) && (
        <div className="tile-state" role="status">
          {raised ? (
            <>
              <SpeakRequestIcon pending size={14} /> Wants to speak
            </>
          ) : (
            <>
              <AudioLines size={14} /> Speaking
            </>
          )}
        </div>
      )}
      <div className="tile-actions">
        {onPin && (
          <button
            aria-label={`${pinned ? 'Unpin' : 'Pin'} ${track.participant.name || 'Guest'}`}
            aria-pressed={pinned}
            title={pinned ? 'Return to gallery' : 'Pin on your screen'}
            onClick={onPin}
          >
            {pinned ? <PinOff /> : <Pin />}
          </button>
        )}
        {available && (
          <button
            aria-label={`Picture in picture for ${track.participant.name}`}
            onClick={async () => {
              try {
                const video = ref.current?.querySelector('video');
                if (!document.pictureInPictureEnabled || !video)
                  throw new Error('Picture-in-picture is not supported in this browser.');
                await video.requestPictureInPicture();
              } catch (e) {
                toast((e as Error).message);
              }
            }}
          >
            <PictureInPicture2 />
          </button>
        )}
        <button
          aria-label={`Fullscreen ${track.participant.name || 'Guest'}${screen ? ' screen share' : ''}`}
          title="Fullscreen"
          onClick={(event) => onExpand(event.currentTarget)}
        >
          <Maximize />
        </button>
      </div>
    </div>
  );
}
