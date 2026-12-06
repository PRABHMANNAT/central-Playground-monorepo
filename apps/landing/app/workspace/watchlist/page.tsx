import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, Plus } from "lucide-react";
import { accountForSession } from "@/lib/workspace/auth";
import { marketSources } from "@/lib/workspace/market-watch";
import { workspaceDatabase } from "@/lib/workspace/store";
import { updateWatchlist } from "./actions";
import "@/components/workspace/workspace.css";

export const metadata: Metadata = {
  title: "Competitor watchlist",
  robots: { index: false, follow: false },
};
type Watch = {
  source_key: string;
  last_success: Date | string | null;
  failure: string | null;
  current_text: string | null;
  previous_text: string | null;
  observed_at: Date | string | null;
};
const date = (value: Date | string) =>
  new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeZone: "UTC",
  });
export default async function Watchlist() {
  const account = await accountForSession();
  if (!account) redirect("/sign-in");
  const db = await workspaceDatabase();
  const { rows } = await db.query<Watch>(
    `SELECT w.source_key,c.last_success,c.failure,
    (SELECT price_text FROM pg_workspace_price_editions e WHERE e.source_key=w.source_key ORDER BY id DESC LIMIT 1) AS current_text,
    (SELECT price_text FROM pg_workspace_price_editions e WHERE e.source_key=w.source_key ORDER BY id DESC OFFSET 1 LIMIT 1) AS previous_text,
    (SELECT captured_at FROM pg_workspace_price_editions e WHERE e.source_key=w.source_key ORDER BY id DESC LIMIT 1) AS observed_at
    FROM pg_workspace_watches w LEFT JOIN pg_workspace_price_checks c ON c.source_key=w.source_key WHERE w.account_id=$1`,
    [account.id],
  );
  return (
    <main id="main" className="ws-board pg-wrap">
      <Link href="/workspace" className="ws-back">
        ← Research taskboard
      </Link>
      <div className="pg-kicker">{account.product}</div>
      <h1>Competitor watchlist</h1>
      <p className="ws-watch-intro">
        Follow published prices from the available sources. Compare the latest
        observation with the previous edition and open the original page to
        check the context.
      </p>
      <div className="ws-watchlist">
        {marketSources.map((source) => {
          const watch = rows.find((row) => row.source_key === source.key);
          const current = watch?.current_text?.split("\n") ?? [],
            previous = watch?.previous_text?.split("\n") ?? [];
          const added = current.filter((line) => !previous.includes(line)),
            removed = previous.filter((line) => !current.includes(line));
          return (
            <article className="ws-card" key={source.key}>
              <h2>{source.name}</h2>
              <a className="ws-source" href={source.url}>
                Published pricing <ExternalLink size={14} />
              </a>
              {watch && (
                <div className="ws-observation">
                  {watch.failure && <p role="status">{watch.failure}</p>}
                  {watch.last_success && (
                    <p>Last checked {date(watch.last_success)} UTC</p>
                  )}
                  {current.length > 0 && (
                    <details>
                      <summary>
                        {previous.length
                          ? "Compare price text"
                          : "Read baseline price text"}
                      </summary>
                      {previous.length > 0 && (
                        <p>
                          Edition captured{" "}
                          {watch.observed_at && date(watch.observed_at)} UTC
                        </p>
                      )}
                      {added.map((line) => (
                        <p key={line}>
                          {previous.length ? "Added · " : ""}
                          {line}
                        </p>
                      ))}
                      {removed.map((line) => (
                        <p key={line}>Removed · {line}</p>
                      ))}
                    </details>
                  )}
                </div>
              )}
              <form action={updateWatchlist}>
                <input type="hidden" name="source" value={source.key} />
                {watch ? (
                  <>
                    <button
                      className="pg-button pg-paper"
                      name="action"
                      value="check"
                    >
                      Check when due
                    </button>
                    <button className="ws-stop" name="action" value="stop">
                      Stop watching
                    </button>
                  </>
                ) : (
                  <button
                    className="pg-button pg-ink"
                    name="action"
                    value="watch"
                  >
                    <Plus size={15} /> Watch pricing
                  </button>
                )}
              </form>
            </article>
          );
        })}
      </div>
    </main>
  );
}
