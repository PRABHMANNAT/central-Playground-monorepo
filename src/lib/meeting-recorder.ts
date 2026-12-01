import { RoomEvent, type Room } from 'livekit-client';
import type { LocalRecording } from './local-recordings';
import { createRecordingDestination } from './recording-destination';
import {
  preferredRecordingMime,
  recordingAudioBitrate,
  recordingVideoBitrate,
} from './recording-format';

const captureEvents = [
  RoomEvent.TrackSubscribed,
  RoomEvent.TrackUnsubscribed,
  RoomEvent.TrackMuted,
  RoomEvent.TrackUnmuted,
  RoomEvent.LocalTrackPublished,
  RoomEvent.LocalTrackUnpublished,
  RoomEvent.ParticipantDisconnected,
  RoomEvent.Reconnected,
] as const;

type CaptureDevices = MediaDevices & {
  setCaptureHandleConfig?: (config: { handle: string; permittedOrigins: string[] }) => void;
};
type DisplayTrack = MediaStreamTrack & { getCaptureHandle?: () => { handle: string } | null };

export function identifyMeetingTab(handle: string) {
  if (window.top !== window) return;
  (navigator.mediaDevices as CaptureDevices | undefined)?.setCaptureHandleConfig?.({
    handle,
    permittedOrigins: [location.origin],
  });
}

export function recordingSupported() {
  return (
    typeof MediaRecorder !== 'undefined' &&
    !!navigator.mediaDevices?.getDisplayMedia &&
    typeof AudioContext !== 'undefined'
  );
}

// The chooser must open synchronously inside the user's confirmation click.
export async function prepareRecording(
  room: Room,
  handle: string,
  recording: LocalRecording,
  onFinished: (saved: boolean, error: string) => Promise<void>,
  settings?: { mime: string; file?: FileSystemFileHandle },
) {
  const audio = new AudioContext();
  const devices = navigator.mediaDevices as CaptureDevices;
  const options = {
    video: {
      displaySurface: 'browser',
      width: { ideal: 1280 },
      height: { ideal: 720 },
      frameRate: { ideal: 24, max: 30 },
    },
    audio: {
      suppressLocalAudioPlayback: false,
      restrictOwnAudio: false,
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
    preferCurrentTab: true,
    selfBrowserSurface: 'include',
    surfaceSwitching: 'exclude',
    monitorTypeSurfaces: 'exclude',
  };
  let display: MediaStream | undefined;
  let mixedAudio: MediaStream | undefined;
  let destination: Awaited<ReturnType<typeof createRecordingDestination>> | undefined;
  let silence: ConstantSourceNode | undefined;
  const sources = new Map<MediaStreamTrack, MediaStreamAudioSourceNode>();
  let sync = () => {};
  const cleanup = () => {
    for (const event of captureEvents) room.off(event, sync);
    sources.forEach((source) => source.disconnect());
    silence?.stop();
    silence?.disconnect();
    display?.getTracks().forEach((track) => track.stop());
    mixedAudio?.getTracks().forEach((track) => track.stop());
    void audio.close().catch(() => {});
  };
  try {
    const selecting = devices.getDisplayMedia(options as DisplayMediaStreamOptions);
    const resumed = audio.resume().then(
      () => true,
      () => false,
    );
    display = await selecting;
    if (!(await resumed)) throw new Error('Meeting audio could not start. Try recording again.');
    const video = display.getVideoTracks()[0] as DisplayTrack | undefined;
    if (!video) throw new Error('No meeting video was selected.');
    const surface = video.getSettings().displaySurface;
    if (
      (surface && surface !== 'browser') ||
      (devices.setCaptureHandleConfig &&
        video.getCaptureHandle &&
        video.getCaptureHandle()?.handle !== handle)
    )
      throw new Error('Select this meeting tab in the browser chooser.');
    const mix = audio.createMediaStreamDestination();
    mixedAudio = mix.stream;
    // Keep the audio clock running even when everyone is muted and tab audio
    // wasn't selected; otherwise some encoders wait forever for audio packets.
    silence = audio.createConstantSource();
    silence.offset.value = 0;
    silence.connect(mix);
    silence.start();
    const tabAudio = display.getAudioTracks()[0];
    sync = () => {
      const tracks = new Set<MediaStreamTrack>();
      if (tabAudio?.readyState === 'live') tracks.add(tabAudio);
      // The tab mix includes remote playback. Always add the local published mic.
      const participants =
        tabAudio?.readyState === 'live'
          ? [room.localParticipant]
          : [room.localParticipant, ...room.remoteParticipants.values()];
      for (const participant of participants) {
        for (const pub of participant.audioTrackPublications.values()) {
          const track = pub.track?.mediaStreamTrack;
          if (track?.readyState === 'live' && !pub.isMuted) tracks.add(track);
        }
      }
      for (const [track, node] of sources)
        if (!tracks.has(track)) {
          node.disconnect();
          sources.delete(track);
        }
      for (const track of tracks)
        if (!sources.has(track)) {
          const node = audio.createMediaStreamSource(new MediaStream([track]));
          node.connect(mix);
          sources.set(track, node);
        }
    };
    sync();
    for (const event of captureEvents) room.on(event, sync);
    tabAudio?.addEventListener('ended', sync, { once: true });
    const output = new MediaStream([video, ...mix.stream.getAudioTracks()]);
    const mimeType =
      settings?.mime || preferredRecordingMime((mime) => MediaRecorder.isTypeSupported(mime));
    if (!mimeType || !MediaRecorder.isTypeSupported(mimeType))
      throw new Error('This browser cannot record the selected video format.');
    const encoder = new MediaRecorder(output, {
      mimeType,
      videoBitsPerSecond: recordingVideoBitrate,
      audioBitsPerSecond: recordingAudioBitrate,
    });
    recording.mime = encoder.mimeType;
    destination = await createRecordingDestination(recording, settings?.file);
    const storage = destination;
    let writes = Promise.resolve(),
      queuedBytes = 0,
      written = 0,
      failure = '',
      started = false,
      done = false;
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const finalize = async () => {
      if (done) return;
      done = true;
      tabAudio?.removeEventListener('ended', sync);
      cleanup();
      await writes;
      recording.error = failure || undefined;
      let saved = written > 0;
      try {
        if (saved) await storage.finish();
        else await storage.abort();
      } catch {
        saved = false;
        failure = 'Could not finish saving the recording. Check free space and file permissions.';
        await storage.abort().catch(() => {});
      }
      try {
        await onFinished(saved, failure);
      } finally {
        finish();
      }
    };
    const stop = () => {
      if (encoder.state !== 'inactive') encoder.stop();
      else if (!started) void finalize();
      return finished;
    };
    encoder.ondataavailable = ({ data }) => {
      if (!data.size) return;
      queuedBytes += data.size;
      if (!failure && (recording.bytes ?? 0) + queuedBytes >= storage.limit) {
        failure = 'Browser storage limit reached. The recording stopped and will download now.';
        void stop();
      } else if (!failure && queuedBytes > 16 * 1024 * 1024) {
        failure = 'Device storage could not keep up. The recording stopped to finish saving.';
        void stop();
      }
      writes = writes.then(async () => {
        try {
          await storage.write(data);
          written++;
        } catch {
          failure = 'Storage is full or unavailable. Recording stopped. Check your local copy.';
          void stop();
        } finally {
          queuedBytes -= data.size;
        }
      });
    };
    encoder.onerror = () => {
      failure = 'The browser interrupted this recording.';
      void stop();
    };
    encoder.onstop = () => {
      void finalize();
    };
    video.addEventListener('ended', () => void stop(), { once: true });
    return {
      stop,
      start() {
        if (done || video.readyState !== 'live')
          throw new Error('Tab capture ended before recording began.');
        encoder.start(1000);
        started = true;
      },
    };
  } catch (error) {
    cleanup();
    await destination?.abort().catch(() => {});
    throw error;
  }
}
