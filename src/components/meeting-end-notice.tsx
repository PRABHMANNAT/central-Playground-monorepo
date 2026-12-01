import { Clock3 } from 'lucide-react';
import { duration } from '@/lib/format';

export function MeetingEndNotice({ endsAt, now }: { endsAt: number; now: number }) {
  const seconds = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const minutes = Math.ceil(seconds / 60);
  return (
    <aside className="meeting-end-notice" aria-label="Automatic meeting ending">
      <Clock3 size={19} aria-hidden="true" />
      <div role="status">
        <strong>
          {minutes > 0
            ? `Meeting ends in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
            : 'Meeting is ending…'}
        </strong>
        <p>You’re the only person here. Another person joining cancels the countdown.</p>
      </div>
      <time aria-hidden="true">{duration(seconds)}</time>
    </aside>
  );
}
