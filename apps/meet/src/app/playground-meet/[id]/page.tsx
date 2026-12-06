import { RoomEntry } from '@/components/room-entry';
import { requireMeetingPage } from '@/lib/require-meeting-page';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireMeetingPage(id);
  return <RoomEntry id={id} />;
}
