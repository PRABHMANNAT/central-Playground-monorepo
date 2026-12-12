import { timingSafeEqual } from "node:crypto"
import { database } from "@/lib/sherlock-beta/db"
import { localLanding } from "@/lib/sherlock-beta/local-founder"

export async function GET(request: Request) {
  const key = process.env.PLAYGROUND_REFERRALS_KEY
  if (!key || key.length < 32) return new Response(null, { status: 404 })
  const expected = Buffer.from("Bearer " + key)
  const supplied = Buffer.from(request.headers.get("authorization") || "")
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return new Response(null, { status: 401 })
  const page = Number(new URL(request.url).searchParams.get("page") || 0)
  if (!Number.isSafeInteger(page) || page < 0 || page > 100000) return new Response(null, { status: 400 })
  if (localLanding) {
    const result = await fetch(localLanding + "/api/local-referrals?page=" + page, {
      headers: { Authorization: "Bearer " + key }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6000),
    })
    if (!result.ok) return new Response(null, { status: 503 })
    return Response.json(await result.json(), { headers: { "Cache-Control": "private, no-store" } })
  }
  const { data, error } = await database().rpc("playground_referral_report", { page_index: page })
  return error ? new Response(null, { status: 503 }) : Response.json(data, { headers: { "Cache-Control": "private, no-store" } })
}
