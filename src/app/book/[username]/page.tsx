import { PublicBooking } from '@/components/calendar/public';
export const metadata = { title: 'Book a meeting' };
export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  return <PublicBooking handle={(await params).username} />;
}
