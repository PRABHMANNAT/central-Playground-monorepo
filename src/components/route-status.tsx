import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { Brand } from './brand';
import styles from './route-status.module.css';

const messages = {
  'not-found': {
    code: '404',
    title: 'Page not found',
    description: 'Check the address or return to Playground Meet.',
  },
  meeting: {
    code: '404',
    title: 'Meeting not found',
    description: 'Check your invitation link or look for the meeting in your list.',
  },
  error: {
    code: '500',
    title: 'Something went wrong',
    description: 'We couldn’t load this page. Try again or head back to Playground Meet.',
  },
};

type RouteStatusProps =
  { state: 'not-found' | 'meeting'; retry?: never } | { state: 'error'; retry: () => void };

export function RouteStatus({ state, retry }: RouteStatusProps) {
  const { code, title, description } = messages[state];
  return (
    <div className={styles.screen}>
      <header className={styles.header}>
        <Brand />
      </header>
      <main className={styles.stage} id="main" tabIndex={-1}>
        <div className={styles.content}>
          <h1>{title}</h1>
          <p>{description}</p>
          <div className={styles.actions}>
            {retry ? (
              <>
                <button type="button" className={styles.primary} onClick={retry}>
                  <RotateCcw size={17} aria-hidden="true" />
                  Try again
                </button>
                <a href="/" className={styles.secondary}>
                  Back to Meet
                </a>
              </>
            ) : (
              <>
                <a href="/" className={styles.primary}>
                  <ArrowLeft size={17} aria-hidden="true" />
                  Back to Meet
                </a>
                <a href="/meetings" className={styles.secondary}>
                  View meetings
                  <ArrowRight size={16} aria-hidden="true" />
                </a>
              </>
            )}
          </div>
        </div>
        <div className={styles.visual} aria-hidden="true">
          <div className={styles.orbit} />
          <span className={styles.code}>{code}</span>
        </div>
      </main>
    </div>
  );
}
