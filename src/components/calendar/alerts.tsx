'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Bell, Volume2, X } from 'lucide-react';
import { act, countdown } from './shared';
import type { ReminderRoom } from '@/lib/calendar/reminders';
import { defaultPrefs, roomPath } from '@/lib/calendar/model';
let audio: AudioContext | undefined;
export async function unlockSound() {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') await audio.resume();
}
let playing: GainNode | undefined;
export function stopChime() {
  if (playing) {
    playing.disconnect();
    playing = undefined;
  }
}
export function ring(volume: number, long: boolean) {
  stopChime();
  if (!audio || audio.state !== 'running') return;
  const ctx = audio,
    bus = ctx.createGain();
  playing = bus;
  bus.gain.value = volume * 0.32;
  bus.connect(ctx.destination);
  // A rising major sixth, answered by a descending pair of glass harmonics.
  const notes = [
    [0, 554.37],
    [0.22, 830.61],
    [0.56, 932.33],
    [1.02, 739.99],
  ];
  for (const phrase of long ? [0, 2.65, 5.3, 7.95] : [0])
    for (const [offset, hz] of notes) {
      for (const [partial, amp, tail] of [
        [1, 0.66, 0.92],
        [2, 0.19, 0.42],
        [3, 0.09, 0.22],
      ]) {
        const note = ctx.createOscillator(),
          envelope = ctx.createGain(),
          t = ctx.currentTime + phrase + offset;
        note.frequency.value = hz * partial;
        envelope.gain.setValueAtTime(0.0001, t);
        envelope.gain.exponentialRampToValueAtTime(amp, t + 0.014);
        envelope.gain.exponentialRampToValueAtTime(0.0001, t + tail);
        note.connect(envelope).connect(bus);
        note.start(t);
        note.stop(t + tail + 0.01);
        note.onended = () => {
          note.disconnect();
          envelope.disconnect();
        };
      }
    }
}
export async function enableDesktop() {
  if (!('Notification' in window) || !('serviceWorker' in navigator))
    throw Error('Desktop alerts are unavailable in this browser.');
  if ((await Notification.requestPermission()) !== 'granted')
    throw Error('Allow notifications in browser settings to enable desktop alerts.');
  const reg = await navigator.serviceWorker.register('/meet-reminders.js');
  await navigator.serviceWorker.ready;
  const { key } = await act<{ key?: string }>('pushKey');
  if (key && reg.pushManager) {
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }));
    await act('push', { subscription: sub.toJSON() });
    return 'Desktop and Web Push alerts enabled.';
  }
  return 'Desktop alerts enabled while Meet is open.';
}
export function ReminderSettings({
  prefs,
  onSave,
}: {
  prefs: typeof defaultPrefs;
  onSave: () => Promise<void>;
}) {
  useEffect(() => stopChime, []);
  const [volume, setVolume] = useState(prefs.volume),
    [msg, setMsg] = useState('');
  return (
    <form
      className="cal-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        try {
          await act('preferences', {
            preferences: {
              volume,
              dnd: f.has('dnd'),
              minutes: String(f.get('times'))
                .split(',')
                .filter((s) => s.trim())
                .map(Number),
            },
          });
          await onSave();
          window.dispatchEvent(new Event('calendar-updated'));
          setMsg('Preferences saved.');
        } catch (err) {
          setMsg((err as Error).message);
        }
      }}
    >
      <label className="cal-check">
        <input
          name="dnd"
          type="checkbox"
          defaultChecked={prefs.dnd}
          onChange={(e) => {
            if (e.target.checked) stopChime();
          }}
        />
        Do Not Disturb
      </label>
      <label>
        Remind me before meetings (minutes)
        <input name="times" defaultValue={prefs.minutes.join(', ')} placeholder="15, 5, 1, 0" />
      </label>
      <label>
        Alert volume
        <input
          aria-label="Alert volume"
          type="range"
          step=".05"
          min="0"
          max="1"
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
        />
      </label>
      <div className="cal-tools">
        <button
          type="button"
          onClick={async () => {
            try {
              await unlockSound();
              ring(volume, true);
            } catch {
              setMsg('Audio is unavailable in this browser.');
            }
          }}
        >
          <Volume2 size={16} />
          Preview
        </button>
        <button type="button" onClick={stopChime}>
          Stop
        </button>
        <button
          type="button"
          onClick={() =>
            enableDesktop()
              .then(setMsg)
              .catch((e) => setMsg(e.message))
          }
        >
          Enable desktop alerts
        </button>
      </div>
      <small>
        Keep Meet open for timed alerts. Browser and system settings control background delivery.
      </small>
      <button className="cal-primary">Save preferences</button>
      <span role="status">{msg}</span>
    </form>
  );
}
export function CalendarAlerts() {
  const path = usePathname(),
    [alert, show] = useState<ReminderRoom | null>(null),
    [now, clock] = useState(Date.now),
    channel = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    stopChime();
    show(null);
    let disposed = false,
      feed: { person: string; prefs: typeof defaultPrefs; rooms: ReminderRoom[] } | null = null,
      claimed = new Set<string>(),
      snooze: { r: ReminderRoom; until: number } | null = null,
      refreshing = false,
      last = 0,
      knownGuest = false;
    const clear = () => {
      stopChime();
      show(null);
    };
    const bc =
      typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('meet-calendar') : null;
    channel.current = bc;
    const joined = (id: string) => sessionStorage.getItem('meet-calendar-joined') === id;
    if (bc)
      bc.onmessage = (e) => {
        if (e.data === 'clear') {
          snooze = null;
          clear();
        } else if (e.data?.joined) {
          const id = e.data.joined;
          claimed.add('joined:' + id);
          if (snooze?.r.id === id) snooze = null;
          show((r) => {
            if (r?.id === id) {
              stopChime();
              return null;
            }
            return r;
          });
        }
      };
    async function load() {
      if (refreshing || disposed) return;
      refreshing = true;
      try {
        const res = await fetch('/api/schedule?feed=1', { cache: 'no-store' });
        if (disposed) return;
        if (!res.ok) {
          feed = null;
          knownGuest = [401, 403].includes(res.status);
          clear();
          return;
        }
        const data = await res.json();
        if (disposed) return;
        feed = data;
        knownGuest = false;
        if (data.prefs.dnd) {
          snooze = null;
          clear();
        } else
          show((current) => {
            if (
              current &&
              (joined(current.id) ||
                !data.rooms.some(
                  (r: ReminderRoom) => r.id === current.id && r.start === current.start,
                ))
            ) {
              stopChime();
              return null;
            }
            return current;
          });
      } catch {
        feed = null;
      } finally {
        last = Date.now();
        refreshing = false;
      }
    }
    async function tick() {
      if (disposed) return;
      const t = Date.now();
      if (!document.hidden && !knownGuest && t - last > 60000) void load();
      if (!feed || feed.prefs.dnd) return;
      if (snooze && t >= snooze.until) {
        if (
          !joined(snooze.r.id) &&
          feed.rooms.some((r) => r.id === snooze!.r.id && r.start === snooze!.r.start)
        ) {
          clock(t);
          show(snooze.r);
        }
        snooze = null;
      }
      for (const r of feed.rooms) {
        if (
          joined(r.id) ||
          claimed.has('joined:' + r.id) ||
          Number(localStorage.getItem('calendar-snooze:' + feed.person + ':' + r.id)) > t ||
          r.start < t - 60000 ||
          snooze?.r.id === r.id
        )
          continue;
        const offset = [...r.minutes]
          .sort((a, b) => a - b)
          .find((m) => t >= r.start - m * 60000 && t < r.start - m * 60000 + 60000);
        if (offset === undefined) continue;
        const key = [r.id, r.start, offset].join('/');
        if (claimed.has(key)) continue;
        claimed.add(key);
        try {
          const result = await act<{ deliver: boolean }>('claim', {
            id: r.id,
            start: r.start,
            offset,
          });
          if (disposed || !result.deliver) continue;
          clock(Date.now());
          show(r);
          if (offset === 1 || offset === 5) ring(feed.prefs.volume, offset === 1);
          if (
            document.hidden &&
            typeof Notification !== 'undefined' &&
            Notification.permission === 'granted'
          ) {
            const reg = await navigator.serviceWorker?.getRegistration();
            await reg?.showNotification(r.title, {
              body: offset ? 'Starts in ' + offset + ' minutes' : 'Starting now',
              tag: key,
              silent: true,
            });
          }
        } catch {
          claimed.delete(key);
        }
      }
    }
    const wake = () => {
      if (!document.hidden) void load();
    };
    const changed = (e: StorageEvent) => {
      if (e.key === 'meet-session-change') {
        snooze = null;
        clear();
        void load();
      }
    };
    const snoozed = (e: Event) => {
      snooze = { r: (e as CustomEvent<ReminderRoom>).detail, until: Date.now() + 60000 };
      if (feed)
        localStorage.setItem(
          'calendar-snooze:' + feed.person + ':' + snooze.r.id,
          String(snooze.until),
        );
      clear();
    };
    const gesture = () => {
      if (!knownGuest) void unlockSound().catch(() => {});
    };
    window.addEventListener('pointerdown', gesture, { once: true });
    window.addEventListener('keydown', gesture, { once: true });
    window.addEventListener('storage', changed);
    void load();
    const timer = setInterval(() => void tick(), 2000);
    window.addEventListener('calendar-updated', wake);
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('calendar-snooze', snoozed);
    return () => {
      disposed = true;
      bc?.close();
      window.removeEventListener('storage', changed);
      clearInterval(timer);
      stopChime();
      window.removeEventListener('calendar-updated', wake);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('calendar-snooze', snoozed);
      window.removeEventListener('pointerdown', gesture);
      window.removeEventListener('keydown', gesture);
    };
  }, [path]);
  useEffect(() => {
    if (!alert) return;
    const t = setInterval(() => clock(Date.now()), 1000);
    return () => clearInterval(t);
  }, [alert]);
  if (!alert) return null;
  const dismiss = () => {
    stopChime();
    show(null);
    channel.current?.postMessage('clear');
  };
  return (
    <aside className="cal-incoming" role="status">
      <button aria-label="Dismiss reminder" onClick={dismiss}>
        <X size={17} />
      </button>
      {alert.photo ? <img src={alert.photo} width="36" height="36" alt="" /> : <Bell size={22} />}
      <strong>{alert.title}</strong>
      <div className="cal-initials">
        {alert.people.map((p) => (
          <span key={p} title={p}>
            {p[0].toUpperCase()}
          </span>
        ))}
      </div>
      <span>
        {alert.organizer} · {now >= alert.start ? 'Starting now' : countdown(alert.start - now)}
      </span>
      <div>
        <a href={roomPath(alert.id)} onClick={dismiss}>
          Join meeting
        </a>
        <button
          onClick={() => {
            dismiss();
            window.dispatchEvent(new CustomEvent('calendar-snooze', { detail: alert }));
          }}
        >
          Snooze 1 min
        </button>
      </div>
    </aside>
  );
}
