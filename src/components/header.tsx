import Link from 'next/link';
import { Brand } from './brand';
import { ThemeToggle } from './theme-toggle';
export function Header({
  action,
  context,
  showTheme = true,
}: {
  action?: React.ReactNode;
  context?: React.ReactNode;
  showTheme?: boolean;
}) {
  return (
    <header className="site-header">
      <Brand />
      {context}
      <nav className="header-links" aria-label="Main navigation">
        <Link href="/meetings">Meetings</Link>
      </nav>
      <div className="header-actions">
        {showTheme && <ThemeToggle />}
        {action}
      </div>
    </header>
  );
}
