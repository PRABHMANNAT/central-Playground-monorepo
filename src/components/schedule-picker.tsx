'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3 } from 'lucide-react';
import { clockValue, dateFromValue, localDateValue } from '@/lib/schedule-date-time';
import { Dialog } from './dialog';
import styles from './schedule-picker.module.css';

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const months = Array.from({ length: 12 }, (_, month) =>
  new Date(2026, month, 1).toLocaleDateString('en-US', { month: 'short' }),
);
const hours = Array.from({ length: 12 }, (_, i) => i + 1);
const minutes = Array.from({ length: 60 }, (_, i) => i);
const periods = ['AM', 'PM'] as const;
const fullDate = (date: Date) =>
  date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

export function SchedulePicker({
  date,
  time,
  zone,
  invalid,
  onDateChange,
  onTimeChange,
}: {
  date: string;
  time: string;
  zone: string;
  invalid: boolean;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState<'date' | 'time' | null>(null);
  const chosenDate = date ? dateFromValue(date) : null;
  const description = `schedule-zone${invalid ? ' schedule-error' : ''}`;
  return (
    <div className={`schedule-date-time ${styles.fields}`}>
      <div className={styles.field}>
        <label htmlFor={`${id}-date`}>Date</label>
        <button
          id={`${id}-date`}
          type="button"
          className={styles.trigger}
          aria-haspopup="dialog"
          aria-expanded={open === 'date'}
          aria-describedby={`${id}-date-value ${description}`}
          aria-invalid={invalid}
          onClick={() => setOpen('date')}
        >
          <CalendarDays size={18} aria-hidden="true" />
          <span id={`${id}-date-value`}>
            {chosenDate
              ? chosenDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
              : 'Choose date'}
            {chosenDate && (
              <small>
                {chosenDate.toLocaleDateString('en-US', { weekday: 'short' })} ·{' '}
                {chosenDate.getFullYear()}
              </small>
            )}
          </span>
          <ChevronDown className={styles.chevron} size={14} aria-hidden="true" />
        </button>
        <input type="hidden" name="date" value={date} />
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-time`}>Time</label>
        <button
          id={`${id}-time`}
          type="button"
          className={styles.trigger}
          aria-haspopup="dialog"
          aria-expanded={open === 'time'}
          aria-describedby={`${id}-time-value ${description}`}
          aria-invalid={invalid}
          onClick={() => setOpen('time')}
        >
          <Clock3 size={18} aria-hidden="true" />
          <span id={`${id}-time-value`}>{time ? formatTime(time) : 'Choose time'}</span>
          <ChevronDown className={styles.chevron} size={14} aria-hidden="true" />
        </button>
        <input type="hidden" name="time" value={time} />
      </div>
      <Dialog
        open={open === 'date'}
        onClose={() => setOpen(null)}
        title="Choose a date"
        className={styles.dialog}
        headingIcon={<CalendarDays size={20} aria-hidden="true" />}
      >
        {open === 'date' && (
          <CalendarPanel
            value={date}
            onSelect={(value) => {
              onDateChange(value);
              setOpen(null);
            }}
          />
        )}
      </Dialog>
      <Dialog
        open={open === 'time'}
        onClose={() => setOpen(null)}
        title="Choose a time"
        className={styles.dialog}
        headingIcon={<Clock3 size={20} aria-hidden="true" />}
      >
        {open === 'time' && (
          <TimePanel
            value={time}
            zone={zone}
            onSelect={(value) => {
              onTimeChange(value);
              setOpen(null);
            }}
          />
        )}
      </Dialog>
    </div>
  );
}

function formatTime(value: string) {
  const [hour, minute] = value.split(':').map(Number);
  return `${String(hour % 12 || 12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

function CalendarPanel({ value, onSelect }: { value: string; onSelect: (value: string) => void }) {
  const [today] = useState(() => localDateValue(new Date()));
  const initial = value && value >= today ? value : today;
  const [focused, setFocused] = useState(initial);
  const [month, setMonth] = useState(() => {
    const date = dateFromValue(initial);
    return new Date(date.getFullYear(), date.getMonth(), 1, 12);
  });
  const [view, setView] = useState<'days' | 'months' | 'years'>('days');
  const [yearPage, setYearPage] = useState(month.getFullYear());
  const grid = useRef<HTMLDivElement>(null);
  const focusPending = useRef(false);
  const todayDate = dateFromValue(today);
  const minMonth = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1, 12);
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const cells = Array.from(
    { length: 42 },
    (_, i) => new Date(year, monthIndex, i - month.getDay() + 1, 12),
  );

  useEffect(() => {
    if (view === 'days' && focusPending.current) {
      grid.current
        ?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)
        ?.focus({ preventScroll: true });
      focusPending.current = false;
    }
  }, [focused, view]);

  function moveFocus(next: Date) {
    if (localDateValue(next) < today) next = todayDate;
    if (next.getFullYear() > 9999) return;
    if (localDateValue(next) === focused) return;
    focusPending.current = true;
    setMonth(new Date(next.getFullYear(), next.getMonth(), 1, 12));
    setFocused(localDateValue(next));
  }

  function calendarKey(event: KeyboardEvent<HTMLButtonElement>, day: Date) {
    const next = new Date(day);
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (event.key in offsets) next.setDate(next.getDate() + offsets[event.key]);
    else if (event.key === 'Home') next.setDate(next.getDate() - next.getDay());
    else if (event.key === 'End') next.setDate(next.getDate() + 6 - next.getDay());
    else if (event.key === 'PageUp' || event.key === 'PageDown') {
      const step = event.key === 'PageUp' ? -1 : 1;
      const target = new Date(
        year + (event.shiftKey ? step : 0),
        monthIndex + (event.shiftKey ? 0 : step),
        1,
        12,
      );
      target.setDate(
        Math.min(day.getDate(), new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()),
      );
      event.preventDefault();
      moveFocus(target);
      return;
    } else return;
    event.preventDefault();
    moveFocus(next);
  }

  function navigate(step: number) {
    if (view === 'years') setYearPage((page) => page + step * 12);
    else if (view === 'months') {
      const next = new Date(year + step, monthIndex, 1, 12);
      const nextMonth = next < minMonth ? minMonth : next;
      setMonth(nextMonth);
      setFocused(localDateValue(nextMonth < todayDate ? todayDate : nextMonth));
    } else {
      const next = new Date(year, monthIndex + step, 1, 12);
      setMonth(next);
      setFocused(localDateValue(next < todayDate ? todayDate : next));
    }
  }

  return (
    <div className={styles.calendar}>
      <div className={styles.calendarNav}>
        <div className={styles.monthHeading} aria-live="polite">
          <button
            type="button"
            onClick={() => setView(view === 'months' ? 'days' : 'months')}
            aria-label="Choose month"
          >
            {month.toLocaleDateString('en-US', { month: 'long' })}
            <ChevronDown size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setYearPage(year);
              setView(view === 'years' ? 'days' : 'years');
            }}
            aria-label="Choose year"
          >
            {year}
            <ChevronDown size={13} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.navButtons}>
          <button
            type="button"
            aria-label={`Previous ${view === 'days' ? 'month' : view === 'months' ? 'year' : 'years'}`}
            disabled={
              view === 'days'
                ? month <= minMonth
                : view === 'months'
                  ? year <= todayDate.getFullYear()
                  : yearPage <= todayDate.getFullYear()
            }
            onClick={() => navigate(-1)}
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Next ${view === 'days' ? 'month' : view === 'months' ? 'year' : 'years'}`}
            disabled={
              view === 'years'
                ? yearPage + 12 > 9999
                : view === 'months'
                  ? year >= 9999
                  : year === 9999 && monthIndex === 11
            }
            onClick={() => navigate(1)}
          >
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
      {view === 'days' ? (
        <div
          ref={grid}
          role="grid"
          aria-label={month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          className={styles.dateGrid}
        >
          <div role="row" className={styles.weekDays}>
            {weekDays.map((day) => (
              <span role="columnheader" key={day}>
                {day}
              </span>
            ))}
          </div>
          {Array.from({ length: 6 }, (_, row) => (
            <div role="row" className={styles.week} key={row}>
              {cells.slice(row * 7, row * 7 + 7).map((day) => {
                const date = localDateValue(day);
                const disabled = date < today || day.getFullYear() > 9999;
                return (
                  <div role="gridcell" aria-selected={date === value} key={date}>
                    <button
                      type="button"
                      data-date={date}
                      data-outside={day.getMonth() !== monthIndex}
                      data-today={date === today}
                      data-autofocus={date === focused || undefined}
                      aria-label={fullDate(day)}
                      aria-current={date === today ? 'date' : undefined}
                      disabled={disabled}
                      tabIndex={date === focused ? 0 : -1}
                      onKeyDown={(event) => calendarKey(event, day)}
                      onFocus={() => setFocused(date)}
                      onClick={() => onSelect(date)}
                    >
                      {day.getDate()}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.monthGrid} aria-label={view === 'months' ? 'Months' : 'Years'}>
          {(view === 'months' ? months : Array.from({ length: 12 }, (_, i) => yearPage + i)).map(
            (label, i) => {
              const nextYear = view === 'years' ? Number(label) : year;
              const nextMonth =
                view === 'months'
                  ? i
                  : Math.max(
                      monthIndex,
                      nextYear === todayDate.getFullYear() ? todayDate.getMonth() : 0,
                    );
              return (
                <button
                  type="button"
                  key={label}
                  disabled={
                    nextYear < todayDate.getFullYear() ||
                    nextYear > 9999 ||
                    new Date(nextYear, nextMonth + 1, 0, 12) < todayDate
                  }
                  aria-pressed={view === 'months' ? i === monthIndex : nextYear === year}
                  onClick={() => {
                    const next = new Date(nextYear, nextMonth, 1, 12);
                    setMonth(next);
                    setFocused(localDateValue(next < todayDate ? todayDate : next));
                    focusPending.current = true;
                    setView(view === 'years' ? 'months' : 'days');
                  }}
                >
                  {label}
                </button>
              );
            },
          )}
        </div>
      )}
      <div className={styles.calendarFooter}>
        <button type="button" onClick={() => onSelect(today)}>
          Today
        </button>
        <button
          type="button"
          onClick={() => {
            const next = dateFromValue(today);
            next.setDate(next.getDate() + 1);
            onSelect(localDateValue(next));
          }}
        >
          Tomorrow
        </button>
        <span>In your time zone</span>
      </div>
    </div>
  );
}

function TimeColumn<T extends number | string>({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const list = ref.current;
      const selected = list?.querySelector<HTMLElement>('[aria-selected="true"]');
      if (list && selected)
        list.scrollTop = selected.offsetTop - (list.clientHeight - selected.clientHeight) / 2;
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <div className={styles.timeColumn}>
      <span id={`${id}-label`} className={styles.columnLabel}>
        {label}
      </span>
      <div
        ref={ref}
        role="listbox"
        aria-labelledby={`${id}-label`}
        aria-activedescendant={`${id}-${value}`}
        tabIndex={0}
        data-autofocus={label === 'Hour' || undefined}
        className={styles.timeList}
        onKeyDown={(event) => {
          const index = values.indexOf(value);
          let next = index;
          if (event.key === 'ArrowDown' || event.key === 'ArrowRight')
            next = (index + 1) % values.length;
          else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft')
            next = (index + values.length - 1) % values.length;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = values.length - 1;
          else return;
          event.preventDefault();
          onChange(values[next]);
        }}
      >
        {values.map((option) => (
          <button
            key={option}
            id={`${id}-${option}`}
            role="option"
            aria-selected={option === value}
            type="button"
            tabIndex={-1}
            onClick={() => onChange(option)}
          >
            {typeof option === 'number' ? String(option).padStart(2, '0') : option}
          </button>
        ))}
      </div>
    </div>
  );
}

function TimePanel({
  value,
  zone,
  onSelect,
}: {
  value: string;
  zone: string;
  onSelect: (value: string) => void;
}) {
  const [initial] = useState(() => {
    if (value) return value;
    const next = new Date(Date.now() + 30 * 60000);
    next.setMinutes(Math.ceil(next.getMinutes() / 15) * 15);
    return `${String(next.getHours()).padStart(2, '0')}:${String(next.getMinutes()).padStart(2, '0')}`;
  });
  const [hour, setHour] = useState(Number(initial.slice(0, 2)) % 12 || 12);
  const [minute, setMinute] = useState(Number(initial.slice(3)));
  const [period, setPeriod] = useState<'AM' | 'PM'>(Number(initial.slice(0, 2)) < 12 ? 'AM' : 'PM');
  const selected = clockValue(hour, minute, period);
  return (
    <div className={styles.timePanel}>
      <div className={styles.timePreview} aria-live="polite" aria-atomic="true">
        <span>
          {String(hour).padStart(2, '0')}
          <b>:</b>
          {String(minute).padStart(2, '0')}
        </span>
        <small>{period}</small>
      </div>
      <div className={styles.timeColumns}>
        <TimeColumn label="Hour" values={hours} value={hour} onChange={setHour} />
        <TimeColumn label="Minute" values={minutes} value={minute} onChange={setMinute} />
        <TimeColumn label="Period" values={periods} value={period} onChange={setPeriod} />
      </div>
      <div className={styles.minuteShortcuts} aria-label="Quick minutes">
        {[0, 15, 30, 45].map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={minute === value}
            onClick={() => setMinute(value)}
          >
            :{String(value).padStart(2, '0')}
          </button>
        ))}
      </div>
      <p className={styles.zone}>Your time zone · {zone}</p>
      <button type="button" className={styles.confirm} onClick={() => onSelect(selected)}>
        <Check size={17} aria-hidden="true" />
        Use {formatTime(selected)}
      </button>
    </div>
  );
}
