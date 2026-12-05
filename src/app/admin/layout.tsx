import type { Metadata } from 'next';
import { Header } from '@/components/header';
import styles from './admin.module.css';

export const metadata: Metadata = {
  title: 'Meeting admin',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.workspace}>
      <Header showTheme={false} />
      <main id="main" className={styles.content}>
        {children}
      </main>
    </div>
  );
}
