import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Header } from '../header';
import styles from './public-booking.module.css';

export function BookingFrame({
  title,
  headingAction,
  action,
  children,
  backHome,
}: {
  title: string;
  headingAction?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  backHome?: boolean;
}) {
  return (
    <div className={`home-page ${styles.page}`}>
      <Header showMeetings={false} showTheme={false} action={action} />
      <main id="main" className={styles.main}>
        <div className={styles.wrap}>
          <header className={styles.heading} data-enter>
            <h1>{title}</h1>
            {headingAction}
          </header>
          {children}
          {backHome && (
            <Link className={styles.homeLink} href="/">
              Go to Playground Meet <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
