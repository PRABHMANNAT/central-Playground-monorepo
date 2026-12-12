"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  requireBoardFounder,
  allowAttempt,
  digest,
  hashPassword,
  newToken,
  revokeSession,
  setSession,
  verifyPassword,
} from "@/lib/workspace/auth";
import { localStart, localFounderMode } from "@/lib/workspace/founder-product";
import { workspaceDatabase } from "@/lib/workspace/store";
import { outcomes, stages, type FormReply } from "@/lib/workspace/types";

const field = (form: FormData, key: string) =>
  String(form.get(key) ?? "").trim();
const unavailable = {
  error: "The workspace is temporarily unavailable. Please try again shortly.",
};

export async function authenticate(
  mode: "join" | "sign-in",
  previous: FormReply,
  form: FormData,
): Promise<FormReply> {
  const email = field(form, "email").toLowerCase(),
    password = String(form.get("password") || "");
  const role = localFounderMode && field(form, "role") === "tester" ? "tester" : "founder";
  const product = localFounderMode ? "" : field(form, "product"),
    question = field(form, "question");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return { error: "Enter a valid email address." };
  if (password.length > 200 || password.length < (mode === "join" ? 12 : 1))
    return {
      error:
        mode === "join"
          ? "Use a password between 12 and 200 characters."
          : "Check the email and password.",
    };
  if (
    mode === "join" &&
    ((!localFounderMode && !product) || product.length > 100 || question.length > 300)
  )
    return {
      error:
        "Enter a product name up to 100 characters and a question up to 300.",
    };
  try {
    const db = await workspaceDatabase();
    const requestHeaders = await headers();
    const client = process.env.VERCEL
      ? requestHeaders.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
      : "local";
    if (
      !(await allowAttempt("account:" + mode + ":" + email, 12)) ||
      !(await allowAttempt("client:" + mode + ":" + (client || "unknown"), 80))
    )
      return { error: "Too many attempts. Please try again in 15 minutes." };
    const token = newToken();
    if (mode === "join") {
      const id = randomUUID(),
        encoded = await hashPassword(password);
      const result = await db.query(
        `WITH account AS (
        INSERT INTO pg_workspace_accounts(id,email,product,password_hash,role) VALUES($1,$2,$3,$4,$8)
        ON CONFLICT(email) DO NOTHING RETURNING id
      ), referral AS (
        INSERT INTO pg_workspace_referrals(referee,referrer)
        SELECT a.id,r.id FROM account a JOIN pg_workspace_accounts r ON r.referral_code::text=$9
        WHERE r.id<>a.id ON CONFLICT(referee) DO NOTHING
      ), starter AS (
        INSERT INTO pg_workspace_questions(id,account_id,title) SELECT $5,id,$6 FROM account WHERE $6 <> ''
      ) INSERT INTO pg_workspace_sessions(token_hash,account_id,expires_at)
        SELECT $7,id,now()+interval '14 days' FROM account RETURNING account_id`,
        [id, email, product, encoded, randomUUID(), question, digest(token), role, localFounderMode ? field(form, "ref") : ""],
      );
      if (!result.rows.length)
        return {
          error:
            "A workspace could not be created with these details. If you have an account, sign in.",
        };
    } else {
      const account = (
        await db.query<{ id: string; password_hash: string }>(
          "SELECT id,password_hash FROM pg_workspace_accounts WHERE email=$1",
          [email],
        )
      ).rows[0];
      if (!(await verifyPassword(password, account?.password_hash)))
        return { error: "Check the email and password." };
      await db.query(
        "INSERT INTO pg_workspace_sessions(token_hash,account_id,expires_at) VALUES($1,$2,now()+interval '14 days')",
        [digest(token), account.id],
      );
    }
    await setSession(token);
  } catch {
    return unavailable;
  }
  const start = localStart(form.get("fromDemo") === "yes", field(form, "next"));
  if (start) redirect(start);
  if (mode === "join")
    redirect(
      question ? "/workspace?joined=with-question" : "/workspace?joined=new",
    );
  redirect(
    form.get("fromDemo") === "yes"
      ? "/workspace?question=signup"
      : "/workspace",
  );
}

export async function signOut() {
  await revokeSession();
  redirect("/sign-in");
}

export async function addQuestion(
  previous: FormReply,
  form: FormData,
): Promise<FormReply> {
  const account = await requireBoardFounder();
  const title = field(form, "title");
  if (!title || title.length > 300)
    return { error: "Write a question of up to 300 characters." };
  const db = await workspaceDatabase();
  const result = await db.query<{ first: boolean }>(
    `INSERT INTO pg_workspace_questions(id,account_id,title)
    VALUES($1,$2,$3) RETURNING NOT EXISTS (SELECT 1 FROM pg_workspace_questions WHERE account_id=$2) AS first`,
    [randomUUID(), account.id, title],
  );
  revalidatePath("/workspace");
  return { saved: true, first: result.rows[0].first };
}

export async function editQuestion(
  id: string,
  previous: FormReply,
  form: FormData,
): Promise<FormReply> {
  const account = await requireBoardFounder();
  const stage = field(form, "stage"),
    evidence = field(form, "evidence"),
    review = field(form, "review"),
    outcome = field(form, "outcome"),
    reason = field(form, "reason");
  if (
    !stages.some((s) => s === stage) ||
    (outcome && !outcomes.some((o) => o === outcome)) ||
    evidence.length > 1000 ||
    reason.length > 1000
  )
    return { error: "Check the status and keep notes under 1,000 characters." };
  if (stage === "Decided" && (!outcome || !reason))
    return {
      error:
        "Choose an outcome and record your reasoning before marking this decided.",
    };
  if (
    review &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(review) ||
      !Number.isFinite(Date.parse(review)) ||
      new Date(review).toISOString().slice(0, 10) !== review)
  )
    return { error: "Choose a valid review date." };
  const db = await workspaceDatabase();
  const result = await db.query(
    `UPDATE pg_workspace_questions SET stage=$1,evidence=$2,review_date=$3,outcome=$4,reason=$5
    WHERE id=$6 AND account_id=$7 RETURNING id`,
    [stage, evidence, review || null, outcome, reason, id, account.id],
  );
  if (!result.rows.length) return { error: "This question is unavailable." };
  revalidatePath("/workspace");
  return { saved: true };
}
