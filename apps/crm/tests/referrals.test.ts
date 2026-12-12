import { randomUUID } from "node:crypto";
import { expect, it } from "vitest";
import Fastify from "fastify";
import jwt from "@fastify/jwt";
import { PrismaClient, type GlobalRole, type WorkspaceRoleDefault } from "@prisma/client";
import { ProjectService } from "../src/modules/projects/service.js";
import { registerReferralRoutes } from "../src/modules/workspace/referrals.js";
import { AppError } from "../src/app/errors.js";

// Explicitly opt in only against the disposable local database and paired servers.
const local = process.env.DATABASE_URL === "postgresql://pgtest@127.0.0.1:55462/postgres" &&
  process.env.PLAYGROUND_REFERRALS_ORIGIN === "http://localhost:5189" && Boolean(process.env.PLAYGROUND_REFERRALS_KEY);

it.skipIf(!local)("reads both paired signups only for authenticated project administrators", async () => {
  const app = Fastify();
  const prisma = new PrismaClient();
  try {
    await app.register(jwt, { secret: randomUUID() });
    const org = await prisma.organization.create({ data: { name: "Referral test", slug: randomUUID() } });
    const create = (globalRole: GlobalRole, workspaceRoleDefault: WorkspaceRoleDefault = "manager") =>
      prisma.user.create({ data: { orgId: org.id, globalRole, workspaceRoleDefault, displayName: "Fixture", email: randomUUID() + "@example.test" } });
    const admin = await create("admin");
    const owner = await create("owner");
    const member = await create("member");
    const client = await create("admin", "client");
    const outsider = await create("admin");
    const project = await prisma.project.create({ data: { name: "Fixture", slug: randomUUID(), orgId: org.id,
      createdBy: owner.id, status: "active", members: { create: [admin, owner, member, client].map(user => ({ userId: user.id, projectRole: user.workspaceRoleDefault })) } } });
    const env = { AUTH_MODE: "required", NODE_ENV: "test", PLAYGROUND_REFERRALS_PROJECT_ID: project.id,
      PLAYGROUND_REFERRALS_ORIGIN: process.env.PLAYGROUND_REFERRALS_ORIGIN,
      PLAYGROUND_REFERRALS_KEY: process.env.PLAYGROUND_REFERRALS_KEY };
    const context = { env, prisma, services: { projectService: new ProjectService(prisma, {} as never, {} as never) } };
    app.addHook("onRequest", async req => { req.appContext = context as typeof req.appContext; });
    app.setErrorHandler((e, _req, reply) => reply.code(e instanceof AppError ? e.statusCode : (e as { statusCode?: number }).statusCode ?? 500).send({ error: true }));
    await registerReferralRoutes(app);
    const read = (id?: string, projectId = project.id) => app.inject({
      method: "GET", url: "/projects/" + projectId + "/workspace/records/referrals",
      headers: id ? { authorization: "Bearer " + app.jwt.sign({ userId: id, orgId: org.id, typ: "access" }) } : {},
    });
    expect((await read()).statusCode).toBe(401);
    for (const user of [member, client, outsider]) expect((await read(user.id)).statusCode).toBe(403);
    expect((await read(admin.id, randomUUID())).statusCode).toBe(403);
    const response = await read(admin.id);
    expect(response.statusCode).toBe(200);
    expect(response.headers["cache-control"]).toContain("no-store");
    const rows = response.json().data.rows as {id:string;role:string;completed:boolean;referrer:string;referee:string}[];
    for (const role of ["founder", "tester"]) expect(rows.some(row => row.role === role && row.completed && row.referrer !== row.referee)).toBe(true);
    expect(new Set(rows.map(r => r.id)).size).toBe(rows.length);
    expect((await read(owner.id)).json().data.rows).toEqual(rows);
    env.PLAYGROUND_REFERRALS_KEY = randomUUID();
    expect((await read(admin.id)).statusCode).toBe(503);
    env.AUTH_MODE = "workspace";
    expect((await read(admin.id)).statusCode).toBe(403);
  } finally {
    await app.close();
    await prisma.$disconnect();
  }
}, 30000);
