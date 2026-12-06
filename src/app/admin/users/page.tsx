import Link from 'next/link';
import { Search, ArrowUpRight } from 'lucide-react';
import { adminPageNumber, requireAdmin } from '@/lib/admin';
import { registeredUsers } from '@/lib/admin-insights';
import { initials } from '@/lib/format';
import { AdminPagination, AdminTime } from '../report-ui';
import base from '../admin.module.css';
import styles from '@/components/admin-dashboard.module.css';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const page = adminPageNumber(params.page);
  const { users, more } = await registeredUsers(q, page);
  return (
    <>
      <h1 className={base.visuallyHidden}>User management</h1>
      <form className={base.search} action="/admin/users">
        <label>
          Find an account
          <input name="q" defaultValue={q} maxLength={100} placeholder="Name or username" />
        </label>
        <button className="button primary">
          <Search size={16} />
          Search
        </button>
        {q && (
          <Link className="button secondary" href="/admin/users">
            Clear
          </Link>
        )}
      </form>
      <section className={styles.directory} aria-label="Registered accounts">
        {users.length > 0 && (
          <div className={styles.directoryLabels} aria-hidden="true">
            <span>Account</span>
            <span>Latest activity</span>
            <span>Access</span>
          </div>
        )}
        {users.map((u) => (
          <Link href={'/admin/users/' + encodeURIComponent(u.id)} key={u.id}>
            <div className={styles.directoryIdentity}>
              <span className={styles.directoryAvatar} aria-hidden="true">
                {initials(u.name)}
              </span>
              <div className={styles.userLabel}>
                <strong>{u.name}</strong>
                <small>{u.username ? '@' + u.username : 'Linked account'}</small>
              </div>
            </div>
            <span className={styles.dateCell}>
              <span className={base.visuallyHidden}>Latest activity </span>
              <AdminTime value={Math.max(Number(u.lastMeeting), Number(u.signedIn)) || null} />
            </span>
            <span className={styles.status} data-suspended={u.suspended}>
              {u.admin ? 'Admin' : u.suspended ? 'Suspended' : 'Active'}
            </span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        ))}
        {!users.length && <p>No accounts found.</p>}
      </section>
      <AdminPagination
        label="User pages"
        page={page}
        more={more}
        href={(next) => '/admin/users?' + new URLSearchParams({ q, page: String(next) })}
      />
    </>
  );
}
