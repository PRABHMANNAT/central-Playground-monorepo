import Link from 'next/link';
import { Brand } from './brand';
import { ThemeToggle } from './theme-toggle';
export function Header({
  action,
  showTheme = true,
}: {
  action?: React.ReactNode;
  showTheme?: boolean;
}) {
  return (
    <header className="site-header">
      <Brand />
      <nav className="header-links" aria-label="Main navigation">
        <Link href="/">Meetings</Link>
      </nav>
      <div className="header-actions">
        {showTheme && <ThemeToggle />}
        {action}
      </div>
    </header>
  );
}
