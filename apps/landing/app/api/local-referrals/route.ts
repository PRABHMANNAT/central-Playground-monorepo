import { timingSafeEqual } from "node:crypto";
import { localFounderMode } from "@/lib/workspace/founder-product";
import { workspaceDatabase } from "@/lib/workspace/store";

export async function GET(request: Request) {
  const key = process.env.PLAYGROUND_REFERRALS_KEY;
  if (!localFounderMode || !key || key.length < 32) return new Response(null, { status: 404 });
  const token = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + key);
  if (token.length !== expected.length || !timingSafeEqual(expected, token)) return new Response(null, { status: 401 });
  const page = Number(new URL(request.url).searchParams.get("page") || 0);
  if (!Number.isSafeInteger(page) || page < 0 || page > 100000) return new Response(null, { status: 400 });
  const result = await (await workspaceDatabase()).query(
    `SELECT r.referee AS id, a.email AS referrer, b.email AS referee, b.role,
       r.signed_up_at AS "signedUpAt", coalesce(c.completed, t.account_id IS NOT NULL) AS completed
     FROM pg_workspace_referrals r
     JOIN pg_workspace_accounts a ON a.id=r.referrer
     JOIN pg_workspace_accounts b ON b.id=r.referee
     LEFT JOIN pg_workspace_founder_context c ON c.account_id=b.id
     LEFT JOIN pg_workspace_tester_details t ON t.account_id=b.id
     ORDER BY r.signed_up_at DESC, r.referee LIMIT 51 OFFSET $1`, [page * 50],
  );
  return Response.json(result.rows, { headers: { "Cache-Control": "private, no-store" } });
}
