import { Recap } from '@/components/recap';
import { requireMeetingPage } from '@/lib/require-meeting-page';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireMeetingPage(id);
  return <Recap id={id} />;
}
