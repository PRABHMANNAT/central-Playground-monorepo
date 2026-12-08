'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { PartyPopper } from 'lucide-react';
import type { Event } from '@/lib/types';

const colors = ['#c6a5ec', '#f1d38d', '#a3d8cd', '#efaabf', '#a9c7ee'];

export function ConfettiPieces({
  burst,
  count,
  age = 0,
}: {
  burst: number;
  count: number;
  age?: number;
}) {
  return (
    <div aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const seed = (burst * 31 + index * 127) % 997;
        const ribbon = index % 5 === 0;
        return (
          <i
            key={index}
            className={ribbon ? 'confetti-piece ribbon' : 'confetti-piece'}
            style={
              {
                left: ((index * 37 + seed / 10) % 100) + '%',
                width: (ribbon ? 5 : 5 + (seed % 5)) + 'px',
                height: (ribbon ? 24 + (seed % 20) : 7 + (seed % 6)) + 'px',
                '--confetti-color': colors[index % colors.length],
                '--sway': (seed % 180) - 90 + 'px',
                '--spin': (seed % 2 ? 1 : -1) * (360 + (seed % 720)) + 'deg',
                '--fall-delay': (index % 2) * 380 + (seed % 360) - age + 'ms',
              } as CSSProperties
            }
          >
            <b />
          </i>
        );
      })}
    </div>
  );
}

function ConfettiBurst({ event, age }: { event: Event; age: number }) {
  // Keep the animation phase stable across the meeting clock's rerenders.
  const [initialAge] = useState(() => Math.max(0, age));
  return (
    <div className="confetti-burst" data-event={event.id}>
      <div className="confetti-message" role="status">
        <PartyPopper size={18} aria-hidden="true" />
        {event.name} is celebrating
      </div>
      <ConfettiPieces burst={event.id} count={112} age={initialAge} />
    </div>
  );
}

export function MeetingConfetti({ events, now }: { events: Event[] | undefined; now: number }) {
  const baseline = useRef<number | null>(null);
  useEffect(() => {
    // A participant entering a room should not replay its reaction history.
    if (events && baseline.current === null)
      baseline.current = Math.max(0, ...events.map((event) => event.id));
  }, [events]);
  const bursts = (events ?? [])
    .filter(
      (event) =>
        baseline.current !== null &&
        event.id > baseline.current &&
        event.kind === 'reaction' &&
        event.payload.emoji === '🎉' &&
        now - event.created < 4800,
    )
    .slice(-2);
  if (!bursts.length) return null;
  return createPortal(
    <div className="meeting-confetti" aria-label="Meeting celebrations">
      {bursts.map((event) => (
        <ConfettiBurst key={event.id} event={event} age={now - event.created} />
      ))}
    </div>,
    document.body,
  );
}
