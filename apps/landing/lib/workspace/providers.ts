import "server-only";
import { randomUUID } from "node:crypto";
import * as oidc from "openid-client";
import { digest, hashPassword, newToken, setSession } from "./auth";
import { connected } from "./founder-product";
import { workspaceDatabase } from "./store";

export function meetEnabled() {
  return !connected && process.env.VERCEL_ENV === "production" && Boolean(process.env.WORKSPACE_DATABASE_URL);
}

export function providerEnabled(provider: string) {
  if (connected) return false;
  if (provider === "google") return meetEnabled() ||
    Boolean(process.env.WORKSPACE_GOOGLE_CLIENT_ID && process.env.WORKSPACE_GOOGLE_CLIENT_SECRET);
  return provider === "openai" && Boolean(process.env.WORKSPACE_OPENAI_CLIENT_ID);
}

export async function identityProvider(provider: string) {
  const google = provider === "google";
  const issuer = google ? "https://accounts.google.com" : "https://auth.openai.com";
  const id = google ? process.env.WORKSPACE_GOOGLE_CLIENT_ID : process.env.WORKSPACE_OPENAI_CLIENT_ID;
  const secret = google ? process.env.WORKSPACE_GOOGLE_CLIENT_SECRET : process.env.WORKSPACE_OPENAI_CLIENT_SECRET;
  const config = await oidc.discovery(new URL(issuer), id!, secret || { token_endpoint_auth_method: "none" });
  oidc.enableNonRepudiationChecks(config);
  return config;
}

export function flowCookie(provider: string) {
  return (process.env.VERCEL ? "__Host-" : "") + "pg_login_" + provider;
}

export async function openProviderWorkspace(subject: string, email: string, join: boolean) {
  const db = await workspaceDatabase();
  const token = newToken();
  // An email match alone never grants access to a password account.
  if (join) {
    await db.query(
      `INSERT INTO pg_workspace_accounts(id,email,product,password_hash,provider_subject)
       VALUES($1,$2,'My workspace',$3,$4) ON CONFLICT DO NOTHING`,
      [randomUUID(), email, await hashPassword(newToken()), subject],
    );
  }
  const result = await db.query(
    `INSERT INTO pg_workspace_sessions(token_hash,account_id,expires_at)
     SELECT $1,id,now()+interval '14 days' FROM pg_workspace_accounts
     WHERE provider_subject=$2 RETURNING account_id`,
    [digest(token), subject],
  );
  if (!result.rows.length) return false;
  await setSession(token);
  return true;
}
