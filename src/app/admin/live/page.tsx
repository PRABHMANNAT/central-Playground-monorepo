import { requireAdmin } from '@/lib/admin';
import { AdminMonitor } from '@/components/admin-monitor';
export default async function Page() {
  await requireAdmin();
  return <AdminMonitor />;
}
