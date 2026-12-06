import type { ReactNode } from 'react';
import { ArrowLeft, FileText, Video, VideoOff } from 'lucide-react';
import { Header } from './header';
import styles from './meeting-transition.module.css';

function MeetingTransition({
  kind,
  roomTitle,
  error,
  children,
}: {
  kind: 'join' | 'recap';
  roomTitle?: string;
  error?: string;
  children?: ReactNode;
}) {
  const Icon = kind === 'recap' ? FileText : error ? VideoOff : Video;
  const heading = error
    ? 'Unable to connect'
    : kind === 'join'
      ? 'Joining the meeting'
      : 'Preparing your recap';
  return (
    <section className={styles.stage} data-meeting-transition={kind}>
      <div className={styles.content}>
        <div className={styles.artwork} aria-hidden="true">
          <span className={styles.leftDetail} />
          <span className={styles.rightDetail} />
          <span className={styles.glyph}>
            <Icon />
          </span>
        </div>
        <div className={styles.copy} role={error ? 'alert' : 'status'}>
          <h1>{heading}</h1>
          {(error || roomTitle) && <p>{error || roomTitle}</p>}
        </div>
        {!error && <div className={styles.progress} aria-hidden="true" />}
        {children && <div className={styles.actions}>{children}</div>}
      </div>
    </section>
  );
}

export function JoiningMeeting({
  roomTitle,
  onBack,
  error,
  onRetry,
}: {
  roomTitle: string;
  onBack: () => void;
  error?: string;
  onRetry?: () => void;
}) {
  return (
    <div className={'meeting-entry prejoin-shell ' + styles.joinScreen}>
      <Header showTheme={false} showMeetings={false} />
      <main id="main" className={styles.joinMain} tabIndex={-1}>
        <MeetingTransition kind="join" roomTitle={roomTitle} error={error}>
          <button type="button" className={styles.back} onClick={onBack}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to preview
          </button>
          {error && onRetry && (
            <button type="button" className={styles.retry} onClick={onRetry}>
              Try again
            </button>
          )}
        </MeetingTransition>
      </main>
    </div>
  );
}

export function PreparingRecap() {
  return <MeetingTransition kind="recap" />;
}
