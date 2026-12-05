import { adminEndMeeting } from '@/lib/admin';
import { api, sameOrigin } from '@/lib/http';

export const POST = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  api(async () => {
    sameOrigin(request);
    return adminEndMeeting((await params).id);
  });
