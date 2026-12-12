import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import pino from "pino";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../src/app/build-app.js";
import { TelemetryService } from "../src/lib/observability/telemetry.js";
import type { AppContext } from "../src/types/index.js";

const secret = "crm-referrals-fixtures-only-secret-42";
const occurredAt = "2026-12-12T09:00:00.000Z";
const intake = "/api/internal/referral-events";
const list = "/v1/workspace/referrals";
const baseEvent = {
  version: 1,
  referralId: "test-founder-link",
  referrerId: "referrer-001",
  refereeId: "founder-001",
  refereeEmail: "founder@example.test",
  role: "founder",
  status: "signed_up",
  occurredAt
};

function createApp(prisma: PrismaClient, slug = "playground-hq", configured = true, logs: string[] = []) {
  return buildApp({
    prisma,
    services: {},
    telemetry: new TelemetryService(),
    logger: pino({}, { write: (line: string) => logs.push(line) }),
    env: {
      NODE_ENV: "test",
      ORCHESTRA_PROFILE: "mvp_beta",
      AUTH_MODE: "required",
      WORKSPACE_SLUG: slug,
      PLAYGROUND_REFERRAL_EVENTS_SECRET: configured ? secret : undefined,
      JWT_ACCESS_SECRET: "referral-fixture-jwt-secret",
      CORS_ALLOWED_ORIGINS: "http://127.0.0.1:5178",
      SECURITY_HEADERS_ENABLED: true,
      RATE_LIMIT_ENABLED: true,
      RATE_LIMIT_MAX: 1000,
      RATE_LIMIT_WINDOW_MS: 60000,
      MAX_FILE_SIZE_BYTES: 1048576
    }
  } as unknown as AppContext);
}

type App = Awaited<ReturnType<typeof buildApp>>;
function submit(app: App, payload: Record<string, unknown>, token = secret) {
  return app.inject({
    method: "POST", url: intake, payload,
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }
  });
}

describe("referral HTTP contract without infrastructure", () => {
  const logs: string[] = [];
  let app: App;

  beforeAll(async () => { app = await createApp({} as PrismaClient, "playground-hq", true, logs); });
  afterAll(async () => { await app.close(); });

  it("rejects missing and invalid service credentials before looking up the workspace", async () => {
    const payload = { ...baseEvent, eventId: "unauthenticated" };
    const noToken = await app.inject({ method: "POST", url: intake, payload });
    expect(noToken.statusCode).toBe(401);
    expect((await submit(app, payload, "wrong-key")).statusCode).toBe(401);
    const disabledApp = await createApp({} as PrismaClient, "playground-hq", false);
    try { expect((await submit(disabledApp, payload)).statusCode).toBe(401); }
    finally { await disabledApp.close(); }
  });

  it("rejects non-JSON, malformed events, invalid UTC and self-referrals without logging payloads", async () => {
    const headers = { authorization: `Bearer ${secret}` };
    const unsupported = await app.inject({ method: "POST", url: intake, payload: "plain", headers: { ...headers, "content-type": "text/plain" } });
    expect(unsupported.statusCode).toBe(415);
    const badJson = await app.inject({ method: "POST", url: intake, payload: '{"refereeEmail":"private@example.test"', headers: { ...headers, "content-type": "application/json" } });
    expect(badJson.statusCode).toBe(400);
    for (const patch of [
      { version: 2 }, { refereeEmail: "invalid" }, { role: "owner" }, { status: "invited" },
      { occurredAt: "2026-12-12T09:00:00+01:00" }, { occurredAt: "2026-02-31T09:00:00Z" },
      { referrerId: baseEvent.refereeId }, { eventId: 123 }, { eventId: "  " }, { extra: true }
    ]) {
      const rejected = await submit(app, { ...baseEvent, eventId: "invalid", ...patch });
      expect(rejected.statusCode).toBe(400);
      expect(rejected.body).not.toContain(baseEvent.refereeEmail);
    }
    expect(logs.join("")).not.toContain("private@example.test");
    expect(logs.join("")).not.toContain(baseEvent.refereeEmail);
    expect(logs.join("")).not.toContain(secret);
  });

  it("requires CRM account credentials to read the list", async () => {
    expect((await app.inject({ method: "GET", url: list })).statusCode).toBe(401);
    const asService = await app.inject({ method: "GET", url: list, headers: { authorization: `Bearer ${secret}` } });
    expect(asService.statusCode).toBe(401);
    expect(asService.headers["cache-control"]).toBe("no-store");
  });
});

// Opt in only with a dedicated local PostgreSQL database with migrations applied.
const database = process.env.CRM_REFERRAL_TEST_DATABASE_URL;
describe.skipIf(!database)("referral intake against PostgreSQL", () => {
  const suffix = randomUUID();
  const slug = `referral-fixture-${suffix}`;
  const id = (label: string) => `${suffix}-${label}`;
  let prisma: PrismaClient;
  let app: App;
  let orgId: string;
  let otherOrgId: string;
  const tokens = new Map<string, string>();
  const founder = { ...baseEvent, refereeId: id("founder"), eventId: id("founder-signup") };
  const tester = {
    ...baseEvent, refereeId: id("tester"), refereeEmail: "tester@example.test",
    eventId: id("tester-completion"), referralId: "test-tester-link", role: "tester", status: "setup_completed"
  };

  beforeAll(async () => {
    const url = new URL(database!);
    if (url.hostname !== "127.0.0.1" || !/^\/crm_referral_fixture(?:_[a-z0-9_]+)?$/.test(url.pathname)) {
      throw new Error("Use a dedicated crm_referral_fixture PostgreSQL database on 127.0.0.1");
    }
    prisma = new PrismaClient({ datasourceUrl: database });
    ({ id: orgId } = await prisma.organization.create({ data: { slug, name: "Referral fixture" } }));
    ({ id: otherOrgId } = await prisma.organization.create({ data: { slug: `${slug}-other`, name: "Other referral fixture" } }));
    app = await createApp(prisma, slug);
    for (const [name, org, globalRole, workspaceRoleDefault] of [
      ["admin", orgId, "admin", "manager"], ["owner", orgId, "owner", "manager"], ["member", orgId, "member", "manager"],
      ["client", orgId, "admin", "client"], ["outsider", otherOrgId, "admin", "manager"]
    ] as const) {
      const user = await prisma.user.create({ data: {
        orgId: org, displayName: name, email: `${name}@example.test`, globalRole, workspaceRoleDefault
      } });
      tokens.set(name, app.jwt.sign({ userId: user.id, orgId: org, typ: "access", sessionVersion: 0 }));
    }
  }, 20000);

  afterAll(async () => {
    await app?.close();
    if (!prisma) return;
    try {
      await prisma.referralEventReceipt.deleteMany({ where: { eventId: { startsWith: suffix } } });
      const orgIds = [orgId, otherOrgId].filter(Boolean);
      await prisma.user.deleteMany({ where: { orgId: { in: orgIds } } });
      await prisma.organization.deleteMany({ where: { id: { in: orgIds } } });
    } finally {
      await prisma.$disconnect();
    }
  });

  const get = (key: string, query = "") => app.inject({
    method: "GET", url: list + query, headers: { authorization: `Bearer ${tokens.get(key)}` }
  });

  it("stores both roles, handles concurrent exact retries and keeps setup completed after a late signup", async () => {
    const attempts = await Promise.all([submit(app, founder), submit(app, founder)]);
    for (const result of attempts) {
      expect(result.statusCode).toBe(200);
      expect(result.json()).toEqual({ ok: true });
    }
    expect((await submit(app, tester)).statusCode).toBe(200);
    const lateSignup = {
      ...tester, eventId: id("tester-late-signup"), status: "signed_up",
      occurredAt: "2026-12-12T08:00:00.000Z", refereeEmail: "old-tester@example.test"
    };
    expect((await submit(app, lateSignup)).statusCode).toBe(200);
    expect((await submit(app, { ...founder, refereeEmail: "conflict@example.test" })).statusCode).toBe(409);
    const wrongAttribution = { ...founder, eventId: id("rolled-back"), referrerId: "other-referrer" };
    expect((await submit(app, wrongAttribution)).statusCode).toBe(409);
    expect(await prisma.referralEventReceipt.findUnique({ where: { eventId: wrongAttribution.eventId } })).toBeNull();

    const found = await get("admin");
    expect(found.statusCode).toBe(200);
    expect(found.headers["cache-control"]).toBe("no-store");
    expect(found.json().data.items).toEqual([
      expect.objectContaining({ refereeId: founder.refereeId, refereeEmail: founder.refereeEmail, role: "founder", status: "signed_up", occurredAt }),
      expect.objectContaining({ refereeId: tester.refereeId, refereeEmail: tester.refereeEmail, role: "tester", status: "setup_completed", occurredAt })
    ]);
    expect((await get("owner", "?role=tester&status=setup_completed")).json().data.items).toHaveLength(1);
    expect((await get("admin", "?role=tester&status=signed_up")).json().data.items).toHaveLength(0);
    expect(await prisma.referralEventReceipt.count({ where: { eventId: { startsWith: suffix } } })).toBe(3);
  });

  it("blocks non-admins, clients and admins outside the configured workspace", async () => {
    for (const name of ["member", "client", "outsider"]) {
      const response = await get(name);
      expect(response.statusCode).toBe(403);
      expect(response.body).not.toContain(founder.refereeEmail);
      expect(response.body).not.toContain(tester.refereeEmail);
    }
  });
});
