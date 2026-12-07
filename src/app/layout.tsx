import type { Metadata, Viewport } from 'next';
import { Providers } from '@/components/providers';
import { publicOrigin } from '@/lib/app-url';
import './globals.css';
import './calendar.css';
import './calendar-dialogs.css';
import { CalendarAlerts } from '@/components/calendar/alerts';
export const metadata: Metadata = {
  title: { default: 'Playground Meet', template: '%s · Playground Meet' },
  description:
    'Video meetings for your team, with chat, shared notes, whiteboards, polls and product feedback.',
  icons: { icon: '/brand/icon.png' },
  metadataBase: new URL(publicOrigin()),
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#ffffff' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body data-meet-origin={publicOrigin()}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Providers>
          {children}
          <CalendarAlerts />
        </Providers>
      </body>
    </html>
  );
}
