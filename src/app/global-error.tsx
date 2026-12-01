'use client';

import { RouteStatus } from '@/components/route-status';
import './globals.css';

export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <title>Something went wrong · Playground Meet</title>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <RouteStatus state="error" retry={retry} />
      </body>
    </html>
  );
}
