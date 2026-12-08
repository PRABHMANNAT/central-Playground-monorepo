import { PublicBooking } from '@/components/calendar/public-booking';
import { BookingFrame } from '@/components/calendar/booking-frame';
import { publicBookingProfile } from '@/lib/calendar/booking';
import { HttpError } from '@/lib/errors';
export const metadata = {
  title: 'Book a meeting',
  description: 'Choose an available time to meet on Playground Meet.',
  robots: { index: false },
};
export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  try {
    const profile = await publicBookingProfile(username);
    return <PublicBooking handle={username} profile={profile} />;
  } catch (error) {
    if (!(error instanceof HttpError) || error.status !== 404) throw error;
    return (
      <BookingFrame title="Booking link unavailable" backHome>
        <p>Ask your host for an active booking link.</p>
      </BookingFrame>
    );
  }
}
