import { afterEach, describe, expect, it, vi } from 'vitest';
import { clockValue, localDateValue, scheduledTimestamp } from '@/lib/schedule-date-time';

afterEach(() => vi.unstubAllEnvs());

describe('meeting schedule date and time', () => {
  it('converts midnight and noon without a 12-hour offset error', () => {
    expect(clockValue(12, 0, 'AM')).toBe('00:00');
    expect(clockValue(12, 0, 'PM')).toBe('12:00');
    expect(clockValue(1, 7, 'PM')).toBe('13:07');
    expect(clockValue(11, 59, 'PM')).toBe('23:59');
  });

  it('keeps the selected local calendar day when converting to an instant', () => {
    vi.stubEnv('TZ', 'Asia/Kolkata');
    const timestamp = scheduledTimestamp('2028-02-29', '00:07');
    expect(timestamp).toBe(Date.UTC(2028, 1, 28, 18, 37));
    expect(localDateValue(new Date(timestamp!))).toBe('2028-02-29');
  });

  it('rejects impossible dates, missing fields, and out-of-range times', () => {
    for (const [date, time] of [
      ['2027-02-29', '09:00'],
      ['2028-02-30', '09:00'],
      ['2028-13-01', '09:00'],
      ['2028-01-00', '09:00'],
      ['2028-01-01', '24:00'],
      ['2028-01-01', '09:60'],
      ['', '09:00'],
      ['2028-01-01', ''],
      ['not-a-date', '09:00'],
    ])
      expect(scheduledTimestamp(date, time)).toBeNull();
  });

  it('rejects a local time skipped by daylight saving and accepts the adjacent times', () => {
    vi.stubEnv('TZ', 'America/New_York');
    expect(scheduledTimestamp('2027-03-14', '02:30')).toBeNull();
    expect(scheduledTimestamp('2027-03-14', '01:30')).toBe(Date.UTC(2027, 2, 14, 6, 30));
    expect(scheduledTimestamp('2027-03-14', '03:30')).toBe(Date.UTC(2027, 2, 14, 7, 30));
  });
});
