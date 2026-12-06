import { test, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  avatarCollections,
  isMeetingAvatar,
  isPlaygroundAvatar,
  meetingAvatarSrc,
  playgroundAvatarCollection,
} from '../../src/lib/meeting-avatars';

test('avatar collections use the requested order and keep all existing identifiers valid', () => {
  expect(avatarCollections.map((collection) => collection.id)).toEqual([
    'notion',
    'memo',
    '3d',
    'vibrent',
    'teams',
    'toon',
    'upstream',
  ]);
  for (const [prefix, count] of [
    ['notion', 15],
    ['memo', 35],
    ['3d', 5],
    ['vibrent', 31],
    ['teams', 9],
    ['toon', 10],
    ['upstream', 22],
  ] as const)
    for (let index = 1; index <= count; index++)
      expect(isMeetingAvatar(`${prefix}_${index}`)).toBe(true);
  const ids = avatarCollections.flatMap(({ options }) => options.map(({ id }) => id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(isMeetingAvatar('3d_10')).toBe(false);
  expect(isMeetingAvatar('../private')).toBe(false);
  for (const id of ids) expect(existsSync(resolve('public' + meetingAvatarSrc(id)))).toBe(true);
});

test('all eight Playground logo choices have usable assets and stay out of the public catalog', () => {
  expect(playgroundAvatarCollection.options).toHaveLength(8);
  expect(
    avatarCollections.flatMap(({ options }) => options).some(({ id }) => isPlaygroundAvatar(id)),
  ).toBe(false);
  for (const { id } of playgroundAvatarCollection.options) {
    expect(isMeetingAvatar(id)).toBe(true);
    expect(isPlaygroundAvatar(id)).toBe(true);
    const image = readFileSync(resolve('public' + meetingAvatarSrc(id)));
    expect(image.subarray(1, 4).toString()).toBe('PNG');
    expect(image.readUInt32BE(16)).toBe(256);
    expect(image.readUInt32BE(20)).toBe(256);
  }
  expect(isMeetingAvatar('playground_9')).toBe(false);
});

test('new Sikh portraits appear at the end and generated assets are optimized square PNGs', () => {
  expect(
    avatarCollections
      .find(({ id }) => id === 'notion')!
      .options.slice(-2)
      .map(({ id }) => id),
  ).toEqual(['notion_16', 'notion_17']);
  expect(
    avatarCollections
      .find(({ id }) => id === '3d')!
      .options.slice(-2)
      .map(({ id }) => id),
  ).toEqual(['3d_8', '3d_9']);
  expect(avatarCollections.find(({ id }) => id === 'vibrent')!.options.at(-1)!.id).toBe(
    'vibrent_28',
  );
  for (const id of ['notion_16', 'notion_17', '3d_6', '3d_7', '3d_8', '3d_9'] as const) {
    const bytes = readFileSync(resolve('public' + meetingAvatarSrc(id)));
    expect(bytes.subarray(1, 4).toString()).toBe('PNG');
    expect(bytes.readUInt32BE(16)).toBe(256);
    expect(bytes.readUInt32BE(20)).toBe(256);
    expect(bytes.length).toBeLessThan(150000);
  }
});
