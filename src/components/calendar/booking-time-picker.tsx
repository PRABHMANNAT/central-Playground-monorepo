'use client';

import { ArrowRight, Search, X } from 'lucide-react';
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import styles from './public-booking.module.css';

const normalize = (value: string) => value.toLowerCase().replace(/[\s.]+/g, '');

function timeOptions(times: number[], zone: string) {
  const display = new Intl.DateTimeFormat(undefined, { timeZone: zone, timeStyle: 'short' });
  const clock = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  });
  const entries = times.map((time) => {
    const label = display.format(time);
    const fullClock = clock.format(time);
    const [hour, minutes] = fullClock.split(':');
    const period = Number(hour) < 12 ? 'am' : 'pm';
    const hour12 = Number(hour) % 12 || 12;
    const exact = [
      normalize(label),
      fullClock,
      Number(hour) + ':' + minutes,
      hour12 + ':' + minutes + period,
    ];
    return {
      time,
      label,
      exact,
      search: [
        ...exact,
        fullClock.replace(':', ''),
        hour12 + ':' + minutes,
        hour12 + minutes,
        hour12 + period,
        period,
      ],
    };
  });
  const labels = new Map<string, number>();
  for (const entry of entries) labels.set(entry.label, (labels.get(entry.label) ?? 0) + 1);
  const withOffset = new Intl.DateTimeFormat(undefined, {
    timeZone: zone,
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'shortOffset',
  });
  return entries.map((entry) =>
    labels.get(entry.label)! > 1 ? { ...entry, label: withOffset.format(entry.time) } : entry,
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
  const id = useId();
  const [query, setQuery] = useState('');
  const [activeTime, setActiveTime] = useState<number | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const lastRow = useRef(0);
  const options = useMemo(() => timeOptions(times, zone), [times, zone]);
  const search = normalize(query);
  const matches = options.filter((option) =>
    option.search.some((value) => value.startsWith(search)),
  );
  const activeIndex = matches.findIndex((option) => option.time === activeTime);
  const listId = id + '-times';
  const optionId = (time: number) => id + '-' + time;

  function updateQuery(value: string) {
    setQuery(value);
    setActiveTime(null);
    lastRow.current = 0;
    if (list.current) list.current.scrollTop = 0;
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && (query || activeTime !== null)) {
      event.preventDefault();
      updateQuery('');
      return;
    }
    if (!matches.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const forward = event.key === 'ArrowDown';
      const index =
        activeIndex < 0
          ? forward
            ? 0
            : matches.length - 1
          : Math.max(0, Math.min(matches.length - 1, activeIndex + (forward ? 1 : -1)));
      const option = matches[index];
      setActiveTime(option.time);
      document.getElementById(optionId(option.time))?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const exact = matches.filter((option) => option.exact.includes(search));
      const option =
        matches[activeIndex] ??
        (matches.length === 1 ? matches[0] : exact.length === 1 ? exact[0] : null);
      if (option) onSelect(option.time);
    }
  }

  return (
    <div className={styles.timePicker}>
      <label htmlFor={id}>Find a time</label>
      <div className={styles.timeSearch}>
        <Search size={17} aria-hidden="true" />
        <input
          id={id}
          ref={field}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded="true"
          aria-activedescendant={activeIndex >= 0 ? optionId(matches[activeIndex].time) : undefined}
          aria-describedby={id + '-hint'}
          autoComplete="off"
          placeholder="e.g. 2:30 PM"
          value={query}
          onChange={(event) => updateQuery(event.target.value)}
          onKeyDown={navigate}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear time search"
            onClick={() => {
              updateQuery('');
              field.current?.focus();
            }}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className={styles.timeWell}>
        <p className={styles.timeCount} role="status">
          {matches.length
            ? matches.length + (matches.length === 1 ? ' opening' : ' openings')
            : 'No matching times'}
        </p>
        <div
          id={listId}
          ref={list}
          role="listbox"
          aria-label="Available times"
          className={styles.timeList}
          onScroll={(event) => {
            const row = Math.floor(event.currentTarget.scrollTop / 44);
            if (row === lastRow.current) return;
            lastRow.current = row;
            onScroll();
          }}
        >
          {matches.map(({ time, label }) => (
            <button
              key={time}
              id={optionId(time)}
              role="option"
              type="button"
              tabIndex={-1}
              aria-selected={time === activeTime}
              onClick={() => onSelect(time)}
            >
              <span>{label}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <p id={id + '-hint'} className={styles.pickerHint}>
        {!matches.length
          ? 'Try another time or pick a different date.'
          : matches.length > 4
            ? 'Scroll for more or use the arrow keys.'
            : 'Choose a time to continue.'}
      </p>
    </div>
  );
}
