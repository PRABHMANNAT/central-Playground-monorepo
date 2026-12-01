import type { Metadata } from 'next';
import { RouteStatus } from '@/components/route-status';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return <RouteStatus state="not-found" />;
}
