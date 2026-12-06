import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { adminPageNumber, requireAdmin } from '@/lib/admin';
import { userActivity } from '@/lib/admin-insights';
import { AdminPagination, AdminTime } from '../../report-ui';
import { AccessControl } from './access-control';
import base from '../../admin.module.css';
import styles from '@/components/admin-dashboard.module.css';
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const page = adminPageNumber((await searchParams).page);
  const { user, rooms, more, changes } = await userActivity(id, page);
  return (
    <>
      <Link className={base.back} href="/admin/users">
        <ArrowLeft size={16} />
        All users
      </Link>
      <div className={base.heading}>
        <div>
          <h1>{user.name}</h1>
          <p>{user.username ? '@' + user.username : 'Linked account'}</p>
        </div>
        {!user.admin && <AccessControl id={id} name={user.name} suspended={user.suspended} />}
      </div>
      <dl className={base.facts}>
        <div>
          <dt>Account access</dt>
          <dd>{user.admin ? 'Administrator' : user.suspended ? 'Suspended' : 'Active'}</dd>
        </div>
        <div>
          <dt>Registered</dt>
          <dd>
            <AdminTime value={user.registered} />
          </dd>
        </div>
        <div>
          <dt>Last sign-in</dt>
          <dd>
            <AdminTime value={user.signedIn} />
          </dd>
        </div>
        <div>
          <dt>Latest meeting activity</dt>
          <dd>
            <AdminTime value={user.lastMeeting} />
          </dd>
        </div>
      </dl>
      <section className={base.reportSection}>
        <h2>Meeting history</h2>
        <div className={styles.directory}>
          {rooms.map((room) => (
            <Link href={'/admin/meetings/' + room.id} key={room.id}>
              <div className={styles.userLabel}>
                <strong>{room.title}</strong>
                <small>
                  {room.hosted ? 'Hosted' : 'Attended'} · {room.ended ? 'Ended' : 'Open'}
                </small>
              </div>
              <AdminTime value={room.at} />
              <ArrowUpRight size={16} />
            </Link>
          ))}
          {!rooms.length && <p>No recorded meetings on this page.</p>}
        </div>
      </section>
      <AdminPagination
        label="Account meeting history pages"
        page={page}
        more={more}
        href={(next) => '/admin/users/' + encodeURIComponent(id) + '?page=' + next}
      />
      {changes.length > 0 && (
        <section className={base.reportSection}>
          <h2>Recent access changes</h2>
          <ol className={styles.audit}>
            {changes.map((change, index) => (
              <li key={index}>
                <div>
                  <strong>{change.suspended ? 'Account suspended' : 'Access restored'}</strong>
                  <small>by {change.operator}</small>
                </div>
                <AdminTime value={change.at} />
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
