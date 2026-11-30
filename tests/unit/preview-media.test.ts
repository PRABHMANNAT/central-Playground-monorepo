import { expect, test, vi } from 'vitest';
import { PreviewMedia } from '../../src/lib/preview-media';

function media() {
  const tracks = [{ stop: vi.fn() }, { stop: vi.fn() }];
  return { stream: { getTracks: () => tracks } as unknown as MediaStream, tracks };
}

test('replacing a preview releases all previous tracks before another capture starts', async () => {
  const first = media(),
    second = media();
  const capture = vi
    .fn()
    .mockResolvedValueOnce(first.stream)
    .mockImplementationOnce(async () => {
      for (const track of first.tracks) expect(track.stop).toHaveBeenCalledOnce();
      return second.stream;
    });
  const owner = new PreviewMedia(capture);
  expect(await owner.replace({ video: true })).toBe(first.stream);
  expect(await owner.replace({ video: true, audio: true })).toBe(second.stream);
  owner.stop();
  owner.stop();
  for (const track of second.tracks) expect(track.stop).toHaveBeenCalledOnce();
});

test('overlapping device requests never open concurrent cameras and obsolete captures are stopped', async () => {
  const first = media(),
    latest = media();
  let resolve!: (stream: MediaStream) => void;
  const pending = new Promise<MediaStream>((done) => {
    resolve = done;
  });
  const capture = vi.fn().mockReturnValueOnce(pending).mockResolvedValueOnce(latest.stream);
  const owner = new PreviewMedia(capture);
  const initial = owner.replace({ video: true });
  await Promise.resolve();
  expect(capture).toHaveBeenCalledOnce();
  const intermediate = owner.replace({ video: { deviceId: 'back' } });
  const final = owner.replace({ video: { deviceId: 'front' } });
  expect(capture).toHaveBeenCalledOnce();
  resolve(first.stream);
  expect(await initial).toBeNull();
  expect(await intermediate).toBeNull();
  expect(await final).toBe(latest.stream);
  expect(capture).toHaveBeenCalledTimes(2);
  expect(capture).toHaveBeenLastCalledWith({ video: { deviceId: 'front' } });
  for (const track of first.tracks) expect(track.stop).toHaveBeenCalledOnce();
  owner.stop();
});

test('leaving preview while a permission request is pending stops its late stream', async () => {
  const late = media();
  let resolve!: (stream: MediaStream) => void;
  const owner = new PreviewMedia(
    () =>
      new Promise((done) => {
        resolve = done;
      }),
  );
  const request = owner.replace({ video: true });
  await Promise.resolve();
  owner.stop();
  resolve(late.stream);
  expect(await request).toBeNull();
  for (const track of late.tracks) expect(track.stop).toHaveBeenCalledOnce();
});

test('permission denial does not poison the next capture attempt', async () => {
  const next = media();
  const capture = vi
    .fn()
    .mockRejectedValueOnce(new Error('Permission denied'))
    .mockResolvedValueOnce(next.stream);
  const owner = new PreviewMedia(capture);
  await expect(owner.replace({ video: true })).rejects.toThrow('Permission denied');
  expect(await owner.replace({ video: true })).toBe(next.stream);
  owner.stop();
});
