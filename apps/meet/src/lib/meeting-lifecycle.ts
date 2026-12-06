import { query, transaction } from './db';
import { roomService } from './livekit';
import { endMeeting } from './actions/end';
import type { Meeting } from './types';

export const soloMeetingLimit = 2 * 60 * 60 * 1000;
export const soloMeetingWarning = 10 * 60 * 1000;
const checkInterval = 15 * 1000;
// Match the media token TTL. A participant who is connecting gets time to establish media.
export const pendingConnectionWindow = 2 * 60 * 1000;

export function soloMeetingDeadline(
  startedAt: number,
  previous: number | undefined,
  participantCount: number,
  now: number,
): number | undefined {
  if (participantCount > 1 || now < startedAt + soloMeetingLimit - soloMeetingWarning)
    return undefined;
  if (!participantCount && now >= startedAt + soloMeetingLimit) return startedAt + soloMeetingLimit;
  return previous ?? Math.max(startedAt + soloMeetingLimit, now + soloMeetingWarning);
}

function missingRoom(error: unknown) {
  return !!error && typeof error === 'object' && 'code' in error && error.code === 'not_found';
}

async function closeMedia(room: Meeting) {
  try {
    await roomService(5).deleteRoom(room.id);
  } catch (error) {
    if (!missingRoom(error)) return;
  }
  await query(
    "UPDATE rooms SET state=jsonb_set(state,'{lifecycle,mediaClosed}','true'),revision=revision+1 WHERE id=$1",
    [room.id],
  );
  room.state.lifecycle!.mediaClosed = true;
  room.revision++;
}

/** Enforce against media-server presence, never historical admission or client-reported counts. */
export async function reconcileMeeting(initial: Meeting): Promise<Meeting> {
  const lifecycle = initial.state.lifecycle;
  const now = Date.now();
  if (!lifecycle) return initial;
  if (initial.ended) {
    if (
      lifecycle.endedAutomatically &&
      !lifecycle.mediaClosed &&
      now - (lifecycle.checkedAt ?? 0) >= checkInterval
    ) {
      // Persist retry timing across instances while retaining any newer collaboration state.
      await query(
        "UPDATE rooms SET state=jsonb_set(state,'{lifecycle,checkedAt}',to_jsonb($1::bigint)) WHERE id=$2",
        [now, initial.id],
      );
      await closeMedia(initial);
    }
    return initial;
  }
  if (now < lifecycle.startedAt + soloMeetingLimit - soloMeetingWarning) return initial;
  const room = await transaction(async (db) => {
    const {
      rows: [current],
    } = await db.query<Meeting>('SELECT * FROM rooms WHERE id=$1 FOR UPDATE', [initial.id]);
    if (current.ended) return current;
    const life = current.state.lifecycle!;
    const checkedAt = Date.now();
    if (
      checkedAt - (life.checkedAt ?? 0) < checkInterval &&
      !(life.soloEndsAt && checkedAt >= life.soloEndsAt)
    )
      return current;
    life.checkedAt = checkedAt;
    let identities: string[];
    try {
      identities = (await roomService(5).listParticipants(current.id)).map(
        (participant) => participant.identity,
      );
    } catch (error) {
      if (!missingRoom(error)) {
        await db.query('UPDATE rooms SET state=$1 WHERE id=$2', [
          JSON.stringify(current.state),
          current.id,
        ]);
        return current;
      }
      identities = [];
    }
    const { rows: admitted } = await db.query<{ person: string }>(
      "SELECT person FROM members WHERE room=$1 AND status='admitted'",
      [current.id],
    );
    life.pendingTokens = Object.fromEntries(
      Object.entries(life.pendingTokens ?? {}).filter(([, until]) => until > checkedAt),
    );
    const present = new Set([...identities, ...Object.keys(life.pendingTokens)]);
    const count = admitted.filter((member) => present.has(member.person)).length;
    const previous = life.soloEndsAt;
    life.soloEndsAt = soloMeetingDeadline(life.startedAt, previous, count, checkedAt);
    const ending = life.soloEndsAt !== undefined && checkedAt >= life.soloEndsAt;
    if (ending) {
      endMeeting(current, checkedAt);
      life.endedAutomatically = true;
      life.pendingTokens = {};
      await db.query(
        'INSERT INTO events(room,kind,actor,name,payload,created) VALUES($1,$2,$3,$4,$5,$6)',
        [
          current.id,
          'end',
          current.host,
          'Playground Meet',
          JSON.stringify({ type: 'end', reason: 'solo-timeout' }),
          checkedAt,
        ],
      );
    }
    const changed = ending || previous !== life.soloEndsAt;
    await db.query('UPDATE rooms SET state=$1,ended=$2,revision=revision+$3 WHERE id=$4', [
      JSON.stringify(current.state),
      current.ended,
      changed ? 1 : 0,
      current.id,
    ]);
    if (changed) current.revision++;
    return current;
  });
  if (room.state.lifecycle?.endedAutomatically && !room.state.lifecycle.mediaClosed)
    await closeMedia(room);
  return { ...room, created: Number(room.created) };
}

export async function reconcileListedMeetings(personId: string) {
  const rooms = await query<Meeting>(
    `SELECT r.* FROM rooms r JOIN members m ON m.room=r.id
     WHERE m.person=$1 AND m.status='admitted'
       AND (r.state->'lifecycle'->>'startedAt')::bigint <= $2
       AND (NOT r.ended OR (r.state->'lifecycle'->>'mediaClosed')::boolean IS NOT TRUE)
     ORDER BY r.created DESC LIMIT 30`,
    [personId, Date.now() - soloMeetingLimit + soloMeetingWarning],
  );
  for (const room of rooms) await reconcileMeeting(room);
}

/** Recover the start of calls already running before lifecycle tracking was introduced. */
export async function recoverMeetingStart(initial: Meeting): Promise<Meeting> {
  if (initial.ended || initial.state.lifecycle) return initial;
  let startedAt: number;
  try {
    const [media] = await roomService(5).listRooms([initial.id]);
    if (!media) return initial;
    startedAt = Number(media.creationTimeMs) || Number(media.creationTime) * 1000;
    if (!Number.isFinite(startedAt) || startedAt <= 0) return initial;
  } catch {
    return initial;
  }
  const recovered = await transaction(async (db) => {
    const {
      rows: [room],
    } = await db.query<Meeting>('SELECT * FROM rooms WHERE id=$1 FOR UPDATE', [initial.id]);
    if (!room.ended && !room.state.lifecycle) {
      room.state.lifecycle = {
        startedAt: Math.max(Number(room.created), Math.min(startedAt, Date.now())),
      };
      await db.query('UPDATE rooms SET state=$1,revision=revision+1 WHERE id=$2', [
        JSON.stringify(room.state),
        room.id,
      ]);
      room.revision++;
    }
    return room;
  });
  return reconcileMeeting(recovered);
}
