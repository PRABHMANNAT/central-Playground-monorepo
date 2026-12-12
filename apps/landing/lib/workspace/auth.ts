import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { localStart } from "./founder-product";
import { workspaceDatabase } from "./store";

export const sessionCookie = "pg_session";
export const sessionAge = 60 * 60 * 24 * 14;
export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export const newToken = () => randomBytes(32).toString("hex");
const derive = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) => {
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 },
      (error, key) => (error ? reject(error) : resolve(key)),
    );
  });
export async function hashPassword(password: string) {
  const salt = newToken();
  return salt + "." + (await derive(password, salt)).toString("hex");
}
export async function verifyPassword(password: string, encoded?: string) {
  const [salt, hash] = encoded
    ? encoded.split(".")
    : ["missing-account", "0".repeat(128)];
  return (
    timingSafeEqual(await derive(password, salt), Buffer.from(hash, "hex")) &&
    Boolean(encoded)
  );
}
export async function setSession(token: string) {
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    secure:
      Boolean(process.env.VERCEL) ||
      process.env.WORKSPACE_SECURE_COOKIES === "true",
    sameSite: "lax",
    path: "/",
    maxAge: sessionAge,
  });
}
export async function revokeSession() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) await (await workspaceDatabase()).query(
    "DELETE FROM pg_workspace_sessions WHERE token_hash=$1", [digest(token)],
  );
  jar.delete(sessionCookie);
}
export async function accountForSession() {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const db = await workspaceDatabase();
  const result = await db.query<{ id: string; product: string; role: "founder" | "tester" }>(
    `SELECT a.id, a.product, a.role FROM pg_workspace_sessions s
    JOIN pg_workspace_accounts a ON a.id=s.account_id WHERE s.token_hash=$1 AND s.expires_at>now()`,
    [digest(token)],
  );
  return result.rows[0] ?? null;
}
export async function requireBoardFounder() {
  const account = await accountForSession();
  if (!account) redirect("/sign-in");
  if (account.role !== "founder") redirect(localStart(false) ?? "/sign-in");
  return account;
}
export async function allowAttempt(key: string, limit: number) {
  const db = await workspaceDatabase();
  const result = await db.query<{ attempts: number }>(
    `INSERT INTO pg_workspace_attempts(key_hash,attempts,reset_at)
    VALUES($1,1,now()+interval '15 minutes')
    ON CONFLICT(key_hash) DO UPDATE SET
    attempts=CASE WHEN pg_workspace_attempts.reset_at<=now() THEN 1 ELSE pg_workspace_attempts.attempts+1 END,
    reset_at=CASE WHEN pg_workspace_attempts.reset_at<=now() THEN excluded.reset_at ELSE pg_workspace_attempts.reset_at END
    RETURNING attempts`,
    [digest(key)],
  );
  return result.rows[0].attempts <= limit;
}
