import { ServerError } from 'livekit-server-sdk';
import { transaction } from './db';
import { finalCaptionWindow } from './transcript';
import { getRoom } from './authorization';
import { handlers, hostActions } from './actions';
import { invariant } from './errors';
import { roomService } from './livekit';
import type { Action } from './schemas';
import type { Meeting, Person } from './types';
export async function dispatch(id: string, person: Person, action: Action) {
  await getRoom(id);
  let disconnectTarget = false;
  await transaction(async (db) => {
    const {
      rows: [room],
    } = await db.query<Meeting>('SELECT * FROM rooms WHERE id=$1 FOR UPDATE', [id]);
    const finalCaption =
      action.type === 'transcript' &&
      Date.now() < (room.state.transcriptClosedAt ?? 0) + finalCaptionWindow;
    invariant(
      !room.ended || action.type === 'rating' || finalCaption,
      410,
      'This meeting has ended.',
    );
    const {
      rows: [member],
    } = await db.query<{ status: string }>(
      'SELECT status FROM members WHERE room=$1 AND person=$2',
      [id, person.id],
    );
    invariant(member?.status === 'admitted', 403, 'You do not have access to this meeting.');
    invariant(
      !hostActions.has(action.type) || room.host === person.id,
      403,
      'Only the host can do that.',
    );
    if (action.type === 'transcript') {
      const existing = await db.query(
        "SELECT 1 FROM events WHERE room=$1 AND actor=$2 AND kind='transcript' AND payload->>'segment'=$3",
        [id, person.id, action.segment],
      );
      if (existing.rows.length) return;
    }
    if (action.type === 'mute' || action.type === 'remove') {
      const {
        rows: [target],
      } = await db.query<{ status: string }>(
        'SELECT status FROM members WHERE room=$1 AND person=$2',
        [id, action.memberId],
      );
      invariant(
        target && (action.type === 'remove' || target.status === 'admitted'),
        404,
        'Participant not found.',
      );
      disconnectTarget = action.type === 'remove' && target.status !== 'waiting';
    }
    await handlers[action.type]({ db, room, person }, action);
    await db.query(
      'UPDATE rooms SET state=$1,ended=$2,locked=$3,lobby=$4,revision=revision+1 WHERE id=$5',
      [JSON.stringify(room.state), room.ended, room.locked, room.lobby, id],
    );
    if (action.type === 'board-preview' || action.type.startsWith('note-')) return;
    const payload =
      action.type.startsWith('browser') || ['notes', 'stroke'].includes(action.type) ? {} : action;
    await db.query(
      'INSERT INTO events(room,kind,actor,name,payload,created) VALUES($1,$2,$3,$4,$5,$6)',
      [
        id,
        action.type,
        person.id,
        person.name,
        JSON.stringify(payload),
        action.type === 'transcript' && action.spokenAt !== undefined
          ? Math.max(
              Number(room.created),
              Math.min(action.spokenAt, room.state.transcriptClosedAt ?? Date.now()),
            )
          : Date.now(),
      ],
    );
  });
  let warning: string | undefined;
  if (disconnectTarget || action.type === 'mute' || action.type === 'end') {
    try {
      const service = roomService();
      if (action.type === 'end') await service.deleteRoom(id);
      if (action.type === 'remove') {
        try {
          await service.updateParticipant(id, action.memberId, undefined, {
            canPublish: false,
            canSubscribe: false,
            canPublishData: false,
          });
        } catch {
          // The disconnect can still succeed if the permissions update failed.
        }
        try {
          await service.removeParticipant(id, action.memberId);
        } catch (error) {
          if (!(error instanceof ServerError && error.code === 'not_found')) throw error;
        }
      }
      if (action.type === 'mute') {
        const p = await service.getParticipant(id, action.memberId);
        for (const track of p.tracks.filter((t) => t.type === 0))
          await service.mutePublishedTrack(id, action.memberId, track.sid, true);
      }
    } catch {
      warning =
        'Access policy was saved, but the media server could not confirm this control. Retry if the participant is still connected.';
    }
  }
  return { ok: true, warning };
}
