import type { Handler } from './context';
import { invariant } from '../errors';
import { paperPoints } from '../board-geometry';
export const stroke: Handler = async ({ room, person }, a) => {
  const state = room.state;
  if (a.type === 'board-move') {
    invariant(a.epoch === (state.boardEpoch ?? 0), 409, 'The whiteboard changed. Try again.');
    if (state.boardMoves?.includes(a.operation)) return;
    const mark = state.strokes.find((s) => s.id === a.id);
    invariant(mark, 409, 'That mark was removed.');
    const moved = state.strokes.map((s) =>
      s.id === mark.id || (mark.groupId && s.groupId === mark.groupId)
        ? { ...s, world: true, points: paperPoints(s).map(([x, y]) => [x + a.dx, y + a.dy]) }
        : s,
    );
    invariant(
      moved.every((s) => s.points.every((p) => p.every((n) => Math.abs(n) <= 1e9))),
      400,
      'Move stays outside the canvas coordinate limit.',
    );
    state.strokes = moved;
    state.boardMoves = [...(state.boardMoves ?? []).slice(-49), a.operation];
    return;
  }
  if (a.type === 'board-insert') {
    invariant(a.epoch === (state.boardEpoch ?? 0), 409, 'The whiteboard changed. Try again.');
    const ids = new Set(a.marks.map((mark) => mark.id));
    invariant(ids.size === a.marks.length, 400, 'Diagram marks need unique identifiers.');
    const existing = state.strokes.filter((mark) => ids.has(mark.id));
    if (existing.length === a.marks.length) return;
    invariant(existing.length === 0, 409, 'Part of this diagram already exists.');
    invariant(
      state.strokes.length + a.marks.length <= 500,
      409,
      'Not enough room for this diagram.',
    );
    state.strokes.push(
      ...a.marks.map((mark) => ({
        ...mark,
        world: true,
        groupId: a.groupId,
        author: person.id,
        name: person.name,
      })),
    );
    return;
  }
  if (a.type === 'board-erase' || a.type === 'board-restore') {
    invariant(a.epoch === (state.boardEpoch ?? 0), 409, 'The whiteboard changed. Try again.');
    if (a.type === 'board-erase') {
      const erased = state.strokes.filter((s) => a.ids.includes(s.id));
      if (!erased.length) return;
      state.boardErasure = { actor: person.id, epoch: a.epoch, strokes: erased };
      state.strokes = state.strokes.filter((s) => !a.ids.includes(s.id));
    } else {
      const erased = state.boardErasure;
      invariant(
        erased && erased.actor === person.id && erased.epoch === a.epoch,
        409,
        'Only the last eraser can undo this erasure.',
      );
      const missing = erased.strokes.filter(
        (s) => !state.strokes.some((current) => current.id === s.id),
      );
      invariant(state.strokes.length + missing.length <= 500, 409, 'The whiteboard is full.');
      state.strokes.push(...missing);
      state.boardErasure = null;
    }
    return;
  }
  if (a.type === 'board-share') {
    const presenter = state.boardPresenter;
    if (a.active) {
      invariant(
        !presenter || presenter.id === person.id,
        409,
        'The whiteboard is already being presented.',
      );
      state.boardPresenter = { id: person.id, name: person.name };
    } else {
      invariant(
        !presenter || presenter.id === person.id || room.host === person.id,
        403,
        'Only the presenter or host can stop sharing.',
      );
      state.boardPresenter = null;
    }
    return;
  }
  if (a.type === 'board-undo') {
    const index = state.strokes.findIndex((s) => s.id === a.id);
    if (index === -1) return;
    invariant(state.strokes[index].author === person.id, 403, 'You can undo your own marks.');
    const mark = state.strokes[index];
    if (mark.groupId)
      state.strokes = state.strokes.filter(
        (other) => other.groupId !== mark.groupId || other.author !== person.id,
      );
    else state.strokes.splice(index, 1);
    return;
  }
  if (a.type === 'board-preview') {
    if (a.epoch !== (state.boardEpoch ?? 0) || state.strokes.some((s) => s.id === a.id)) return;
    const previews = (state.boardPreviews ??= {});
    for (const [key, p] of Object.entries(previews))
      if (p.expires <= Date.now()) delete previews[key];
    previews[person.id] = {
      id: a.id,
      name: person.name,
      world: a.world,
      points: a.points,
      width: a.width,
      color: a.color,
      expires: Date.now() + 4500,
    };
    return;
  }
  if (a.type !== 'stroke') return;
  invariant(
    a.epoch === undefined || a.epoch === (state.boardEpoch ?? 0),
    409,
    'The whiteboard was cleared. Draw again.',
  );
  if (state.boardPreviews?.[person.id]?.id === a.id) delete state.boardPreviews[person.id];
  if (room.state.strokes.some((s) => s.id === a.id)) return;
  invariant(room.state.strokes.length < 500, 409, 'Whiteboard is full. Ask the host to clear it.');
  room.state.strokes.push({
    id: a.id,
    author: person.id,
    name: person.name,
    wide: a.wide,
    world: a.world,
    width: a.width,
    color: a.color,
    text: a.text,
    fontSize: a.fontSize,
    points: a.points,
  });
};
