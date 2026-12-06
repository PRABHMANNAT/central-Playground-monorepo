import { test, expect, vi } from 'vitest';
import { actionInput, credentials, roomInput, safeUrl } from '../../src/lib/schemas';
test('invalid review protocols never become clickable product links', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,evil', 'http://example.com'])
    expect(safeUrl.safeParse(url).success).toBe(false);
  expect(safeUrl.safeParse('https://example.com').success).toBe(true);
});
test('unbounded or unknown commands cannot enter room state', () => {
  for (const command of [
    { type: 'admin' },
    { type: 'chat', text: 'x'.repeat(2001) },
    { type: 'reaction', emoji: '💣' },
    { type: 'rating', rating: 6, text: '' },
    { type: 'timer', seconds: -1 },
    { type: 'timer', seconds: 3601 },
  ])
    expect(actionInput.safeParse(command).success).toBe(false);
});

test('meeting feedback accepts an optional comment up to 125 characters', () => {
  expect(actionInput.safeParse({ type: 'rating', rating: 5, text: '' }).success).toBe(true);
  expect(actionInput.safeParse({ type: 'rating', rating: 4, text: 'x'.repeat(125) }).success).toBe(
    true,
  );
  expect(actionInput.safeParse({ type: 'rating', rating: 4, text: 'x'.repeat(126) }).success).toBe(
    false,
  );
});
test('shared browser accepts only public-looking HTTPS URLs or a stop request', () => {
  for (const url of [
    'javascript:alert(1)',
    'http://example.com',
    'https://localhost',
    'https://app.local',
    'https://127.0.0.1/',
    'https://0x7f000001',
    'https://[::1]/',
    'https://name:password@example.com/',
    'https://example.com:8443/',
  ])
    expect(actionInput.safeParse({ type: 'browser', url }).success).toBe(false);
  expect(actionInput.parse({ type: 'browser', url: 'https://example.com' })).toEqual({
    type: 'browser',
    url: 'https://example.com/',
  });
  expect(actionInput.parse({ type: 'browser', url: null })).toEqual({ type: 'browser', url: null });
});
test('account and room creation enforce usable limits', () => {
  expect(credentials.safeParse({ email: 'bad', password: 'short' }).success).toBe(false);
  expect(roomInput.safeParse({ title: '   ' }).success).toBe(false);
  expect(roomInput.parse({ title: '  Test  ' }).title).toBe('Test');
});

test('scheduled meetings require a future, finite timestamp and immediate meetings stay valid', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-30T10:00:00Z'));
  try {
    const now = Date.now();
    expect(roomInput.parse({ title: 'Now' }).scheduledAt).toBeUndefined();
    expect(roomInput.parse({ title: 'Later', scheduledAt: now + 3600000 }).scheduledAt).toBe(
      now + 3600000,
    );
    for (const scheduledAt of [now - 1, now, NaN, Infinity, 8640000000000001, 'tomorrow', null]) {
      expect(roomInput.safeParse({ title: 'Invalid schedule', scheduledAt }).success).toBe(false);
    }
  } finally {
    vi.useRealTimers();
  }
});

test('usernames normalize case and remain distinct from legacy email credentials', () => {
  expect(
    credentials.parse({ username: ' Sam.Chen_2 ', password: 'a long enough password' }).username,
  ).toBe('sam.chen_2');
  expect(
    credentials.parse({ email: 'SAM@example.test', password: 'a long enough password' }).email,
  ).toBe('sam@example.test');
  for (const username of ['ab', 'a'.repeat(31), 'sam chen', '@sam', 'sam@example.test']) {
    expect(credentials.safeParse({ username, password: 'a long enough password' }).success).toBe(
      false,
    );
  }
  expect(
    credentials.safeParse({
      username: 'sam',
      email: 'sam@example.test',
      password: 'a long enough password',
    }).success,
  ).toBe(false);
  expect(credentials.safeParse({ password: 'a long enough password' }).success).toBe(false);
});
