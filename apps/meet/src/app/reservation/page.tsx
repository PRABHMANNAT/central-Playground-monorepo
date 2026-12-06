import { GuestTicket } from '@/components/calendar/public';
export const metadata = { title: 'Your booking', robots: { index: false } };
export default function Page() {
  return <GuestTicket booking />;
}
