'use client';

import { useEffect, useRef, useState } from 'react';
import { Aperture, Ban, Check, LoaderCircle, Video } from 'lucide-react';
import { TrackEvent, type LocalVideoTrack } from 'livekit-client';
import type {
  BackgroundProcessorWrapper,
  SwitchBackgroundProcessorOptions,
} from '@livekit/track-processors';

const presets = [
  'Original',
  'Blur',
  'Linen',
  'Loft',
  'Atrium',
  'Cove',
  'Study',
  'Skyline',
  'Garden',
  'Gallery',
  'Alpine',
  'Dunes',
  'Nightfall',
] as const;
type Preset = (typeof presets)[number];
const processorName = 'playground-camera-background';
const choices = new WeakMap<BackgroundProcessorWrapper, Preset>();

function activeProcessor(track?: LocalVideoTrack) {
  const processor = track?.getProcessor();
  if (processor?.name === processorName) return processor as BackgroundProcessorWrapper;
}

function sceneImage(preset: Preset, folder = '/camera') {
  return preset === 'Original' || preset === 'Blur'
    ? undefined
    : `${folder}/${preset.toLowerCase()}.webp`;
}

export function CameraBackground({
  track,
  cameraOn,
  showPreview,
  standalone = false,
  cameraBusy,
  onEnable,
}: {
  track?: LocalVideoTrack;
  cameraOn: boolean;
  showPreview: boolean;
  standalone?: boolean;
  cameraBusy: boolean;
  onEnable: () => Promise<boolean | undefined>;
}) {
  const preview = useRef<HTMLVideoElement>(null);
  const current = useRef(track);
  const applying = useRef(false);
  const [selected, setSelected] = useState<Preset>('Original');
  const [pending, setPending] = useState<Preset | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    current.current = track;
    const sync = () => {
      const processor = activeProcessor(track);
      setSelected((processor && choices.get(processor)) || 'Original');
    };
    sync();
    setError('');
    track?.on(TrackEvent.TrackProcessorUpdate, sync);
    return () => {
      current.current = undefined;
      track?.off(TrackEvent.TrackProcessorUpdate, sync);
    };
  }, [track]);

  useEffect(() => {
    const video = preview.current;
    if (!track || !cameraOn || !showPreview || !video) return;
    track.attach(video);
    return () => {
      track.detach(video);
    };
  }, [track, cameraOn, showPreview]);

  async function apply(preset: Preset) {
    if (!track || !cameraOn || applying.current || preset === selected) return;
    applying.current = true;
    setPending(preset);
    setError('');
    let created: BackgroundProcessorWrapper | undefined;
    try {
      const existing = activeProcessor(track);
      if (preset === 'Original') {
        if (existing) await track.stopProcessor(false);
      } else {
        const { BackgroundProcessor, supportsBackgroundProcessors } =
          await import('@livekit/track-processors');
        if (!supportsBackgroundProcessors()) {
          setError('Camera backgrounds need a browser with WebGL 2.');
          return;
        }
        const imagePath = sceneImage(preset);
        // The processor logs an initial image load failure internally. Verify the scene
        // first so a missing image never replaces a working background.
        if (imagePath) {
          const image = new Image();
          image.src = imagePath;
          await image.decode();
        }
        if (current.current !== track || track.isMuted) return;
        const options: SwitchBackgroundProcessorOptions = imagePath
          ? { mode: 'virtual-background', imagePath }
          : { mode: 'background-blur', blurRadius: 14 };
        if (existing) {
          await existing.switchTo(options);
          choices.set(existing, preset);
        } else {
          created = BackgroundProcessor(
            {
              ...options,
              assetPaths: {
                tasksVisionFileSet: '/camera/wasm',
                modelAssetPath: '/camera/selfie-segmenter-v1.tflite',
              },
            },
            processorName,
          );
          choices.set(created, preset);
          await track.setProcessor(created);
          if (current.current !== track && track.getProcessor() === created) {
            await track.stopProcessor(false);
          }
        }
      }
      if (current.current === track) setSelected(preset);
    } catch {
      if (created) {
        if (track.getProcessor() === created) await track.stopProcessor(false).catch(() => {});
        else await created.destroy().catch(() => {});
      }
      if (current.current === track) setError('Couldn’t apply this background. Try again.');
    } finally {
      applying.current = false;
      setPending(null);
    }
  }

  if (!showPreview) return null;
  return (
    <section className="camera-background" aria-label="Camera background">
      {(!standalone || !cameraOn) && (
        <div className="background-heading">
          {!standalone && <h3>Background</h3>}
          {!cameraOn && (
            <button
              type="button"
              disabled={cameraBusy}
              onClick={async () => {
                setError('');
                if ((await onEnable()) === false)
                  setError('Check camera access in your browser and try again.');
              }}
            >
              <Video size={15} aria-hidden="true" /> {cameraBusy ? 'Starting…' : 'Turn camera on'}
            </button>
          )}
        </div>
      )}
      {cameraOn && track && (
        <video
          className="camera-background-preview"
          ref={preview}
          autoPlay
          playsInline
          muted
          aria-label="Your camera preview"
        />
      )}
      <div
        className="background-presets"
        role="group"
        aria-label="Background choices"
        aria-busy={!!pending}
      >
        {presets.map((preset) => {
          const src = sceneImage(preset, '/camera/thumbnails');
          return (
            <button
              key={preset}
              type="button"
              aria-label={preset}
              aria-pressed={selected === preset}
              disabled={!cameraOn || !track}
              aria-disabled={!cameraOn || !track || !!pending}
              onClick={() => void apply(preset)}
            >
              <span
                className="background-swatch"
                data-preset={preset}
                style={src ? { backgroundImage: `url(${src})` } : undefined}
              >
                {preset === 'Original' && <Ban size={17} aria-hidden="true" />}
                {preset === 'Blur' && <Aperture size={17} aria-hidden="true" />}
                {(selected === preset || pending === preset) && (
                  <i>
                    {pending === preset ? (
                      <LoaderCircle size={11} className="spin" aria-hidden="true" />
                    ) : (
                      <Check size={10} strokeWidth={3} aria-hidden="true" />
                    )}
                  </i>
                )}
              </span>
              <span>{preset}</span>
            </button>
          );
        })}
      </div>
      <span className="sr-only" role="status">
        {pending ? `Applying ${pending}` : ''}
      </span>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
