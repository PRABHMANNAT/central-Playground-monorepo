'use client';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Copy, Mail, Share2 } from 'lucide-react';
import { type Workspace } from '@/lib/calendar/model';
import { act, absolute } from './shared';
export function Availability({ data, refresh }: { data: Workspace; refresh: () => Promise<void> }) {
  const [p, set] = useState(data.profile),
    [msg, message] = useState(''),
    [busy, setBusy] = useState(false),
    [shareUrl, setShareUrl] = useState(''),
    [canShare, setCanShare] = useState(false);
  const field = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) =>
    set((old) => ({ ...old, [k]: v }));
  const link = '/book/' + encodeURIComponent(data.handle);
  useEffect(() => {
    setCanShare(typeof navigator.share === 'function');
    setShareUrl(absolute(link));
  }, [link]);
  const localLink =
    shareUrl && ['localhost', '127.0.0.1', '[::1]'].includes(new URL(shareUrl).hostname);
  const inviteMessage =
    'Choose a time to meet with ' + data.profile.name + ' on Playground Meet.\n\n' + shareUrl;
  return (
    <section>
      <p className="cal-muted">
        Set your availability, publish your page, and share the link so guests can choose a time.
        Booking requests appear in your notifications. Confirmed bookings appear in your calendar.
      </p>
      <form
        className="cal-form"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await act('profile', { profile: p });
            await refresh();
            message(
              p.published && !data.profile.published
                ? 'Booking link is ready to share.'
                : 'Availability saved.',
            );
          } catch (e) {
            message((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="cal-check">
          <input
            type="checkbox"
            checked={p.published}
            onChange={(e) => field('published', e.target.checked)}
          />
          Publish booking page
        </label>
        {data.profile.published && shareUrl && (
          <div className="cal-booking-share">
            <label>
              Your booking link
              <input value={shareUrl} readOnly onFocus={(event) => event.target.select()} />
            </label>
            <div className="cal-tools">
              <a href={link} target="_blank" rel="noreferrer">
                Preview page <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() =>
                  navigator.clipboard
                    .writeText(shareUrl)
                    .then(() => message('Link copied.'))
                    .catch(() => message('Select and copy the booking link above.'))
                }
              >
                <Copy size={15} aria-hidden="true" /> Copy booking link
              </button>
              {!localLink && (
                <a
                  href={
                    'mailto:?subject=' +
                    encodeURIComponent('Book a meeting with ' + data.profile.name) +
                    '&body=' +
                    encodeURIComponent(inviteMessage)
                  }
                >
                  <Mail size={15} aria-hidden="true" /> Email invitation
                </a>
              )}
              {canShare && !localLink && (
                <button
                  type="button"
                  onClick={() =>
                    navigator.share({ title: 'Book a meeting', url: shareUrl }).catch((error) => {
                      if (error.name !== 'AbortError')
                        message('Use Copy booking link to share it.');
                    })
                  }
                >
                  <Share2 size={15} aria-hidden="true" /> Share booking link
                </button>
              )}
            </div>
            {localLink && (
              <p className="cal-muted">
                This link works on this device. Use the live Playground Meet site to invite someone
                else.
              </p>
            )}
          </div>
        )}
        <div className="cal-fields">
          <label>
            Public name
            <input
              required
              maxLength={60}
              value={p.name}
              onChange={(e) => field('name', e.target.value)}
            />
          </label>
          <label>
            Time zone
            <input
              list="cal-zones"
              value={p.zone}
              onChange={(e) => field('zone', e.target.value)}
            />
          </label>
        </div>
        <label>
          Short description
          <input maxLength={240} value={p.bio} onChange={(e) => field('bio', e.target.value)} />
        </label>
        <label>
          Profile photo
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                const im = await createImageBitmap(file);
                const c = document.createElement('canvas');
                c.width = c.height = 100;
                const size = Math.min(im.width, im.height);
                c.getContext('2d')!.drawImage(
                  im,
                  (im.width - size) / 2,
                  (im.height - size) / 2,
                  size,
                  size,
                  0,
                  0,
                  100,
                  100,
                );
                field('photo', c.toDataURL('image/jpeg', 0.75));
                im.close();
              } catch {
                message('Choose a supported image.');
              }
            }}
          />
        </label>
        <fieldset>
          <legend>Working days</legend>
          <div className="cal-tools">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
              <button
                type="button"
                key={day}
                aria-pressed={p.days.includes(i + 1)}
                onClick={() =>
                  field(
                    'days',
                    p.days.includes(i + 1) ? p.days.filter((d) => d !== i + 1) : [...p.days, i + 1],
                  )
                }
              >
                {day}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="cal-fields">
          {(['open', 'close'] as const).map((k, i) => (
            <label key={k}>
              {i ? 'Until' : 'From'}
              <input required type="time" value={p[k]} onChange={(e) => field(k, e.target.value)} />
            </label>
          ))}
        </div>
        <fieldset>
          <legend>Meeting types</legend>
          {p.types.map((t, i) => (
            <div className="cal-fields" key={i}>
              <label>
                Title
                <input
                  required
                  value={t.title}
                  onChange={(e) =>
                    field(
                      'types',
                      p.types.map((v, j) => (i === j ? { ...v, title: e.target.value } : v)),
                    )
                  }
                />
              </label>
              <label>
                Minutes
                <input
                  type="number"
                  min="5"
                  max="480"
                  required
                  value={t.minutes}
                  onChange={(e) =>
                    field(
                      'types',
                      p.types.map((v, j) =>
                        i === j ? { ...v, minutes: Number(e.target.value) } : v,
                      ),
                    )
                  }
                />
              </label>
              <button
                type="button"
                disabled={p.types.length === 1}
                aria-label={'Remove ' + t.title}
                onClick={() =>
                  field(
                    'types',
                    p.types.filter((_, j) => i !== j),
                  )
                }
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            disabled={p.types.length >= 12}
            onClick={() => field('types', [...p.types, { title: '', minutes: 30 }])}
          >
            Add meeting type
          </button>
        </fieldset>
        <details>
          <summary>Booking rules</summary>
          <div className="cal-fields">
            {(
              [
                ['buffer', 'Buffer (min)', 120],
                ['notice', 'Minimum notice (min)', 10080],
                ['daily', 'Daily limit', 48],
                ['cancelHours', 'Cancellation notice (hours)', 168],
              ] as const
            ).map(([k, label, max]) => (
              <label key={k}>
                {label}
                <input
                  required
                  type="number"
                  min={k === 'daily' ? 1 : 0}
                  max={max}
                  value={p[k]}
                  onChange={(e) => field(k, Number(e.target.value))}
                />
              </label>
            ))}
          </div>
          <div className="cal-fields">
            {(['pause', 'resume'] as const).map((k, i) => (
              <label key={k}>
                {i ? 'Break ends' : 'Break begins'}
                <input type="time" value={p[k]} onChange={(e) => field(k, e.target.value)} />
              </label>
            ))}
          </div>
          <label>
            Unavailable dates
            <input
              placeholder="YYYY-MM-DD, YYYY-MM-DD"
              defaultValue={p.blocked.join(', ')}
              onChange={(e) =>
                field(
                  'blocked',
                  e.target.value
                    .split(',')
                    .map((v) => v.trim())
                    .filter(Boolean),
                )
              }
            />
          </label>
          <label className="cal-check">
            <input
              type="checkbox"
              checked={p.approval}
              onChange={(e) => field('approval', e.target.checked)}
            />
            Review requests before confirming
          </label>
        </details>
        <button className="cal-primary" disabled={busy}>
          {p.published && !data.profile.published ? 'Publish and get link' : 'Save availability'}
        </button>
      </form>
      <p role="status">{msg}</p>
      {data.requests.length > 0 && (
        <>
          <h3>Booking requests</h3>
          {data.requests.map((r) => (
            <div className="cal-row" key={r.id}>
              <span>
                {r.name} · {r.label}
                <small>
                  {new Date(r.starts).toLocaleString(undefined, { timeZone: p.zone })} · {p.zone} ·{' '}
                  {r.email}
                </small>
                {r.guestNote && <small className="cal-guest-note">{r.guestNote}</small>}
              </span>
              {[true, false].map((ok) => (
                <button
                  key={String(ok)}
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await act('decision', { id: r.id, approve: ok });
                      await refresh();
                    } catch (e) {
                      message((e as Error).message);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {ok ? 'Approve' : 'Decline'}
                </button>
              ))}
            </div>
          ))}
        </>
      )}
    </section>
  );
}
