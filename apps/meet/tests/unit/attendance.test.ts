import { PGlite } from '@electric-sql/pglite';
import { WebhookEvent } from 'livekit-server-sdk';
import { expect, test } from 'vitest';
import { recordAttendance } from '../../src/lib/attendance';
import { schema } from '../../src/lib/schema';

test('attendance uses one row per admitted media connection and handles duplicate and delayed events', async () => {
  const db = new PGlite();
  try {
    await db.exec(schema);
    await db.exec(`
      INSERT INTO people(id,name,account) VALUES ('host','Host',TRUE),('guest','New name',FALSE),('waiting','Waiting',FALSE);
      INSERT INTO rooms(id,title,host,created,state) VALUES ('room','Test','host',0,'{}');
      INSERT INTO members(room,person,status,joined) VALUES ('room','guest','admitted',0),('room','waiting','waiting',0);
    `);
    function event(
      kind: string,
      time: number,
      sid: string,
      identity = 'guest',
      name = 'Original name',
      roomSid = 'RM_1',
    ) {
      return WebhookEvent.fromJson({
        event: kind,
        createdAt: String(time),
        room: { name: 'room', sid: roomSid },
        participant: { identity, name, sid, joinedAtMs: '100500' },
      });
    }
    await recordAttendance(db, event('participant_left', 110, 'PA_1', 'guest', 'Different name'));
    await recordAttendance(db, event('participant_joined', 101, 'PA_1'));
    await recordAttendance(db, event('participant_joined', 102, 'PA_1', 'guest', 'Changed name'));
    await recordAttendance(db, event('participant_joined', 101, 'PA_2'));
    await recordAttendance(db, event('participant_joined', 101, 'PA_3', 'waiting'));
    await recordAttendance(db, event('room_finished', 120, '', 'guest', '', 'RM_0'));
    await recordAttendance(db, event('room_finished', 130, ''));
    const rows = (
      await db.query<{ name: string; connection: string; joined: string; left: string }>(
        'SELECT name,connection,joined_at::text as joined,left_at::text as left FROM meeting_attendance ORDER BY connection',
      )
    ).rows;
    expect(rows).toEqual([
      { name: 'Original name', connection: 'PA_1', joined: '100500', left: '110000' },
      { name: 'Original name', connection: 'PA_2', joined: '100500', left: '130000' },
    ]);
  } finally {
    await db.close();
  }
});
