import type { Metadata } from 'next';
import { Header } from '@/components/header';
import { adminViewer } from '@/lib/admin';
import { AdminNav } from './admin-nav';
import styles from './admin.module.css';

export const metadata: Metadata = {
  title: 'Meeting admin',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const person = await adminViewer();
  return (
    <div className={styles.workspace}>
      <Header showTheme={false} />
      <main id="main" className={styles.content}>
        {person?.admin && <AdminNav />}
        {children}
      </main>
    </div>
  );
}
