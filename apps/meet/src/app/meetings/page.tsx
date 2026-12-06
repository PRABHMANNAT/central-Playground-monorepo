import type { Metadata } from 'next';
import { Meetings } from '@/components/meetings';

export const metadata: Metadata = {
  title: 'Your meetings',
  description: 'Browse your upcoming meetings and past meeting recaps.',
};

export default function Page() {
  return <Meetings />;
}
