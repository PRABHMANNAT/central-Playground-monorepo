'use client';
import { useEffect, useRef, useState } from 'react';
import { Video, Mic, MicOff, VideoOff, SlidersHorizontal } from 'lucide-react';
import { meetingAvatarSrc, type MeetingAvatar } from '@/lib/meeting-avatars';
import { useToast } from './providers';
import { isMobileCameraDevice, previewCameraConstraints } from '@/lib/camera-profile';
import { PreviewMedia } from '@/lib/preview-media';
export type Devices = { audio: boolean; video: boolean; audioId: string; videoId: string };
export function DevicePreview({
  avatar,
  onChange,
  onBusyChange,
  disabled = false,
}: {
  avatar?: MeetingAvatar;
  onChange: (value: Devices) => void;
  onBusyChange?: (busy: boolean) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null),
    stream = useRef<MediaStream | null>(null);
  const [settings, setSettings] = useState<Devices>({
      audio: false,
      video: false,
      audioId: '',
      videoId: '',
    }),
    [devices, setDevices] = useState<MediaDeviceInfo[]>([]),
    [busy, setBusy] = useState(false);
  const [level, setLevel] = useState(0);
  const [mediaOwner] = useState(
    () => new PreviewMedia((constraints) => navigator.mediaDevices.getUserMedia(constraints)),
  );
  const changing = useRef(false);
  const toast = useToast();
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    const video = ref.current;
    return () => {
      mounted.current = false;
      mediaOwner.stop();
      stream.current = null;
      if (video) video.srcObject = null;
    };
  }, [mediaOwner]);
  useEffect(() => {
    onChange(settings);
  }, [settings, onChange]);
  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);
  async function enable(next: Devices) {
    if (disabled || changing.current) return;
    changing.current = true;
    setBusy(true);
    mediaOwner.stop();
    stream.current = null;
    if (ref.current) ref.current.srcObject = null;
    try {
      if (!next.audio && !next.video) {
        setSettings(next);
        return;
      }
      const media = await mediaOwner.replace({
        audio: next.audio
          ? {
              echoCancellation: true,
              noiseSuppression: true,
              deviceId: next.audioId ? { exact: next.audioId } : undefined,
            }
          : false,
        video: next.video ? previewCameraConstraints(isMobileCameraDevice(), next.videoId) : false,
      });
      if (!media || !mounted.current) return;
      stream.current = media;
      if (ref.current) ref.current.srcObject = media;
      setSettings(next);
      // Some mobile browsers allow capture but restrict device enumeration.
      const available = await navigator.mediaDevices.enumerateDevices().catch(() => []);
      if (mounted.current) setDevices(available);
    } catch (e) {
      mediaOwner.stop();
      stream.current = null;
      if (!mounted.current) return;
      setSettings({ ...next, audio: false, video: false });
      toast(
        'Could not access that device. Check browser permissions, or join with your camera and microphone off.',
      );
    } finally {
      changing.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  useEffect(() => {
    if (!settings.audio || !stream.current) return;
    const ctx = new AudioContext();
    const analyzer = ctx.createAnalyser();
    ctx.createMediaStreamSource(stream.current).connect(analyzer);
    const data = new Uint8Array(analyzer.frequencyBinCount);
    const timer = setInterval(() => {
      analyzer.getByteFrequencyData(data);
      setLevel(data.reduce((s, v) => s + v, 0) / data.length / 128);
    }, 100);
    return () => {
      clearInterval(timer);
      void ctx.close();
      setLevel(0);
    };
  }, [settings]);
  return (
    <div className="device-preview">
      <div className="preview-stage" data-live={settings.video}>
        <video ref={ref} autoPlay playsInline muted className={settings.video ? '' : 'hidden'} />
        {!settings.video && (
          <div className="preview-placeholder">
            {avatar ? (
              <img
                className="preview-portrait"
                src={meetingAvatarSrc(avatar)}
                alt="Your meeting avatar"
              />
            ) : (
              <div className="preview-orbit">
                <VideoOff size={29} strokeWidth={1.5} aria-hidden="true" />
              </div>
            )}
            <h3>Camera is off</h3>
          </div>
        )}
        <div className="preview-label">
          <span className="pulse-dot" /> Camera preview
        </div>
        <div className="preview-controls">
          <button
            className={'control ' + (!settings.audio ? 'off' : '')}
            disabled={busy || disabled}
            aria-label={settings.audio ? 'Turn microphone off' : 'Turn microphone on'}
            onClick={() => enable({ ...settings, audio: !settings.audio })}
          >
            {settings.audio ? <Mic /> : <MicOff />}
          </button>
          <button
            className={'control ' + (!settings.video ? 'off' : '')}
            disabled={busy || disabled}
            aria-label={settings.video ? 'Turn camera off' : 'Turn camera on'}
            onClick={() => enable({ ...settings, video: !settings.video })}
          >
            {settings.video ? <Video /> : <VideoOff />}
          </button>
          <button
            className="control"
            disabled={busy || disabled}
            aria-label="Enable camera and microphone"
            title="Enable camera and microphone"
            onClick={() => enable({ ...settings, audio: true, video: true })}
          >
            <SlidersHorizontal size={18} />
          </button>
        </div>
      </div>
      <div className="device-selectors">
        <label>
          Microphone
          <select
            disabled={busy || disabled}
            aria-label="Microphone device"
            value={settings.audioId}
            onChange={(e) => enable({ ...settings, audioId: e.target.value, audio: true })}
          >
            <option value="">System default</option>
            {devices
              .filter((d) => d.kind === 'audioinput')
              .map((d) => (
                <option value={d.deviceId} key={d.deviceId}>
                  {d.label || 'Microphone'}
                </option>
              ))}
          </select>
        </label>
        <label>
          Camera
          <select
            disabled={busy || disabled}
            aria-label="Camera device"
            value={settings.videoId}
            onChange={(e) => enable({ ...settings, videoId: e.target.value, video: true })}
          >
            <option value="">System default</option>
            {devices
              .filter((d) => d.kind === 'videoinput')
              .map((d) => (
                <option value={d.deviceId} key={d.deviceId}>
                  {d.label || 'Camera'}
                </option>
              ))}
          </select>
        </label>
      </div>
      <div
        className="mic-meter"
        role="meter"
        aria-label="Microphone input level"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(Math.round(level * 100), 100)}
      >
        <span style={{ width: Math.min(level * 100, 100) + '%' }} />
      </div>
    </div>
  );
}
