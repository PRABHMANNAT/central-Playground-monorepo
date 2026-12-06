import { notFound } from 'next/navigation';
import { ScheduleWorkspace } from '@/components/calendar/workspace';
export const metadata = { title: 'Schedule' };
export default async function Page({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params;
  if (!['upcoming', 'invitations', 'booking', 'calendar'].includes(view)) notFound();
  return <ScheduleWorkspace view={view} />;
}
