import { accountForSession, revokeSession } from "@/lib/workspace/auth";
import { localFounderMode } from "@/lib/workspace/founder-product";
import { workspaceDatabase } from "@/lib/workspace/store";

const json = (value: unknown, status = 200) => Response.json(value, {
  status, headers: { "Cache-Control": "private, no-store" },
});

export async function GET() {
  if (!localFounderMode) return json(null, 404);
  const account = await accountForSession();
  if (!account) return json(null, 401);
  const db = await workspaceDatabase();
  const summary = await db.query(
    "SELECT a.referral_code AS code, count(*) FILTER (WHERE b.role='founder')::int AS founder, count(*) FILTER (WHERE b.role='tester')::int AS tester FROM pg_workspace_accounts a LEFT JOIN pg_workspace_referrals r ON r.referrer=a.id LEFT JOIN pg_workspace_accounts b ON b.id=r.referee WHERE a.id=$1 GROUP BY a.referral_code", [account.id]);
  const referrals = summary.rows[0];
  if (account.role === "tester") {
    const profile = await db.query("SELECT data FROM pg_workspace_tester_details WHERE account_id=$1", [account.id]);
    return json({ referrals, id: account.id, role: account.role, tester: profile.rows[0]?.data ?? null });
  }
  const profile = await db.query<{ data: Record<string, unknown>; completed: boolean }>(
    "SELECT data, completed FROM pg_workspace_founder_context WHERE account_id=$1", [account.id],
  );
  const first = await db.query<{ title: string }>(
    "SELECT title FROM pg_workspace_questions WHERE account_id=$1 ORDER BY created_at, id LIMIT 1", [account.id],
  );
  return json({ ...account, referrals, question: first.rows[0]?.title ?? "", context: profile.rows[0] ?? null });
}

export async function POST(request: Request) {
  if (!localFounderMode) return json(null, 404);
  if (request.headers.has("origin") || !request.headers.get("content-type")?.startsWith("application/json")) return json(null, 403);
  const account = await accountForSession();
  if (!account) return json(null, 401);
  const raw = await request.text();
  if (raw.length > 20000) return json(null, 413);
  const value = await Promise.resolve().then(() => JSON.parse(raw)).catch(() => null);
  const data = value?.data;
  if (account.role === "tester") {
    const fields = ["name", "country", "timezone", "interests"];
    if (!data || !fields.every(key => typeof data[key] === "string" && data[key].trim() && data[key].length <= 300)
      || Object.keys(data).some(key => !fields.includes(key))) return json(null, 400);
    await (await workspaceDatabase()).query(
      "INSERT INTO pg_workspace_tester_details(account_id,data) VALUES ($1,$2::jsonb) ON CONFLICT(account_id) DO UPDATE SET data=excluded.data",
      [account.id, JSON.stringify(data)],
    );
    return json({ saved: true });
  }
  if (typeof value?.completed !== "boolean" || !data || typeof data !== "object" || Array.isArray(data)
    || !Array.isArray(data.connections) || !data.connections.every((item: unknown) => typeof item === "string")
    || !Object.entries(data).every(([key, field]) => key === "connections" || typeof field === "string")
    || (value.completed && (!data.founderName?.trim() || !data.startupName?.trim() || !data.description?.trim()))) return json(null, 400);
  const db = await workspaceDatabase();
  await db.query(
    `INSERT INTO pg_workspace_founder_context(account_id,data,completed) VALUES ($1,$2::jsonb,$3::boolean)
     ON CONFLICT(account_id) DO UPDATE SET data=excluded.data,completed=excluded.completed`,
    [account.id, JSON.stringify(data), String(value.completed)],
  );
  return json({ saved: true });
}

export async function DELETE(request: Request) {
  if (!localFounderMode) return json(null, 404);
  if (request.headers.has("origin")) return json(null, 403);
  await revokeSession();
  return json({ signedOut: true });
}
