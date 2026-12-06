import { api } from '@/lib/http';
import { liveMeetingMonitor } from '@/lib/admin-insights';
export const GET = () => api(liveMeetingMonitor);
