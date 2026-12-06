import Link from 'next/link';
import { Brand } from './brand';
import { ThemeToggle } from './theme-toggle';
export function Header({
  action,
  context,
  showTheme = true,
  showMeetings = true,
}: {
  action?: React.ReactNode;
  context?: React.ReactNode;
  showTheme?: boolean;
  showMeetings?: boolean;
}) {
  return (
    <header className="site-header">
      <Brand />
      {context}
      {showMeetings && (
        <nav className="header-links" aria-label="Main navigation">
          <Link href="/meetings">Meetings</Link>
          <Link href="/?view=calendar#calendar">Schedule</Link>
        </nav>
      )}
      <div className="header-actions">
        {showTheme && <ThemeToggle />}
        {action}
      </div>
    </header>
  );
}
