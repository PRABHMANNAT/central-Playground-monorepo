import 'server-only';

import { notFound } from 'next/navigation';
import { query } from './db';
import { validMeetingId } from './ids';

export async function requireMeetingPage(id: string) {
  if (!validMeetingId(id)) notFound();
  const [room] = await query<{ id: string }>('SELECT id FROM rooms WHERE id=$1', [id]);
  if (!room) notFound();
}
