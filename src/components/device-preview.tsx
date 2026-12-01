'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Mic, MicOff, Video, VideoOff, SlidersHorizontal } from 'lucide-react';
import { meetingAvatarSrc, type MeetingAvatar } from '@/lib/meeting-avatars';
import { useToast } from './providers';
import { Avatar } from './avatar';
import { isMobileCameraDevice, previewCameraConstraints } from '@/lib/camera-profile';
import { PreviewMedia } from '@/lib/preview-media';
export type Devices = { audio: boolean; video: boolean; audioId: string; videoId: string };
export function DevicePreview({
  avatar,
  name,
  onChange,
  onBusyChange,
  disabled = false,
}: {
  avatar?: MeetingAvatar;
  name: string;
  onChange: (value: Devices) => void;
  onBusyChange?: (busy: boolean) => void;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null),
    stream = useRef<MediaStream | null>(null),
    settingsMenu = useRef<HTMLDetailsElement>(null);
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
    const closeOutside = (event: PointerEvent) => {
      const menu = settingsMenu.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target))
        menu.open = false;
    };
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !settingsMenu.current?.open) return;
      settingsMenu.current.open = false;
      settingsMenu.current.querySelector('summary')?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape);
    };
  }, []);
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
    <section className="device-preview" aria-label="Camera and microphone preview">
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
              <Avatar name={name} size="large" />
            )}
            {name.trim() && <strong className="preview-name">{name.trim()}</strong>}
            <h3>
              <VideoOff size={14} aria-hidden="true" /> Camera is off
            </h3>
            <p>
              {avatar
                ? 'Others will see your avatar.'
                : 'Your camera stays off until you turn it on.'}
            </p>
          </div>
        )}
        <div className="preview-label">
          <span aria-hidden="true" /> Camera preview
        </div>
      </div>
      <div className="preview-toolbar">
        <div className="preview-controls">
          <button
            type="button"
            className="preview-toggle"
            data-enabled={settings.audio}
            aria-pressed={settings.audio}
            disabled={busy || disabled}
            aria-label={
              settings.audio ? 'Mic on, turn microphone off' : 'Mic off, turn microphone on'
            }
            onClick={() => enable({ ...settings, audio: !settings.audio })}
          >
            {settings.audio ? (
              <Mic size={18} aria-hidden="true" />
            ) : (
              <MicOff size={18} aria-hidden="true" />
            )}
            {settings.audio ? 'Mic on' : 'Mic off'}
          </button>
          <button
            type="button"
            className="preview-toggle"
            data-enabled={settings.video}
            aria-pressed={settings.video}
            disabled={busy || disabled}
            aria-label={
              settings.video ? 'Camera on, turn camera off' : 'Camera off, turn camera on'
            }
            onClick={() => enable({ ...settings, video: !settings.video })}
          >
            {settings.video ? (
              <Video size={18} aria-hidden="true" />
            ) : (
              <VideoOff size={18} aria-hidden="true" />
            )}
            {settings.video ? 'Camera on' : 'Camera off'}
          </button>
        </div>
        <details className="device-settings" ref={settingsMenu}>
          <summary aria-label="Device settings">
            <span>
              <SlidersHorizontal size={17} aria-hidden="true" />{' '}
              <span className="device-settings-long">Device settings</span>
              <span className="device-settings-short">Settings</span>
            </span>{' '}
            <ChevronDown className="device-settings-chevron" size={16} aria-hidden="true" />
          </summary>
          <div className="device-settings-panel">
            <div className="device-selectors">
              {(
                [
                  ['audio', 'audioinput', 'Microphone', Mic, settings.audioId],
                  ['video', 'videoinput', 'Camera', Video, settings.videoId],
                ] as const
              ).map(([kind, deviceKind, label, Icon, value]) => (
                <label key={kind}>
                  {label}
                  <span className="device-select">
                    <Icon className="device-select-icon" size={17} aria-hidden="true" />
                    <select
                      disabled={busy || disabled}
                      aria-label={`${label} device`}
                      value={value}
                      onChange={(e) =>
                        enable({ ...settings, [`${kind}Id`]: e.target.value, [kind]: true })
                      }
                    >
                      <option value="">System default</option>
                      {devices
                        .filter((d) => d.kind === deviceKind)
                        .map((d) => (
                          <option value={d.deviceId} key={d.deviceId}>
                            {d.label || label}
                          </option>
                        ))}
                    </select>
                    <ChevronDown className="device-select-chevron" size={15} aria-hidden="true" />
                  </span>
                </label>
              ))}
            </div>
            {settings.audio && (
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
            )}
            {(!settings.audio || !settings.video) && (
              <div className="device-settings-actions">
                <button
                  type="button"
                  className="prejoin-text-action"
                  disabled={busy || disabled}
                  aria-label="Enable both camera and microphone"
                  onClick={() => enable({ ...settings, audio: true, video: true })}
                >
                  Enable both
                </button>
              </div>
            )}
          </div>
        </details>
      </div>
    </section>
  );
}
