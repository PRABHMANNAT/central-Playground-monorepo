import { createHash, timingSafeEqual } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { internalAuthGuard } from "../../app/auth.js";
import { AppError, toAppError } from "../../app/errors.js";

const role = z.enum(["founder", "tester"]);
const status = z.enum(["signed_up", "setup_completed"]);
const externalId = z.string().min(1).max(255).refine((value) =>
  value === value.trim() && Array.from(value).every((char) => {
    const code = char.charCodeAt(0);
    return code >= 32 && code !== 127;
  })
);

const eventSchema = z.object({
  version: z.literal(1),
  eventId: externalId,
  referralId: externalId,
  referrerId: externalId,
  refereeId: externalId,
  refereeEmail: z.string().email().max(254),
  role,
  status,
  occurredAt: z.string().datetime({ offset: true }).refine(
    (value) => /(?:Z|\+00:?00)$/.test(value) && Number.isFinite(Date.parse(value))
  )
}).strict();

const listSchema = z.object({
  role: role.optional(),
  status: status.optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1)
}).strict();

type ReferralEvent = z.infer<typeof eventSchema>;
const pageSize = 50;
const digest = (value: string) => createHash("sha256").update(value).digest();

async function receiveReferral(prisma: PrismaClient, orgId: string, event: ReferralEvent) {
  const { eventId, referralId, referrerId, refereeId, refereeEmail, role, status } = event;
  const payloadHash = digest(JSON.stringify([orgId, event.version, eventId, referralId,
    referrerId, refereeId, refereeEmail, role, status, event.occurredAt])).toString("hex");
  const identity = { orgId, refereeId, referralId, referrerId, role };
  const update = { status, occurredAt: new Date(event.occurredAt), refereeEmail };

  await prisma.$transaction(async (tx) => {
    const receipt = await tx.referralEventReceipt.createMany({
      data: [{ eventId, payloadHash }],
      skipDuplicates: true
    });
    if (!receipt.count) {
      const prior = await tx.referralEventReceipt.findUnique({ where: { eventId } });
      if (prior?.payloadHash === payloadHash) return;
      throw new AppError(409, "Event ID has already been used for a different event", "referral_event_conflict");
    }

    const inserted = await tx.referralSignup.createMany({
      data: [{ ...identity, ...update }],
      skipDuplicates: true
    });
    if (inserted.count) return;

    // Check the stage in the update itself so concurrent and delayed signups cannot regress it.
    const changed = await tx.referralSignup.updateMany({
      where: {
        ...identity,
        OR: [
          { status, occurredAt: { lt: update.occurredAt } },
          ...(status === "setup_completed" ? [{ status: "signed_up" as const }] : [])
        ]
      },
      data: update
    });
    if (changed.count) return;
    // A valid stale event still needs a receipt. Roll back the receipt if attribution conflicts.
    if (!await tx.referralSignup.findFirst({ where: identity, select: { refereeId: true } })) {
      throw new AppError(409, "Signup already has different referral attribution", "referral_attribution_conflict");
    }
  }, { isolationLevel: "ReadCommitted" });
}

export const registerReferralRoutes: FastifyPluginAsync = async (app) => {
  const { env, prisma, logger } = app.appContext;
  const secretHash = env.PLAYGROUND_REFERRAL_EVENTS_SECRET
    ? digest(env.PLAYGROUND_REFERRAL_EVENTS_SECRET)
    : undefined;

  // The shared error handler logs original exceptions. Parser and Prisma errors here
  // can contain input values, so keep all referral errors scoped and sanitized.
  app.setErrorHandler((error, request, reply) => {
    const statusCode = error instanceof SyntaxError ? 400 : toAppError(error).statusCode;
    const expected = error instanceof AppError && statusCode < 500;
    if (statusCode >= 500) {
      logger.error({ method: request.method, route: request.routeOptions.url, statusCode }, "referral_request_failed");
    }
    void reply.code(statusCode).send({
      data: null,
      meta: null,
      error: {
        code: expected ? error.code : "referral_request_failed",
        message: expected ? error.message : statusCode >= 500 ? "Referral service unavailable" : "Referral request rejected",
        details: null
      }
    });
  });

  app.post("/api/internal/referral-events", {
    bodyLimit: 8192,
    onRequest: async (request) => {
      const bearer = /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? "")?.[1];
      if (!secretHash || !bearer || !timingSafeEqual(digest(bearer), secretHash)) {
        throw new AppError(401, "A valid referral bearer token is required", "referral_auth_required");
      }
      if (request.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") {
        throw new AppError(415, "Content-Type must be application/json", "referral_content_type");
      }
    }
  }, async (request) => {
    const parsed = eventSchema.safeParse(request.body);
    if (!parsed.success) throw new AppError(400, "Invalid version 1 referral event", "invalid_referral_event");
    const event = parsed.data;
    if (event.referrerId === event.refereeId) {
      throw new AppError(400, "Self-referrals are not allowed", "self_referral");
    }
    const organization = await prisma.organization.findUnique({
      where: { slug: env.WORKSPACE_SLUG },
      select: { id: true }
    });
    if (!organization) throw new AppError(503, "Referral workspace is unavailable", "referral_workspace_unavailable");
    await receiveReferral(prisma, organization.id, event);
    return { ok: true };
  });

  app.get("/v1/workspace/referrals", {
    onRequest: async (_request, reply) => {
      reply.header("Cache-Control", "no-store");
      if (env.AUTH_MODE !== "required") {
        throw new AppError(403, "Referral details require an individual admin account", "referral_admin_required");
      }
    }
  }, internalAuthGuard(async (request) => {
    const { orgId, globalRole } = request.authUser!;
    if (globalRole !== "owner" && globalRole !== "admin") {
      throw new AppError(403, "Referral details require an admin account", "referral_admin_required");
    }
    const org = await prisma.organization.findFirst({
      where: { id: orgId, slug: env.WORKSPACE_SLUG },
      select: { id: true }
    });
    if (!org) throw new AppError(403, "Referral details are restricted to the CRM workspace", "referral_workspace_denied");
    const parsed = listSchema.safeParse(request.query);
    if (!parsed.success) throw new AppError(400, "Invalid referral filters", "invalid_referral_filters");
    const { role, status, page } = parsed.data;
    const rows = await prisma.referralSignup.findMany({
      where: { orgId, role, status },
      select: { referrerId: true, refereeId: true, refereeEmail: true, role: true, status: true, occurredAt: true },
      orderBy: [{ occurredAt: "desc" }, { refereeId: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize + 1
    });
    return { data: { items: rows.slice(0, pageSize), hasMore: rows.length > pageSize }, meta: null, error: null };
  }));
};
