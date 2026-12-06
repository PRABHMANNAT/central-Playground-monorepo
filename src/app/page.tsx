import { Home } from '@/components/home';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  return (
    <Home
      panel={query.panel === 'history' || query.panel === 'monitor' ? query.panel : 'calendar'}
      view={typeof query.view === 'string' ? query.view : 'calendar'}
      compose={query.new === '1'}
      eventId={typeof query.event === 'string' ? query.event : ''}
      initialTitle={typeof query.title === 'string' ? query.title : ''}
    />
  );
}
