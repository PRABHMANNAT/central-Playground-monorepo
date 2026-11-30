import { expect, test } from 'vitest';
import { VideoPresets } from 'livekit-client';
import {
  cameraCaptureOptions,
  cameraRoomOptions,
  isCameraDeviceError,
  isMobileCameraDevice,
  previewCameraConstraints,
} from '../../src/lib/camera-profile';

test('phone camera profile covers iOS and Android without treating touch laptops as phones', () => {
  for (const device of [
    { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' },
    { userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) Mobile' },
    { userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)' },
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', maxTouchPoints: 5 },
    { userAgent: 'Reduced UA', userAgentData: { mobile: true } },
  ])
    expect(isMobileCameraDevice(device)).toBe(true);
  for (const device of [
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', maxTouchPoints: 10 },
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)', maxTouchPoints: 0 },
    { userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' },
  ])
    expect(isMobileCameraDevice(device)).toBe(false);
});

test('phone preview, initial publication and subsequent camera enables share bounded capture settings', () => {
  const preview = previewCameraConstraints(true, 'front-camera');
  const capture = cameraCaptureOptions(true, 'front-camera');
  const room = cameraRoomOptions(true);
  expect(preview.width).toEqual({ ideal: 640, max: 640 });
  expect(preview.height).toEqual({ ideal: 360, max: 360 });
  expect(preview.frameRate).toEqual({ ideal: 15, max: 15 });
  expect(preview.deviceId).toEqual({ exact: 'front-camera' });
  expect(capture.deviceId).toBe('front-camera');
  expect(capture.resolution).toMatchObject({ width: 640, height: 360, frameRate: 15 });
  expect(room.videoCaptureDefaults).toEqual(cameraCaptureOptions(true));
  expect(room.publishDefaults).toMatchObject({
    simulcast: false,
    videoEncoding: { maxBitrate: 450000, maxFramerate: 15 },
  });
  expect(room.adaptiveStream).toEqual({ pixelDensity: 1 });
});

test('desktop cameras retain the existing 720p preset and simulcast', () => {
  const options = cameraRoomOptions(false);
  expect(options.videoCaptureDefaults?.resolution).toEqual(VideoPresets.h720.resolution);
  expect(options.publishDefaults).toEqual({ simulcast: true });
  expect(options.adaptiveStream).toBe(true);
  expect(previewCameraConstraints(false)).toEqual({
    width: { ideal: 1280 },
    height: { ideal: 720 },
  });
});

test('device acquisition errors are recoverable while room connection errors remain fatal', () => {
  for (const name of [
    'NotAllowedError',
    'NotReadableError',
    'OverconstrainedError',
    'AbortError',
  ]) {
    expect(isCameraDeviceError(Object.assign(new Error('Camera unavailable'), { name }))).toBe(
      true,
    );
  }
  expect(isCameraDeviceError(new Error('Could not connect to server'))).toBe(false);
});
