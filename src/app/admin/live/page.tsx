import { requireAdmin } from '@/lib/admin';
import { AdminMonitor } from '@/components/admin-monitor';
import styles from '../admin.module.css';
export default async function Page() {
  await requireAdmin();
  return (
    <>
      <div className={styles.heading}>
        <h1>Live meetings</h1>
      </div>
      <AdminMonitor />
    </>
  );
}
