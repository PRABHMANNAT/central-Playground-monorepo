'use client';

import { Check } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import styles from './booking-time-wheel.module.css';

type Period = 'AM' | 'PM';
type Slot = { stamp: number; hour: number; minute: number; period: Period; offset?: string };
type WheelItem = { key: string; label: string; hint?: string };
const pad = (value: number) => String(value).padStart(2, '0');
const minutesOf = (slot: Slot) => slot.hour * 60 + slot.minute;
const display = (slot: Slot) => pad(slot.hour % 12 || 12) + ':' + pad(slot.minute);

function readSlots(times: number[], zone: string): Slot[] {
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  });
  const counts = new Map<string, number>();
  const entries = times.map((stamp) => {
    const wallTime = clock.format(stamp);
    counts.set(wallTime, (counts.get(wallTime) ?? 0) + 1);
    const [hour, minute] = wallTime.split(':').map(Number);
    return { stamp, hour, minute, period: (hour < 12 ? 'AM' : 'PM') as Period, wallTime };
  });
  const offset = new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'shortOffset' });
  return entries.map(({ wallTime, ...slot }) =>
    (counts.get(wallTime) ?? 0) > 1
      ? {
          ...slot,
          offset: offset.formatToParts(slot.stamp).find((part) => part.type === 'timeZoneName')
            ?.value,
        }
      : slot,
  );
}

function typedSlot(value: string, selected: Slot, slots: Slot[]) {
  const match = /^([0-9]{1,2}):?([0-9]{2})\s*([ap]m)?$/i.exec(value.trim());
  if (!match) return;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  if (match[3]) {
    if (hour < 1 || hour > 12) return;
    hour = (hour % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0);
  } else if (hour >= 1 && hour <= 12) {
    const preferred = (hour % 12) + (selected.period === 'PM' ? 12 : 0);
    if (slots.some((slot) => slot.hour === preferred && slot.minute === minute)) hour = preferred;
  }
  if (selected.hour === hour && selected.minute === minute) return selected;
  return slots.find((slot) => slot.hour === hour && slot.minute === minute);
}

function Wheel({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: WheelItem[];
  value: string;
  onChange: (key: string) => void;
}) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const alignTo = useRef<number | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const index = items.findIndex((item) => item.key === value);

  useEffect(() => {
    clearTimeout(settle.current);
    const element = list.current;
    const first = element?.firstElementChild as HTMLElement | undefined;
    if (!element || !first || index < 0) return;
    const top = index * first.offsetHeight;
    if (Math.abs(element.scrollTop - top) > 1) {
      alignTo.current = top;
      element.scrollTop = top;
    }
    return () => clearTimeout(settle.current);
  }, [index, value, items.length]);

  return (
    <div className={styles.column}>
      <span id={id}>{label}</span>
      <div
        ref={list}
        className={styles.wheel}
        role="listbox"
        aria-labelledby={id}
        aria-activedescendant={id + '-' + value}
        tabIndex={0}
        onScroll={(event) => {
          const element = event.currentTarget;
          const first = element.firstElementChild as HTMLElement | null;
          clearTimeout(settle.current);
          if (alignTo.current !== null && Math.abs(element.scrollTop - alignTo.current) <= 1) {
            alignTo.current = null;
            return;
          }
          alignTo.current = null;
          if (!first?.offsetHeight) return;
          settle.current = setTimeout(() => {
            const item = items[Math.round(element.scrollTop / first.offsetHeight)];
            if (item && item.key !== value) onChange(item.key);
          }, 110);
        }}
        onKeyDown={(event) => {
          let next: number;
          if (event.key === 'ArrowDown') next = Math.min(index + 1, items.length - 1);
          else if (event.key === 'ArrowUp') next = Math.max(index - 1, 0);
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = items.length - 1;
          else return;
          event.preventDefault();
          onChange(items[next].key);
        }}
      >
        {items.map((item) => (
          <button
            key={item.key}
            id={id + '-' + item.key}
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={value === item.key}
            onClick={() => onChange(item.key)}
          >
            {item.label}
            {item.hint && <small>{item.hint}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function BookingTimePicker({
  times,
  zone,
  onSelect,
  onScroll,
}: {
  times: number[];
  zone: string;
  onSelect: (time: number) => void;
  onScroll: () => void;
}) {
  const slots = useMemo(() => readSlots(times, zone), [times, zone]);
  const [picked, setPicked] = useState<number>();
  const [draft, setDraft] = useState<string | null>(null);
  const id = useId();
  const current = slots.find((slot) => slot.stamp === picked) ?? slots[0];
  if (!current) return null;
  const typed = draft === null ? current : typedSlot(draft, current, slots);
  const selected = typed ?? current;
  const periods = (['AM', 'PM'] as const).filter((period) =>
    slots.some((slot) => slot.period === period),
  );
  const hours = [
    ...new Set(slots.filter((slot) => slot.period === selected.period).map((slot) => slot.hour)),
  ].sort((a, b) => a - b);
  const minuteSlots = slots
    .filter((slot) => slot.hour === selected.hour)
    .sort((a, b) => a.minute - b.minute || a.stamp - b.stamp);

  function pick(slot: Slot) {
    if (slot.stamp !== selected.stamp) onScroll();
    setPicked(slot.stamp);
    setDraft(null);
  }

  function closest(candidates: Slot[], target: number) {
    const [first, ...rest] = candidates;
    if (!first) return;
    pick(
      rest.reduce(
        (best, slot) =>
          Math.abs(minutesOf(slot) - target) < Math.abs(minutesOf(best) - target) ? slot : best,
        first,
      ),
    );
  }

  return (
    <div className={styles.picker}>
      <div className={styles.readout}>
        <input
          aria-label="Type a time"
          aria-invalid={!typed || undefined}
          aria-describedby={!typed ? id : undefined}
          autoComplete="off"
          spellCheck={false}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            if (draft !== null && typed) pick(typed);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (typed) onSelect(typed.stamp);
            }
            if (event.key === 'Escape') setDraft(null);
          }}
          value={draft ?? display(selected)}
        />
        <span>{selected.period}</span>
      </div>
      {!typed && (
        <p id={id} className={styles.error}>
          Enter an available time, such as {display(current)} {current.period}.
        </p>
      )}
      <div className={styles.columns}>
        <Wheel
          label="Hour"
          items={hours.map((hour) => ({ key: String(hour), label: pad(hour % 12 || 12) }))}
          value={String(selected.hour)}
          onChange={(hour) =>
            closest(
              slots.filter((slot) => slot.hour === Number(hour)),
              Number(hour) * 60 + selected.minute,
            )
          }
        />
        <Wheel
          label="Minute"
          items={minuteSlots.map((slot) => ({
            key: String(slot.stamp),
            label: pad(slot.minute),
            hint: slot.offset,
          }))}
          value={String(selected.stamp)}
          onChange={(stamp) => {
            const slot = minuteSlots.find((item) => item.stamp === Number(stamp));
            if (slot) pick(slot);
          }}
        />
        <Wheel
          label="Period"
          items={periods.map((period) => ({ key: period, label: period }))}
          value={selected.period}
          onChange={(period) =>
            closest(
              slots.filter((slot) => slot.period === period),
              ((selected.hour % 12) + (period === 'PM' ? 12 : 0)) * 60 + selected.minute,
            )
          }
        />
      </div>
      <button
        type="button"
        className={styles.confirm}
        disabled={!typed}
        onClick={() => {
          if (typed) onSelect(typed.stamp);
        }}
      >
        <Check size={16} aria-hidden="true" /> Use {display(selected)} {selected.period}
        {selected.offset ? ' · ' + selected.offset : ''}
      </button>
    </div>
  );
}
