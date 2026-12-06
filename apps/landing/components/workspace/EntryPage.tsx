import Link from "next/link";
import { redirect } from "next/navigation";
import { ScanLine, Telescope, Video } from "lucide-react";
import { founderStart, localFounderMode, productLogin } from "@/lib/workspace/founder-product";
import { accountForSession } from "@/lib/workspace/auth";
import { AccountForm } from "./AccountForm";
import "./workspace.css";

export async function EntryPage({
  join,
  fromDemo,
}: {
  join: boolean;
  fromDemo: boolean;
}) {
  const login = productLogin(join, fromDemo);
  if (login) redirect(login);
  if (await accountForSession())
    redirect(localFounderMode && founderStart ? founderStart : fromDemo ? "/workspace?question=signup" : "/workspace");
  return (
    <main id="main" className="ws-entry pg-wrap">
      <div className="ws-entry-copy">
        <div className="pg-kicker">Founder workspace</div>
        <h1>{join ? "Join workspace" : "Welcome back."}</h1>
        <p>
          {join
            ? "Give your next product decision a place to live. Start with your product name and the question you want to answer."
            : "Sign in to return to your research questions, evidence and decisions."}
        </p>
        <div className="ws-methods">
          <span>
            <Telescope /> Market research
          </span>
          <span>
            <ScanLine /> Product testing
          </span>
          <span>
            <Video /> Customer interviews
          </span>
        </div>
      </div>
      <div className="ws-entry-card">
        <h2>{join ? "Create your workspace" : "Sign in to Playground"}</h2>
        <AccountForm join={join} fromDemo={fromDemo} />
        <p className="ws-switch">
          {join ? "Already have a workspace?" : "New to Playground?"}{" "}
          <Link
            href={
              (join ? "/sign-in" : "/join") +
              (fromDemo ? "?question=signup" : "")
            }
          >
            {join ? "Sign in" : "Create a workspace"}
          </Link>
        </p>
        {join && (
          <p className="ws-policies">
            Read the <Link href="/terms">terms</Link> and{" "}
            <Link href="/privacy">privacy notice</Link>.
          </p>
        )}
      </div>
    </main>
  );
}
