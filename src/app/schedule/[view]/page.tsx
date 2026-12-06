import { notFound, redirect } from 'next/navigation';
export default async function Page({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params;
  if (!['upcoming', 'invitations', 'booking', 'calendar'].includes(view)) notFound();
  redirect('/?view=' + view + '#calendar');
}
