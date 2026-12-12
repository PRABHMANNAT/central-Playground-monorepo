import { useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Globe } from "lucide-react";
import styles from "@/app/schedule-project/schedule.module.css";
import { callRequestWindowMs } from "@/lib/contact-inquiry";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthLabel = new Intl.DateTimeFormat("en-AU", { month: "long", year: "numeric" });
const dayLabel = new Intl.DateTimeFormat("en-AU", { dateStyle: "full" });
const shortDayLabel = new Intl.DateTimeFormat("en-AU", { weekday: "short", month: "short", day: "numeric" });
const quickTimes = ["09:00", "12:00", "15:00"];

function dateValue(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
}

function monthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function BookingCalendar({ onSelectionChange }: { onSelectionChange: () => void }) {
  const [start] = useState(() => new Date());
  const [month, setMonth] = useState(() => monthStart(start));
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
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
          <div>
            <p className={styles.calendarLabel}>Preferred date</p>
            <p className={styles.month} aria-live="polite">{monthLabel.format(month)}</p>
          </div>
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
                  if (value !== date) onSelectionChange();
                  setDate(value);
                }}>
                {day}
              </button>
            );
          })}
        </div>
      </div>
      <input name="date" type="hidden" value={date} />
      <div className={styles.timeBlock}>
        <div className={styles.timeHeading}>
          <label htmlFor="booking-time">Preferred time <span className={styles.srOnly}>(your local time)</span></label>
          <span className={styles.selectedDate} aria-live="polite">
            {date && shortDayLabel.format(new Date(`${date}T12:00`))}
          </span>
        </div>
        <div className={styles.timeFields}>
          <div className={styles.timeControl}>
            <Clock size={17} aria-hidden="true" />
            <input id="booking-time" name="time" type="text" value={time} placeholder="HH:MM" maxLength={5}
              onChange={(event) => setTime(event.currentTarget.value)} required
              pattern="(?:[01][0-9]|2[0-3]):[0-5][0-9]" aria-describedby="booking-time-zone" />
          </div>
          <div className={styles.quickTimes} role="group" aria-label="Quick time choices">
            {quickTimes.map((choice) => (
              <button key={choice} type="button" aria-pressed={time === choice} onClick={() => {
                if (time !== choice) onSelectionChange();
                setTime(choice);
              }}>{choice}</button>
            ))}
          </div>
        </div>
        <p id="booking-time-zone" className={styles.timeZone}>
          <Globe size={14} aria-hidden="true" /> {timeZone.replaceAll("_", " ")} · 24-hour time
        </p>
      </div>
    </div>
  );
}
