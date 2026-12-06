import { ScheduleWorkspace } from '@/components/calendar/workspace';
export const metadata = { title: 'Schedule' };
export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  return (
    <ScheduleWorkspace
      view="calendar"
      compose={q.new === '1'}
      eventId={typeof q.event === 'string' ? q.event : ''}
      initialTitle={typeof q.title === 'string' ? q.title : ''}
    />
  );
}
