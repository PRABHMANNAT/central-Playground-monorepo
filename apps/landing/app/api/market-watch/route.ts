import { timingSafeEqual, createHash } from "node:crypto";
import { checkWatchedSources } from "@/lib/workspace/market-watch";

export const runtime = "nodejs";
export const maxDuration = 60;
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const hash = (s: string) => createHash("sha256").update(s).digest();
  if (
    !secret ||
    !timingSafeEqual(
      hash(request.headers.get("authorization") || ""),
      hash("Bearer " + secret),
    )
  )
    return Response.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  const checks = await checkWatchedSources();
  return Response.json(
    { checks },
    { headers: { "Cache-Control": "no-store" } },
  );
}
