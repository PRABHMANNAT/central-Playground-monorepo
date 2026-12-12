import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { internalAuthGuard } from "../../app/auth.js";
import { AppError } from "../../app/errors.js";

const report = z.array(z.object({
  id: z.string().uuid(),
  referrer: z.string().max(320),
  referee: z.string().max(320),
  role: z.enum(["founder", "tester"]),
  signedUpAt: z.string().datetime({ offset: true }),
  completed: z.boolean(),
})).max(51);

export async function registerReferralRoutes(app: FastifyInstance) {
  app.get("/projects/:projectId/workspace/records/referrals", internalAuthGuard(async (req, reply) => {
    const { env, services } = req.appContext;
    const user = req.authUser!;
    const { projectId } = z.object({ projectId: z.string().uuid() }).parse(req.params);
    const { page } = z.object({ page: z.coerce.number().int().min(0).max(100000).default(0) }).strict().parse(req.query);
    if (env.AUTH_MODE !== "required" || !["owner", "admin"].includes(user.globalRole)
        || projectId !== env.PLAYGROUND_REFERRALS_PROJECT_ID) {
      throw new AppError(403, "Administrator access required.", "referrals_forbidden");
    }
    await services.projectService.ensureProjectMemberCanUseSocrates(projectId, user.userId);
    const key = env.PLAYGROUND_REFERRALS_KEY;
    const origin = env.PLAYGROUND_REFERRALS_ORIGIN;
    if (!origin || !key) throw new AppError(503, "Referral sync is unavailable.", "referrals_unavailable");
    const url = new URL("/api/internal/referrals?page=" + page, origin);
    if (url.protocol !== "https:" && !(env.NODE_ENV !== "production" && url.hostname === "localhost" && url.protocol === "http:")) {
      throw new AppError(503, "Referral sync is unavailable.", "referrals_unavailable");
    }
    reply.header("Cache-Control", "private, no-store");
    try {
      const response = await fetch(url, {
        headers: { Authorization: "Bearer " + key },
        redirect: "error", signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error("Upstream unavailable");
      const rows = report.parse(await response.json());
      const unique = [...new Map(rows.map(row => [row.id, row])).values()];
      return { data: { rows: unique.slice(0, 50), more: rows.length > 50 }, meta: null, error: null };
    } catch {
      throw new AppError(503, "Could not refresh referrals. Try again.", "referrals_unavailable");
    }
  }));
}
