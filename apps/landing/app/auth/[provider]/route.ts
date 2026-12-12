import { digest } from "@/lib/workspace/auth";
import { NextRequest, NextResponse } from "next/server";
import * as oidc from "openid-client";
import { flowCookie, meetEnabled, identityProvider, providerEnabled } from "@/lib/workspace/providers";

export async function GET(request: NextRequest, context: RouteContext<"/auth/[provider]">) {
  const { provider } = await context.params;
  if (!providerEnabled(provider)) return new NextResponse(null, { status: 404 });
  const cookieName = flowCookie(provider);
  const { origin, searchParams } = request.nextUrl;
  const join = searchParams.get("mode") === "join";
  const demo = searchParams.get("question") === "signup";
  const failure = new URL(join ? "/join" : "/sign-in", origin);
  failure.searchParams.set("providerError", "failed");
  if (demo) failure.searchParams.set("question", "signup");
  try {
    const verifier = oidc.randomPKCECodeVerifier();
    const state = oidc.randomState();
    const nonce = oidc.randomNonce();
    const url = provider === "google" && meetEnabled()
      ? new URL("https://meet.tryplayground.net/api/auth/google/workspace?challenge=" + digest(verifier))
      : oidc.buildAuthorizationUrl(await identityProvider(provider), {
      redirect_uri: origin + "/auth/" + provider + "/callback",
      response_type: "code",
      scope: "openid email",
      code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
      code_challenge_method: "S256",
      state, nonce,
    });
    const response = NextResponse.redirect(url, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(cookieName, JSON.stringify({ verifier, state, nonce, join, demo }), {
      httpOnly: true, secure: origin.startsWith("https:"), sameSite: "lax", path: "/", maxAge: 600,
    });
    return response;
  } catch {
    return NextResponse.redirect(failure);
  }
}
