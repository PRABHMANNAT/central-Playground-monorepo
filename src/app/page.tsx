import { Home } from '@/components/home';
import { googleConfig } from '@/lib/google-auth';
export default function Page() {
  return <Home googleEnabled={!!googleConfig()} />;
}
