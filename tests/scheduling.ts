import assert from 'node:assert/strict';
import { Client, base } from './helpers/client';

async function main() {
  const host = new Client(),
    guest = new Client(),
    outsider = new Client();
  await host.call('/api/session', { name: 'Scheduling verification host' });
  await outsider.call('/api/session', { name: 'Scheduling verification outsider' });
  const later = Date.now() + 7200000;
  const sooner = later - 3600000;
  const { id: laterId } = await host.call('/api/meetings', {
    title: 'Later scheduled verification',
    scheduledAt: later,
  });
  const { id } = await host.call('/api/meetings', {
    title: 'Sooner scheduled verification',
    scheduledAt: sooner,
  });
  const { id: immediateId } = await host.call('/api/meetings', { title: 'Immediate verification' });
  try {
    await host.call('/api/meetings', { title: 'Past date', scheduledAt: Date.now() - 60000 }, 400);
    await host.call('/api/meetings', { title: 'Invalid date', scheduledAt: 'tomorrow' }, 400);
    const { meetings } = await host.call('/api/meetings');
    assert.equal(
      Number(meetings.find((meeting: { id: string }) => meeting.id === id).scheduledAt),
      sooner,
    );
    assert.ok(
      meetings.findIndex((meeting: { id: string }) => meeting.id === id) <
        meetings.findIndex((meeting: { id: string }) => meeting.id === laterId),
    );
    assert.equal(
      meetings.find((meeting: { id: string }) => meeting.id === immediateId).scheduledAt,
      null,
    );
    assert.ok(
      !(await outsider.call('/api/meetings')).meetings.some(
        (meeting: { id: string }) => meeting.id === id,
      ),
    );
    const preview = await guest.call(`/api/meetings/${id}`);
    assert.equal(preview.scheduledAt, sooner);
    assert.equal(preview.title, 'Sooner scheduled verification');
    await guest.call('/api/session', { name: 'Scheduling verification guest' });
    assert.equal((await guest.call(`/api/meetings/${id}/join`, {})).status, 'waiting');
    assert.equal((await host.call(`/api/meetings/${id}/join`, {})).status, 'admitted');
    assert.equal((await fetch(`${base}/playground-meet/${id}`)).status, 200);
    console.log(
      'PASS schedule → persistence → chronological upcoming list → private history → invite preview → early join with waiting room; immediate creation and invalid dates',
    );
  } finally {
    for (const room of [id, laterId, immediateId])
      await host.call(`/api/meetings/${room}/actions`, { type: 'end' });
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
