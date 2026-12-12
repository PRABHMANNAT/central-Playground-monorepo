import "server-only";
import { join } from "node:path";
import { mkdir } from "node:fs/promises";
import type { QueryResultRow } from "pg";

type Database = {
  query<T extends QueryResultRow>(
    sql: string,
    values?: (string | number | null)[],
  ): Promise<{ rows: T[] }>;
};
declare global {
  var playgroundWorkspaceDatabase: Promise<Database> | undefined;
}

const schema = `
CREATE TABLE IF NOT EXISTS pg_workspace_accounts (
  id uuid PRIMARY KEY, email text UNIQUE NOT NULL, product text NOT NULL, password_hash text NOT NULL
);
ALTER TABLE pg_workspace_accounts ADD COLUMN IF NOT EXISTS provider_subject text;
CREATE UNIQUE INDEX IF NOT EXISTS pg_workspace_provider_subject ON pg_workspace_accounts(provider_subject);
ALTER TABLE pg_workspace_accounts ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'founder' CHECK (role IN ('founder','tester'));
ALTER TABLE pg_workspace_accounts ADD COLUMN IF NOT EXISTS referral_code uuid NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX IF NOT EXISTS pg_workspace_referral_code ON pg_workspace_accounts(referral_code);
CREATE TABLE IF NOT EXISTS pg_workspace_referrals (
  referee uuid PRIMARY KEY REFERENCES pg_workspace_accounts ON DELETE CASCADE,
  referrer uuid NOT NULL REFERENCES pg_workspace_accounts ON DELETE CASCADE,
  signed_up_at timestamptz NOT NULL DEFAULT now(),
  CHECK (referee <> referrer)
);
CREATE INDEX IF NOT EXISTS pg_workspace_referrer ON pg_workspace_referrals(referrer);
CREATE TABLE IF NOT EXISTS pg_workspace_tester_details (
  account_id uuid PRIMARY KEY REFERENCES pg_workspace_accounts(id) ON DELETE CASCADE,
  data jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS pg_workspace_sessions (
  token_hash text PRIMARY KEY, account_id uuid NOT NULL REFERENCES pg_workspace_accounts(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS pg_workspace_founder_context (
  account_id uuid PRIMARY KEY REFERENCES pg_workspace_accounts(id) ON DELETE CASCADE,
  data jsonb NOT NULL, completed boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS pg_workspace_questions (
  id uuid PRIMARY KEY, account_id uuid NOT NULL REFERENCES pg_workspace_accounts(id) ON DELETE CASCADE,
  title text NOT NULL, stage text NOT NULL DEFAULT 'To investigate', evidence text NOT NULL DEFAULT '',
  review_date date, outcome text NOT NULL DEFAULT '', reason text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pg_workspace_questions_owner ON pg_workspace_questions(account_id, created_at);
CREATE TABLE IF NOT EXISTS pg_workspace_watches (
  account_id uuid NOT NULL REFERENCES pg_workspace_accounts(id) ON DELETE CASCADE,
  source_key text NOT NULL, PRIMARY KEY(account_id,source_key)
);
CREATE TABLE IF NOT EXISTS pg_workspace_price_checks (
  source_key text PRIMARY KEY, next_check timestamptz NOT NULL, last_attempt timestamptz NOT NULL,
  last_success timestamptz, failure text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS pg_workspace_price_editions (
  id bigserial PRIMARY KEY, source_key text NOT NULL, captured_at timestamptz NOT NULL DEFAULT now(), price_text text NOT NULL
);
CREATE INDEX IF NOT EXISTS pg_workspace_price_history ON pg_workspace_price_editions(source_key,id DESC);
CREATE TABLE IF NOT EXISTS pg_workspace_attempts (
  key_hash text PRIMARY KEY, attempts integer NOT NULL, reset_at timestamptz NOT NULL
);`;

async function connect(): Promise<Database> {
  if (process.env.WORKSPACE_DATABASE_URL) {
    const { Pool } = await import("pg");
    const pool = new Pool({
      connectionString: process.env.WORKSPACE_DATABASE_URL,
      max: 4,
      connectionTimeoutMillis: 8000,
    });
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(1928063211)");
      await client.query(schema);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    return pool;
  }
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME)
    throw new Error("Workspace storage is unavailable");
  const directory =
    process.env.WORKSPACE_DATA_DIR || join(process.cwd(), ".workspace-data");
  await mkdir(directory, { recursive: true });
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite(directory);
  await db.exec(schema);
  return db;
}

export function workspaceDatabase(): Promise<Database> {
  if (!globalThis.playgroundWorkspaceDatabase) {
    globalThis.playgroundWorkspaceDatabase = connect().catch((error) => {
      globalThis.playgroundWorkspaceDatabase = undefined;
      throw error;
    });
  }
  return globalThis.playgroundWorkspaceDatabase;
}
