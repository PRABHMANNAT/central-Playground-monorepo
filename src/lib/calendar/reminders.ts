import { query } from '../db';
import { defaultPrefs, minute, preferences, type Workspace } from './model';
export type ReminderRoom = {
  id: string;
  title: string;
  organizer: string;
  start: number;
  minutes: number[];
  people: string[];
  photo: string;
};
export async function reminderFeed(person: string) {
  const [pref] = await query<{ settings: Workspace['preferences'] }>(
    'SELECT settings FROM calendar_preferences WHERE person=$1',
    [person],
  );
  const prefs = preferences.parse(pref?.settings ?? defaultPrefs);
  const rooms = await query<ReminderRoom>(
    `SELECT r.id,r.title,p.name AS organizer,r.scheduled_at::float8 AS start,coalesce(b.settings->>'photo','') AS photo,ARRAY(SELECT address FROM calendar_invites i WHERE i.room=r.id AND (r.host=$1 OR i.person=$1) ORDER BY address LIMIT 4) AS people,coalesce(nullif(r.schedule_info->'reminders','null'::jsonb),$4::jsonb) AS minutes FROM rooms r JOIN people p ON p.id=r.host LEFT JOIN booking_profiles b ON b.person=p.id WHERE NOT r.ended AND scheduled_at BETWEEN $2 AND $3 AND (host=$1 OR EXISTS(SELECT 1 FROM calendar_invites i WHERE i.room=r.id AND person=$1 AND response='accepted')) AND NOT EXISTS(SELECT 1 FROM meeting_attendance a WHERE a.room=r.id AND a.person=$1 AND joined_at IS NOT NULL)`,
    [person, Date.now() - minute, Date.now() + 7 * 86400000, JSON.stringify(prefs.minutes)],
  );
  return { person, prefs, rooms };
}
export function dueOffset(start: number, offsets: number[], now: number) {
  return [...offsets]
    .sort((a, b) => a - b)
    .find((m) => now >= start - m * minute && now < start - m * minute + minute);
}
export async function claim(person: string, room: string, start: number, offset: number) {
  const { rooms, prefs } = await reminderFeed(person),
    r = rooms.find((e) => e.id === room && e.start === start);
  if (!r || prefs.dnd || dueOffset(start, r.minutes, Date.now()) !== offset)
    return { deliver: false };
  const rows = await query(
    `WITH claimed AS (INSERT INTO calendar_alerts(person,room,starts,offset_min) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING *) INSERT INTO calendar_notices(person,room,message,created,pushed) SELECT person,room,$5,$6,true FROM claimed RETURNING id`,
    [
      person,
      room,
      start,
      offset,
      (offset ? 'In ' + offset + ' min' : 'Starting now') + ' · ' + r.title,
      Date.now(),
    ],
  );
  return { deliver: !!rows.length };
}
