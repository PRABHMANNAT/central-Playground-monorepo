import { UsersRound, Video, Clock3, Activity, CalendarDays, ChevronDown } from 'lucide-react';
import { requireAdmin } from '@/lib/admin';
import { platformAnalytics } from '@/lib/admin-insights';
import styles from '@/components/admin-dashboard.module.css';

const date = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const num = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
export default async function Page() {
  await requireAdmin();
  const a = await platformAnalytics();
  const growth = a.previous ? ((a.current - a.previous) / a.previous) * 100 : null;
  const peak = Math.max(1, ...a.days.map((d) => d.count));
  const total = a.days.reduce((n, d) => n + d.count, 0);
  return (
    <>
      <section className={styles.overview} aria-labelledby="analytics-title">
        <div className={styles.overviewHead}>
          <h1 id="analytics-title">Platform analytics</h1>
          <time dateTime={new Date(Number(a.days.at(-1)!.date)).toISOString().slice(0, 10)}>
            <CalendarDays size={15} aria-hidden="true" />
            {date.format(Number(a.days.at(-1)!.date))} · UTC
          </time>
        </div>
        <div className={styles.metrics}>
          {[
            { label: 'Registered users', value: a.users, icon: UsersRound, hint: 'All accounts' },
            {
              label: 'Active users',
              value: a.current,
              icon: Activity,
              hint: 'Hosted or joined in 7 days',
            },
            {
              label: 'Total meetings',
              value: a.meetings,
              icon: Video,
              hint: 'Includes scheduled rooms',
            },
            {
              label: 'Meeting hours',
              value: num.format(a.hours),
              icon: Clock3,
              hint: 'Recorded occupied time',
            },
          ].map(({ label, value, icon: Icon, hint }) => (
            <div key={label}>
              <Icon size={20} aria-hidden="true" />
              <h2>{label}</h2>
              <strong>{value}</strong>
              <small>{hint}</small>
            </div>
          ))}
        </div>
      </section>
      <div className={styles.insights}>
        <section className={styles.chart}>
          <div className={styles.chartHead}>
            <h2>Daily sign-ups</h2>
            <small>Last 14 days · UTC</small>
          </div>
          <div className={styles.chartValue}>
            {total}
            <small>registrations</small>
          </div>
          <div className={styles.bars} aria-hidden="true">
            {a.days.map((d) => (
              <div key={d.date} title={date.format(Number(d.date)) + ' · ' + d.count}>
                <i
                  style={{ height: d.count ? Math.max(3, (d.count / peak) * 100) + '%' : '2px' }}
                  data-empty={!d.count}
                />
              </div>
            ))}
          </div>
          <div className={styles.axis}>
            <span>{date.format(Number(a.days[0].date))}</span>
            <span>{date.format(Number(a.days.at(-1)!.date))}</span>
          </div>
          <details className={styles.breakdown}>
            <summary>
              Daily totals <ChevronDown size={15} aria-hidden="true" />
            </summary>
            <dl>
              {a.days.map((d) => (
                <div key={d.date}>
                  <dt>{date.format(Number(d.date))}</dt>
                  <dd>{d.count}</dd>
                </div>
              ))}
            </dl>
          </details>
          {a.unknown > 0 && (
            <p className={styles.footnote}>
              {a.unknown} older {a.unknown === 1 ? 'account has' : 'accounts have'} no recorded
              signup date.
            </p>
          )}
        </section>
        <section className={styles.trends}>
          <h2>Weekly engagement</h2>
          <dl>
            <div>
              <dt>Returning users</dt>
              <dd>{a.returning}</dd>
              <small>Active in both of the last two 7-day periods.</small>
            </div>
            <div>
              <dt>Retention</dt>
              <dd>{a.previous ? num.format((a.returning / a.previous) * 100) + '%' : '—'}</dd>
              <small>
                {a.previous
                  ? 'Share of the previous week’s active users who returned.'
                  : 'No active users in the comparison week.'}
              </small>
            </div>
            <div>
              <dt>Active user growth</dt>
              <dd>{growth === null ? '—' : (growth > 0 ? '+' : '') + num.format(growth) + '%'}</dd>
              <small>{a.previous} active in the previous 7 days.</small>
            </div>
          </dl>
        </section>
      </div>
      <p className={styles.footnote}>
        Meeting hours count completed attendance intervals once per room, including time shared by
        multiple participants.
      </p>
    </>
  );
}
