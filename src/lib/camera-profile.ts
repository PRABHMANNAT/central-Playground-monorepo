import type { RoomOptions, VideoCaptureOptions } from 'livekit-client';

type DeviceInfo = {
  userAgent: string;
  maxTouchPoints?: number;
  userAgentData?: { mobile: boolean };
};

export function isMobileCameraDevice(device?: DeviceInfo): boolean {
  const info: DeviceInfo | undefined =
    device ?? (typeof navigator === 'undefined' ? undefined : navigator);
  if (!info) return false;
  return (
    info.userAgentData?.mobile === true ||
    /Android|iPhone|iPad|iPod/i.test(info.userAgent) ||
    (/Macintosh/i.test(info.userAgent) && (info.maxTouchPoints ?? 0) > 1)
  );
}

export function cameraCaptureOptions(mobile: boolean, deviceId?: string): VideoCaptureOptions {
  return {
    ...(deviceId ? { deviceId } : {}),
    resolution: mobile
      ? { width: 640, height: 360, frameRate: 15, aspectRatio: 16 / 9 }
      : { width: 1280, height: 720, frameRate: 30, aspectRatio: 16 / 9 },
    ...(mobile ? { frameRate: { ideal: 15, max: 15 } } : {}),
  };
}

export function previewCameraConstraints(
  mobile: boolean,
  deviceId?: string,
): MediaTrackConstraints {
  return {
    width: mobile ? { ideal: 640, max: 640 } : { ideal: 1280 },
    height: mobile ? { ideal: 360, max: 360 } : { ideal: 720 },
    ...(mobile ? { frameRate: { ideal: 15, max: 15 } } : {}),
    ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
  };
}

export function cameraRoomOptions(mobile: boolean): RoomOptions {
  return {
    adaptiveStream: mobile ? { pixelDensity: 1 } : true,
    dynacast: true,
    videoCaptureDefaults: cameraCaptureOptions(mobile),
    publishDefaults: mobile
      ? { simulcast: false, videoEncoding: { maxBitrate: 450_000, maxFramerate: 15 } }
      : { simulcast: true },
  };
}

export function isCameraDeviceError(error: Error): boolean {
  return /^(NotAllowedError|PermissionDeniedError|NotFoundError|DevicesNotFoundError|NotReadableError|TrackStartError|OverconstrainedError|ConstraintNotSatisfiedError|AbortError)$/.test(
    error.name,
  );
}
