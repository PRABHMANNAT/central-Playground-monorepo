import { redirect } from 'next/navigation';
export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  const query = new URLSearchParams();
  for (const key of ['new', 'event', 'title', 'google', 'account']) {
    if (typeof q[key] === 'string') query.set(key, q[key]);
  }
  redirect(`/${query.size ? '?' + query : ''}#calendar`);
}
