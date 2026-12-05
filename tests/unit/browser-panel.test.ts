import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { BrowserPanel } from '../../src/components/panels/browser';
import type { SharedState } from '../../src/lib/types';
import { context } from './fixtures';

function renderPanel(state: Partial<SharedState>, host = false) {
  const { room, person } = context();
  room.state = { ...room.state, ...state };
  return renderToStaticMarkup(
    createElement(BrowserPanel, {
      data: { meeting: room, me: person, members: [], events: [], serverTime: 0 },
      host,
      send: vi.fn(),
      visible: true,
      controls: { present: vi.fn(), presenting: false },
    }),
  );
}

const legacyPage = { url: 'https://example.com/', name: 'Presenter', sharedBy: 'presenter' };

test('one address field is available without loading a remote site', () => {
  const html = renderPanel({ browser: legacyPage });
  expect(html).toContain('Website or search');
  expect(html).toContain('Room links');
  expect(html).toContain('href="https://example.com/"');
  expect(html).toContain('Shared by Presenter');
  expect(html).toContain('Preview in Meet');
  expect(html).not.toContain('<iframe');
  expect(html).not.toContain('Remove link');
});

test('known blocking pages offer live presentation and an external link in place of a preview', () => {
  for (const url of ['https://www.google.com/search?q=maps', 'https://github.com/']) {
    const html = renderPanel({ browser: { ...legacyPage, url } });
    expect(html).toContain('href="' + url + '"');
    expect(html).toContain('Present this link');
    expect(html).not.toContain('Preview in Meet');
  }
  const maps = renderPanel({
    browser: { ...legacyPage, url: 'https://www.google.com/maps/embed?pb=test' },
  });
  expect(maps).toContain('Preview in Meet');
  expect(maps).not.toContain('<iframe');
});

test('earlier links stay available and the host can remove them', () => {
  const links = [0, 1, 2, 3].map((index) => ({
    ...legacyPage,
    url: 'https://example.com/reference-' + index,
    title: 'Reference ' + index,
  }));
  const html = renderPanel({ browser: links[0], browserLinks: links }, true);
  expect(html).toContain('Earlier links (1)');
  expect(html).toContain('href="https://example.com/reference-3"');
  expect(html).toContain('Copy link to Reference 3');
  expect(html).toContain('Remove link to Reference 3');
});
