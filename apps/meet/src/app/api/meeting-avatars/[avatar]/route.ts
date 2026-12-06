import { createDecipheriv } from 'node:crypto';
import { query } from '@/lib/db';
import { invariant } from '@/lib/errors';
import { api } from '@/lib/http';
import { isPlaygroundPortrait } from '@/lib/meeting-avatars';
import encryptedPortraits from '@/lib/playground-portraits.json';
import { currentPerson } from '@/lib/session';

const portraits: Record<string, string> = encryptedPortraits;

export const GET = (_req: Request, { params }: { params: Promise<{ avatar: string }> }) =>
  api(async () => {
    const { avatar } = await params;
    const encrypted = isPlaygroundPortrait(avatar) && portraits[avatar];
    invariant(encrypted, 404, 'Portrait not found.');

    const viewer = await currentPerson();
    invariant(viewer, 404, 'Portrait not found.');
    if (!viewer.playgroundAvatars) {
      const [access] = await query<{ allowed: boolean }>(
        `SELECT EXISTS (
           SELECT 1 FROM members viewer
           JOIN members subject ON subject.room=viewer.room
           JOIN rooms r ON r.id=viewer.room
           WHERE viewer.person=$1 AND viewer.status='admitted' AND subject.avatar=$2
             AND (subject.status='admitted' OR (subject.status='waiting' AND r.host=viewer.person))
         ) AS allowed`,
        [viewer.id, avatar],
      );
      invariant(access?.allowed, 404, 'Portrait not found.');
    }

    const key = Buffer.from(process.env.PLAYGROUND_PORTRAIT_KEY ?? '', 'base64');
    invariant(key.length === 32, 503, 'Portraits are unavailable.');
    const [iv, tag, ciphertext] = encrypted.split('.').map((part) => Buffer.from(part, 'base64'));
    const decipher = createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAAD(Buffer.from(avatar));
    decipher.setAuthTag(tag);
    const pixels = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

    return new Response(Uint8Array.from(pixels), {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': 'private, no-store',
        'Cross-Origin-Resource-Policy': 'same-origin',
      },
    });
  });
