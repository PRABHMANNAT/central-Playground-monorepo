import { z } from 'zod';
import { api, body, sameOrigin } from '@/lib/http';
import { requirePerson } from '@/lib/session';
import { authorize } from '@/lib/authorization';
import { transaction } from '@/lib/db';
import { invariant } from '@/lib/errors';
import type { Meeting } from '@/lib/types';
import { mediaToken } from '@/lib/livekit';
import { limit } from '@/lib/rate-limit';
import { pendingConnectionWindow, recoverMeetingStart } from '@/lib/meeting-lifecycle';
import {
  isSelectableMeetingAvatar,
  isPlaygroundAvatar,
  type MeetingAvatar,
} from '@/lib/meeting-avatars';

const tokenInput = z.object({
  avatar: z
    .custom<MeetingAvatar>(isSelectableMeetingAvatar, 'Choose an avatar from the list.')
    .optional(),
});

export const POST = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  api(async () => {
    sameOrigin(req);
    const p = await requirePerson();
    const { id } = await params;
    const avatar = req.body ? tokenInput.parse(await body(req)).avatar : undefined;
    invariant(
      !isPlaygroundAvatar(avatar) || p.playgroundAvatars,
      403,
      'Playground logo avatars are reserved for designated administrators.',
    );
    await limit('token:' + p.id, 30);
    await recoverMeetingStart(await authorize(id, p));
    return transaction(async (db) => {
      const {
        rows: [room],
      } = await db.query<Meeting>('SELECT * FROM rooms WHERE id=$1 FOR UPDATE', [id]);
      invariant(!room.ended, 410, 'This meeting has ended.');
      const {
        rows: [member],
      } = await db.query<{ status: string }>(
        'SELECT status FROM members WHERE room=$1 AND person=$2',
        [id, p.id],
      );
      invariant(member?.status === 'admitted', 403, 'The host must admit you first.');
      const token = await mediaToken(id, p.id, p.name, avatar);
      const now = Date.now();
      const lifecycle = room.state.lifecycle ?? { startedAt: now };
      lifecycle.pendingTokens = Object.fromEntries(
        Object.entries(lifecycle.pendingTokens ?? {}).filter(([, until]) => until > now),
      );
      lifecycle.pendingTokens[p.id] = now + pendingConnectionWindow;
      lifecycle.checkedAt = 0;
      room.state.lifecycle = lifecycle;
      await db.query('UPDATE rooms SET state=$1,revision=revision+1 WHERE id=$2', [
        JSON.stringify(room.state),
        id,
      ]);
      return token;
    });
  });
