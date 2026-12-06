import Link from 'next/link';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import styles from './admin.module.css';

function dateFormatter(timeZone: string) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'medium', timeZone });
}

const timeFormat = (() => {
  try {
    return dateFormatter(process.env.MEET_ADMIN_TIME_ZONE || 'UTC');
  } catch {
    return dateFormatter('UTC');
  }
})();
export const adminTimeZone = timeFormat.resolvedOptions().timeZone;
const adminDate = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: adminTimeZone,
});
const adminClock = new Intl.DateTimeFormat('en-GB', {
  timeStyle: 'medium',
  timeZone: adminTimeZone,
});

export function AdminTime({
  value,
  stacked = false,
}: {
  value: string | number | null;
  stacked?: boolean;
}) {
  if (value === null) return <span aria-label="Unavailable">—</span>;
  const date = new Date(Number(value));
  return (
    <time dateTime={date.toISOString()} className={stacked ? styles.stackedTime : undefined}>
      {stacked ? (
        <>
          <span>{adminDate.format(date)}</span>
          <small>{adminClock.format(date)}</small>
        </>
      ) : (
        timeFormat.format(date)
      )}
    </time>
  );
}

export function AdminSearch({
  action,
  label,
  placeholder,
  query,
}: {
  action: string;
  label: string;
  placeholder: string;
  query: string;
}) {
  return (
    <form className={styles.reportSearch} role="search" aria-label={label} action={action}>
      <label className={styles.reportSearchField}>
        <Search size={17} aria-hidden="true" />
        <span className={styles.visuallyHidden}>{label}</span>
        <input
          name="q"
          type="search"
          defaultValue={query}
          maxLength={100}
          placeholder={placeholder}
        />
      </label>
      <button className="button primary">Search</button>
      {query && (
        <Link className={styles.clearSearch} href={action}>
          Clear
        </Link>
      )}
    </form>
  );
}

export function AdminPagination({
  page,
  more,
  label,
  href,
}: {
  page: number;
  more: boolean;
  label: string;
  href: (page: number) => string;
}) {
  if (page <= 1 && !more) return null;
  return (
    <nav className={styles.pagination} aria-label={label}>
      <span aria-current="page">
        Page <strong>{page}</strong>
      </span>
      {page > 1 && (
        <Link href={href(page - 1)} rel="prev">
          <ArrowLeft size={15} aria-hidden="true" /> Previous
        </Link>
      )}
      {more && (
        <Link href={href(page + 1)} rel="next">
          Next <ArrowRight size={15} aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
