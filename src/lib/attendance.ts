import type { WebhookEvent } from 'livekit-server-sdk';
import type { DB } from './db';

export async function recordAttendance(db: DB, event: WebhookEvent) {
  const room = event.room;
  if (!room?.name || !room.sid) return;
  const occurred = Number(event.createdAt) * 1000 || Date.now();

  if (event.event === 'room_finished') {
    await db.query(
      `UPDATE meeting_attendance SET left_at=$3
       WHERE room=$1 AND media_room=$2 AND left_at IS NULL AND joined_at<=$3`,
      [room.name, room.sid, occurred],
    );
    return;
  }
  if (event.event !== 'participant_joined' && event.event !== 'participant_left') return;
  const participant = event.participant;
  if (!participant?.identity || !participant.sid) return;
  const joining = event.event === 'participant_joined';
  const connectedAt = Number(participant.joinedAtMs);
  const joined = connectedAt > 0 && connectedAt <= occurred + 1000 ? connectedAt : occurred;
  await db.query(
    `INSERT INTO meeting_attendance(room,connection,media_room,person,name,account,joined_at,left_at)
     SELECT m.room,$2,$3,p.id,COALESCE(NULLIF($5,''),p.name),p.account,$6,$7
     FROM people p JOIN members m ON m.person=p.id
     JOIN rooms r ON r.id=m.room
     WHERE m.room=$1 AND p.id=$4 AND (NOT $8 OR (m.status='admitted' AND NOT r.ended))
     ON CONFLICT(room,connection) DO UPDATE SET
       name=CASE WHEN meeting_attendance.joined_at IS NULL AND EXCLUDED.joined_at IS NOT NULL
                 THEN EXCLUDED.name ELSE meeting_attendance.name END,
       account=CASE WHEN meeting_attendance.joined_at IS NULL AND EXCLUDED.joined_at IS NOT NULL
                    THEN EXCLUDED.account ELSE meeting_attendance.account END,
       joined_at=COALESCE(meeting_attendance.joined_at,EXCLUDED.joined_at),
       left_at=LEAST(meeting_attendance.left_at,EXCLUDED.left_at)
     WHERE meeting_attendance.person=EXCLUDED.person AND meeting_attendance.media_room=EXCLUDED.media_room`,
    [
      room.name,
      participant.sid,
      room.sid,
      participant.identity,
      participant.name.slice(0, 60),
      joining ? joined : null,
      joining ? null : occurred,
      joining,
    ],
  );
}
