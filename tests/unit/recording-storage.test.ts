import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  preferredRecordingMime,
  recordingFilename,
  recordingSize,
} from '../../src/lib/recording-format';
import {
  browserRecordingLimit,
  createRecordingDestination,
  chooseRecordingFile,
} from '../../src/lib/recording-destination';
import type { LocalRecording } from '../../src/lib/local-recordings';

const local = vi.hoisted(() => ({ appendRecordingChunk: vi.fn(), finishRecording: vi.fn() }));
vi.mock('../../src/lib/local-recordings', () => local);
const estimate = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('navigator', { storage: { estimate } });
  vi.stubGlobal('indexedDB', {});
  estimate.mockResolvedValue({ quota: 2 ** 30, usage: 0 });
});
afterEach(() => vi.unstubAllGlobals());
const record = (): LocalRecording => ({
  id: 'r1',
  scope: 'room/person',
  title: 'Design review',
  started: 1000,
  mime: 'video/mp4',
});

test('prefers genuine MP4 and falls back to WebM without renaming the container', () => {
  expect(preferredRecordingMime(() => true)).toMatch(/^video\/mp4/);
  const mime = preferredRecordingMime((type) => type.startsWith('video/webm'));
  expect(recordingFilename('Review', 1000, mime)).toMatch(/\.webm$/);
  expect(recordingFilename('Review', 1000, 'video/mp4;codecs=avc1')).toMatch(/\.mp4$/);
  expect(preferredRecordingMime(() => false)).toBe('');
  expect(recordingSize(12_000_000)).toBe('12.0 MB');
});

test('direct device file bypasses browser storage and does not duplicate video', async () => {
  const writer = { write: vi.fn(), close: vi.fn(), abort: vi.fn() };
  const file = {
    createWritable: vi.fn().mockResolvedValue(writer),
  } as unknown as FileSystemFileHandle;
  vi.stubGlobal('indexedDB', undefined);
  const item = record(),
    chunk = new Blob(['video']);
  const target = await createRecordingDestination(item, file);
  await target.write(chunk);
  await target.finish();
  expect(writer.write).toHaveBeenCalledWith(chunk);
  expect(writer.close).toHaveBeenCalledOnce();
  expect(estimate).not.toHaveBeenCalled();
  expect(local.appendRecordingChunk).not.toHaveBeenCalled();
  expect(local.finishRecording).not.toHaveBeenCalled();
  expect(item.bytes).toBe(chunk.size);
});

test('empty or cancelled direct captures abort instead of replacing the file', async () => {
  const writer = { write: vi.fn(), close: vi.fn(), abort: vi.fn() };
  const file = {
    createWritable: vi.fn().mockResolvedValue(writer),
  } as unknown as FileSystemFileHandle;
  await (await createRecordingDestination(record(), file)).abort();
  expect(writer.abort).toHaveBeenCalledOnce();
  expect(writer.close).not.toHaveBeenCalled();
});

test('browser fallback budgets free space, counts committed bytes and retains recovery metadata', async () => {
  const item = record();
  estimate.mockResolvedValue({ quota: 100 * 1024 * 1024, usage: 0 });
  const target = await createRecordingDestination(item);
  expect(target.limit).toBe(68 * 1024 * 1024);
  const chunk = new Blob(['data']);
  await target.write(chunk);
  expect(local.appendRecordingChunk).toHaveBeenCalledWith(
    expect.objectContaining({ bytes: 4 }),
    0,
    chunk,
  );
  await target.finish();
  expect(local.finishRecording).toHaveBeenCalledWith(expect.objectContaining({ bytes: 4 }));
  item.error = 'Storage limit reached';
  await target.finish();
  expect(local.finishRecording).toHaveBeenLastCalledWith(
    expect.objectContaining({ error: 'Storage limit reached' }),
  );
  expect((await createRecordingDestination(record())).limit).toBeLessThanOrEqual(
    browserRecordingLimit,
  );
});

test('low browser quota rejects capture before any chunks are written', async () => {
  estimate.mockResolvedValue({ quota: 32 * 1024 * 1024, usage: 0 });
  await expect(createRecordingDestination(record())).rejects.toThrow('Browser storage is low');
  expect(local.appendRecordingChunk).not.toHaveBeenCalled();
});

test('file permission failures ask for another destination without starting browser storage', async () => {
  const file = {
    createWritable: vi.fn().mockRejectedValue(new DOMException('Denied', 'NotAllowedError')),
  } as unknown as FileSystemFileHandle;
  await expect(createRecordingDestination(record(), file)).rejects.toThrow('Check permissions');
  expect(local.appendRecordingChunk).not.toHaveBeenCalled();
});

test('a device write failure or final close failure is not reported as a saved recording', async () => {
  const writer = {
    write: vi.fn().mockRejectedValue(new Error('Disk full')),
    close: vi.fn().mockRejectedValue(new Error('Permission lost')),
    abort: vi.fn(),
  };
  const file = {
    createWritable: vi.fn().mockResolvedValue(writer),
  } as unknown as FileSystemFileHandle;
  const item = record(),
    target = await createRecordingDestination(item, file);
  await expect(target.write(new Blob(['data']))).rejects.toThrow('Disk full');
  expect(item.bytes).toBeUndefined();
  await expect(target.finish()).rejects.toThrow('Permission lost');
});

test('save picker uses the real container extension and rejects a mismatched file name', async () => {
  const picker = vi.fn().mockResolvedValue({ name: 'review.mp4' });
  vi.stubGlobal('window', { showSaveFilePicker: picker });
  await chooseRecordingFile('Review', 'video/mp4');
  expect(picker).toHaveBeenCalledWith(
    expect.objectContaining({
      types: [{ description: 'MP4 video', accept: { 'video/mp4': ['.mp4'] } }],
    }),
  );
  picker.mockResolvedValue({ name: 'review.webm' });
  await expect(chooseRecordingFile('Review', 'video/mp4')).rejects.toThrow('.mp4');
});
