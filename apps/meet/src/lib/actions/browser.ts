import { randomUUID } from 'node:crypto';
import type { Handler } from './context';
import { invariant } from '../errors';

const maxRoomLinks = 12;

export const browser: Handler = async ({ room, person }, action) => {
  if (action.type === 'browser-search') {
    room.state.browserSearch = {
      id: randomUUID(),
      sharedBy: person.id,
      name: person.name,
      query: action.query,
      results: action.results,
    };
    return;
  }
  if (action.type === 'browser-stop-search') {
    const search = room.state.browserSearch;
    invariant(search?.id === action.shareId, 409, 'The shared search has changed.');
    invariant(
      search.sharedBy === person.id || room.host === person.id,
      403,
      'Only the presenter or host can stop sharing this search.',
    );
    room.state.browserSearch = null;
    return;
  }
  const current = room.state.browser;
  const canManage = current?.sharedBy === person.id || room.host === person.id;
  const links =
    room.state.browserLinks ??
    (current
      ? [{ url: current.url, sharedBy: current.sharedBy, name: current.name, title: current.title }]
      : []);

  if (action.type === 'browser-remove-link') {
    const { url } = action;
    const link = links.find((item) => item.url === url);
    if (!link) return;
    invariant(
      link.sharedBy === person.id || room.host === person.id,
      403,
      'Only the host or the person who shared this link can remove it.',
    );
    room.state.browserLinks = links.filter((item) => item.url !== url);
    if (current?.url === url) room.state.browser = null;
    return;
  }

  if (action.type === 'browser') {
    if (action.url) {
      const link = links.find((item) => item.url === action.url) ?? {
        url: action.url,
        sharedBy: person.id,
        name: person.name,
        title: action.title,
      };
      room.state.browser =
        current?.url === link.url && current.id
          ? { ...current, ...link }
          : { ...link, id: randomUUID(), annotations: [] };
      room.state.browserLinks = [link, ...links.filter((item) => item.url !== link.url)].slice(
        0,
        maxRoomLinks,
      );
    } else if (current) {
      invariant(
        canManage,
        403,
        'Only the host or the person who shared this page can stop sharing it.',
      );
      if (room.state.browserLinks) {
        room.state.browserLinks = links.filter((item) => item.url !== current.url);
      }
      room.state.browser = null;
    }
    return;
  }

  if (action.type !== 'browser-annotate' && action.type !== 'browser-clear-annotations') return;
  invariant(
    current && current.id === action.shareId,
    409,
    'The shared page changed. Reopen it to annotate.',
  );
  if (action.type === 'browser-clear-annotations') {
    invariant(
      canManage,
      403,
      'Only the host or the person who shared this page can clear annotations.',
    );
    current.annotations = [];
    return;
  }

  const strokes = (current.annotations ??= []);
  if (strokes.some(({ id }) => id === action.id)) return;
  invariant(
    strokes.length < 64,
    409,
    'Ask the host or presenter to clear the page before adding more marks.',
  );
  strokes.push({ id: action.id, points: action.points });
};
