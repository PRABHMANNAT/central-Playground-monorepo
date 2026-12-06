"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { accountForSession } from "@/lib/workspace/auth";
import { marketSources, checkSource } from "@/lib/workspace/market-watch";
import { workspaceDatabase } from "@/lib/workspace/store";

export async function updateWatchlist(form: FormData) {
  const account = await accountForSession();
  if (!account) redirect("/sign-in");
  const source = marketSources.find(
    (source) => source.key === form.get("source"),
  );
  if (!source) return;
  const db = await workspaceDatabase(),
    action = form.get("action");
  if (action === "stop") {
    await db.query(
      "DELETE FROM pg_workspace_watches WHERE account_id=$1 AND source_key=$2",
      [account.id, source.key],
    );
  } else if (action === "watch" || action === "check") {
    if (action === "watch")
      await db.query(
        "INSERT INTO pg_workspace_watches(account_id,source_key) VALUES($1,$2) ON CONFLICT DO NOTHING",
        [account.id, source.key],
      );
    const watch = await db.query(
      "SELECT 1 FROM pg_workspace_watches WHERE account_id=$1 AND source_key=$2",
      [account.id, source.key],
    );
    if (watch.rows.length) await checkSource(source);
  }
  revalidatePath("/workspace/watchlist");
}
