const formats = [
  'video/mp4;codecs=avc1.42E01F,mp4a.40.2',
  'video/mp4',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];

export const recordingVideoBitrate = 1_500_000;
export const recordingAudioBitrate = 96_000;

export function preferredRecordingMime(supported: (mime: string) => boolean): string {
  return formats.find(supported) || '';
}

export function recordingExtension(mime: string) {
  return mime.split(';')[0] === 'video/mp4' ? 'mp4' : 'webm';
}

export function recordingFilename(title: string, started: number, mime: string) {
  const name = title.replace(/[^\p{L}\p{N}_-]+/gu, '-').slice(0, 80) || 'Meeting';
  const timestamp = new Date(started).toISOString().replace(/[:.]/g, '-');
  return `${name}-${timestamp}.${recordingExtension(mime)}`;
}

export function recordingSize(bytes: number) {
  return bytes < 1_000_000
    ? `${Math.max(1, Math.round(bytes / 1000))} KB`
    : `${(bytes / 1_000_000).toFixed(1)} MB`;
}
