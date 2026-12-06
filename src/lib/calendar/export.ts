import { roomPath, type CalendarEvent } from './model';
type Entry = Pick<CalendarEvent, 'id' | 'start' | 'minutes' | 'title' | 'info' | 'version'>;
const stamp = (n: number) =>
  new Date(n)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
const escape = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/\r\n?|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
function fold(s: string) {
  const enc = new TextEncoder();
  let line = '',
    bytes = 0;
  const lines = [];
  for (const c of s) {
    const n = enc.encode(c).length;
    if (bytes + n > 75) {
      lines.push(line);
      line = ' ';
      bytes = 1;
    }
    line += c;
    bytes += n;
  }
  return [...lines, line].join('\r\n');
}
export function exportEvent(e: Entry, origin: string) {
  const url = new URL(roomPath(e.id), origin).href,
    start = stamp(e.start),
    end = stamp(e.start + e.minutes * 60000),
    text = [e.info.description, url].filter(Boolean).join('\n');
  const ics =
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Playground//Meet//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:' + e.id + '@playground-meet',
      'SEQUENCE:' + e.version,
      'DTSTAMP:' + stamp(Date.now()),
      'DTSTART:' + start,
      'DTEND:' + end,
      'SUMMARY:' + escape(e.title),
      'DESCRIPTION:' + escape(text),
      'URL:' + url,
      'STATUS:' + (e.info.cancelled ? 'CANCELLED' : 'CONFIRMED'),
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .map(fold)
      .join('\r\n') + '\r\n';
  return {
    ics,
    google:
      'https://calendar.google.com/calendar/render?' +
      new URLSearchParams({
        action: 'TEMPLATE',
        text: e.title,
        dates: start + '/' + end,
        details: text,
        location: url,
      }),
    outlook:
      'https://outlook.live.com/calendar/0/deeplink/compose?' +
      new URLSearchParams({
        subject: e.title,
        startdt: new Date(e.start).toISOString(),
        enddt: new Date(e.start + e.minutes * 60000).toISOString(),
        body: text,
        location: url,
      }),
  };
}
