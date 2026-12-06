import { GuestTicket } from '@/components/calendar/public';
export const metadata = { title: 'Meeting invitation', robots: { index: false } };
export default function Page() {
  return <GuestTicket booking={false} />;
}
