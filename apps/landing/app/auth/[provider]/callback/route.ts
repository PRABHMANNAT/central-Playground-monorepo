import { workspaceDatabase } from "@/lib/workspace/store";
import { digest } from "@/lib/workspace/auth";
import { NextRequest, NextResponse } from "next/server";
import * as oidc from "openid-client";
import { flowCookie, meetEnabled, identityProvider, providerEnabled, openProviderWorkspace } from "@/lib/workspace/providers";

export async function GET(request: NextRequest, context: RouteContext<"/auth/[provider]/callback">) {
  const { provider } = await context.params;
  if (!providerEnabled(provider)) return new NextResponse(null, { status: 404 });
  const cookieName = flowCookie(provider);
  const destination = new URL("/sign-in?providerError=failed", request.url);
  function finish() {
    const response = NextResponse.redirect(destination, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(cookieName, "", { path: "/", secure: destination.protocol === "https:", maxAge: 0 });
    return response;
  }

  const cookie = request.cookies.get(cookieName)?.value;
  if (!cookie) return finish();
  try {
    const { state, nonce, verifier, join, demo } = JSON.parse(cookie);
    if (join) destination.pathname = "/join";
    if (demo) destination.searchParams.set("question", "signup");
    const code = request.nextUrl.searchParams.get("code");
    if (!state || !nonce || !verifier || !code) return finish();
    let identity;
    if (provider === "google" && meetEnabled()) {
      const db = await workspaceDatabase();
      const result = await db.query<{ subject: string; email: string }>(
        `DELETE FROM pg_workspace_google_codes
         WHERE code_hash=$1 AND challenge=$2 AND expires_at>now() RETURNING subject,email`,
        [digest(code), digest(verifier)],
      );
      identity = result.rows[0];
    } else {
      if (request.nextUrl.searchParams.get("state") !== state) return finish();
      const tokens = await oidc.authorizationCodeGrant(await identityProvider(provider), new URL(request.url), {
        expectedState: state, expectedNonce: nonce, pkceCodeVerifier: verifier,
      });
      const claims = tokens.claims();
      if (!claims?.sub || claims.email_verified !== true || typeof claims.email !== "string") return finish();
      const subject = provider === "openai" ? process.env.WORKSPACE_OPENAI_CLIENT_ID + ":" + claims.sub : claims.sub;
      identity = { subject, email: claims.email };
    }
    if (!identity) return finish();
    if (!await openProviderWorkspace(provider + ":" + identity.subject, identity.email.toLowerCase(), join === true)) {
      destination.searchParams.set("providerError", "account");
      return finish();
    }
    destination.pathname = "/workspace";
    destination.searchParams.delete("providerError");
  } catch {
    // Never expose provider errors, authorization codes or token details.
    destination.searchParams.set("providerError", "failed");
  }
  return finish();
}
