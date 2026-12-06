import { z } from 'zod';
import { api, body, sameOrigin } from '@/lib/http';
import { changeAccountAccess } from '@/lib/admin-insights';
export const POST = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  api(async () => {
    sameOrigin(req);
    const { suspend } = z.object({ suspend: z.boolean() }).parse(await body(req));
    return changeAccountAccess((await params).id, suspend);
  });
