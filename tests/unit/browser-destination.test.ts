import { expect, test } from 'vitest';
import { browserDestination } from '../../src/lib/browser-destination';
test('opens real websites and treats search terms as text', () => {
  expect(browserDestination('github.com/imputnet/helium')).toBe(
    'https://github.com/imputnet/helium',
  );
  expect(browserDestination('http://localhost:3000/demo')).toBe('http://localhost:3000/demo');
  expect(browserDestination('design & type')).toBe('https://duckduckgo.com/?q=design%20%26%20type');
  for (const value of [
    'javascript:alert(1)',
    'file:///tmp/a',
    '//example.org',
    'https://user:pass@example.org',
    '',
  ])
    expect(browserDestination(value)).toBeNull();
});

test('opens bare loopback addresses in a device tab while preserving explicit HTTPS', () => {
  expect(browserDestination('localhost:3000/demo?tab=2')).toBe('http://localhost:3000/demo?tab=2');
  expect(browserDestination('[::1]:8080/')).toBe('http://[::1]:8080/');
  expect(browserDestination('127.0.0.1:8080')).toBe('http://127.0.0.1:8080/');
  expect(browserDestination('https://localhost:3000')).toBe('https://localhost:3000/');
  expect(browserDestination('example.org:8080')).toBe('https://example.org:8080/');
});
