import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ScanLine, Telescope, Video } from "lucide-react";
import { accountForSession } from "@/lib/workspace/auth";
import { workspaceDatabase } from "@/lib/workspace/store";
import { signupQuestion, stages, type Question } from "@/lib/workspace/types";
import { signOut } from "./actions";
import {
  WorkspaceArrival,
  QuestionCard,
  QuestionComposer,
} from "@/components/workspace/BoardForms";
import "@/components/workspace/workspace.css";
export const metadata: Metadata = {
  title: "Your workspace",
  robots: { index: false, follow: false },
};
export default async function Workspace({
  searchParams,
}: {
  searchParams: Promise<{ question?: string; joined?: string }>;
}) {
  const account = await accountForSession();
  if (!account) redirect("/sign-in");
  const { question, joined } = await searchParams;
  const initial = question === "signup" ? signupQuestion : "";
  const db = await workspaceDatabase();
  const { rows } = await db.query<Question>(
    `SELECT id,title,stage,evidence,to_char(review_date,'YYYY-MM-DD') AS review_date,outcome,reason
    FROM pg_workspace_questions WHERE account_id=$1 ORDER BY created_at DESC,id`,
    [account.id],
  );
  return (
    <main id="main" className="ws-board pg-wrap">
      <WorkspaceArrival joined={joined} />
      <div className="ws-boardtop">
        <div>
          <div className="pg-kicker">Private workspace</div>
          <h1>{account.product}</h1>
        </div>
        <form action={signOut}>
          <button className="pg-button pg-paper">Sign out</button>
        </form>
      </div>
      <div className="ws-tools">
        <Link href="/workspace/watchlist">
          <Telescope /> Track competitors
        </Link>
        <Link href="/demo">
          <ScanLine /> Explore a simulation
        </Link>
        <Link href="/run-a-test">
          <Video /> Request a human study
        </Link>
      </div>
      <h2>Research taskboard</h2>
      <QuestionComposer initial={initial} />
      <div className="ws-columns">
        {stages.map((stage, i) => (
          <section key={stage}>
            <h2>
              <i data-stage={i} />
              {stage}
              <small>{rows.filter((q) => q.stage === stage).length}</small>
            </h2>
            {rows
              .filter((q) => q.stage === stage)
              .map((q) => (
                <QuestionCard key={q.id} question={q} />
              ))}
            {!rows.some((q) => q.stage === stage) && (
              <p className="ws-empty">
                {
                  [
                    "Add the first question you want to investigate.",
                    "Move a question here when a test begins.",
                    "Record a decision once you have enough evidence.",
                  ][i]
                }
              </p>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
