import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "@/app/contact/contact.module.css";
import { callRequestWindowMs } from "@/lib/contact-inquiry";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthLabel = new Intl.DateTimeFormat("en-AU", { month: "long", year: "numeric" });
const dayLabel = new Intl.DateTimeFormat("en-AU", { dateStyle: "full" });

function dateValue(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
}

function monthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function BookingCalendar({ onDateChange }: { onDateChange: () => void }) {
  const [start] = useState(() => new Date());
  const [month, setMonth] = useState(() => monthStart(start));
  const [date, setDate] = useState("");
  const end = new Date(start.getTime() + callRequestWindowMs);
  const firstDate = dateValue(start);
  const lastDate = dateValue(end);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const monthOffset = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  return (
    <div className={styles.booking}>
      <div className={styles.calendar} role="group" aria-label="Choose a date">
        <div className={styles.calendarHeader}>
          <p aria-live="polite">{monthLabel.format(month)}</p>
          <div className={styles.calendarNav}>
            <button type="button" aria-label="Previous month" disabled={month <= monthStart(start)}
              onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next month" disabled={month >= monthStart(end)}
              onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className={styles.days}>
          {weekdays.map((day) => <span key={day} aria-hidden="true">{day}</span>)}
          {Array.from({ length: daysInMonth }, (_, index) => {
            const day = index + 1;
            const current = new Date(year, monthIndex, day);
            const value = dateValue(current);
            return (
              <button type="button" key={value} style={day === 1 ? { gridColumnStart: monthOffset + 1 } : undefined}
                aria-label={dayLabel.format(current)} aria-current={value === firstDate ? "date" : undefined}
                aria-pressed={value === date} disabled={value < firstDate || value > lastDate}
                onClick={() => {
                  if (value !== date) onDateChange();
                  setDate(value);
                }}>
                {day}
              </button>
            );
          })}
        </div>
      </div>
      <div className={styles.fieldRow}>
        <label>
          Preferred date
          <input name="date" type="date" value={date} min={firstDate} max={lastDate} onChange={(event) => {
            const value = event.currentTarget.value;
            setDate(value);
            if (value && value >= firstDate && value <= lastDate) setMonth(monthStart(new Date(value + "T12:00")));
          }} required />
        </label>
        <label>
          Preferred time (your local time)
          <input name="time" type="time" aria-describedby="booking-time-zone" required />
        </label>
      </div>
      <p id="booking-time-zone" className={styles.timeZone}>Time zone <strong>{timeZone.replaceAll("_", " ")}</strong></p>
    </div>
  );
}
