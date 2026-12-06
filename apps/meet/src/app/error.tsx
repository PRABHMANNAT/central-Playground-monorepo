'use client';

import { RouteStatus } from '@/components/route-status';

export default function ErrorPage({ retry }: { retry: () => void }) {
  return <RouteStatus state="error" retry={retry} />;
}
