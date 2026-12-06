import "server-only";
import { load } from "cheerio";
import { workspaceDatabase } from "./store";

export const marketSources = [
  { key: "teal", name: "Teal", url: "https://www.tealhq.com/pricing" },
  {
    key: "kickresume",
    name: "Kickresume",
    url: "https://www.kickresume.com/en/pricing/",
  },
  { key: "linear", name: "Linear", url: "https://linear.app/pricing" },
  { key: "lyssna", name: "Lyssna", url: "https://www.lyssna.com/pricing/" },
];
export type MarketSource = (typeof marketSources)[number];

export function extractPriceLines(html: string): string[] {
  const $ = load(html);
  $(
    "script,style,template,noscript,footer,nav,svg,[hidden],[aria-hidden=true]",
  ).remove();
  const prices = new Set<string>();
  const money = /(?:[$€£]\s*\d|\d\s*(?:USD|EUR|GBP)\b)/i;
  const root = $("main").length ? $("main") : $("body");
  root.find("p,h1,h2,h3,h4,div,span,li,strong,td").each((_, el) => {
    const element = $(el);
    const line = element.text().replace(/\s+/g, " ").trim();
    if (line.length > 120 || !money.test(line)) return;
    if (
      element
        .children()
        .toArray()
        .some((child) => money.test($(child).text()))
    )
      return;
    const context = element.parent().text().replace(/\s+/g, " ").trim();
    prices.add(context.length < 100 && context.includes(line) ? context : line);
  });
  return [...prices].sort().slice(0, 30);
}

export async function checkSource(source: MarketSource) {
  const db = await workspaceDatabase();
  // A short lease prevents duplicate scans across signups, clicks and cron workers.
  const claim = await db.query(
    `INSERT INTO pg_workspace_price_checks(source_key,next_check,last_attempt)
    VALUES($1,now()+interval '1 minute',now())
    ON CONFLICT(source_key) DO UPDATE SET next_check=excluded.next_check,last_attempt=excluded.last_attempt
    WHERE pg_workspace_price_checks.next_check <= now() RETURNING source_key`,
    [source.key],
  );
  if (!claim.rows.length) return "cached";
  try {
    const response = await fetch(source.url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
      headers: { Accept: "text/html" },
    });
    if (
      !response.ok ||
      !response.headers.get("content-type")?.includes("text/html") ||
      !response.body
    )
      throw new Error("source unavailable");
    const reader = response.body.getReader(),
      decoder = new TextDecoder();
    let html = "",
      size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 3_000_000) {
        await reader.cancel();
        throw new Error("source too large");
      }
      html += decoder.decode(value, { stream: true });
    }
    const lines = extractPriceLines(html + decoder.decode());
    if (!lines.length) throw new Error("no public price text");
    // Store a new edition only when the observed price text changes.
    await db.query(
      `WITH captured AS (
      INSERT INTO pg_workspace_price_editions(source_key,price_text)
      SELECT $1,$2 WHERE (SELECT price_text FROM pg_workspace_price_editions WHERE source_key=$1 ORDER BY id DESC LIMIT 1) IS DISTINCT FROM $2)
      UPDATE pg_workspace_price_checks SET last_success=now(),failure='',next_check=now()+interval '1 day' WHERE source_key=$1`,
      [source.key, lines.join("\n")],
    );
    return "checked";
  } catch {
    await db.query(
      `UPDATE pg_workspace_price_checks SET failure='Could not read public prices. Your previous observation is preserved.',
      next_check=now()+interval '15 minutes' WHERE source_key=$1`,
      [source.key],
    );
    return "failed";
  }
}

export async function checkWatchedSources() {
  const db = await workspaceDatabase();
  const { rows } = await db.query<{ source_key: string }>(
    "SELECT DISTINCT source_key FROM pg_workspace_watches",
  );
  const sources = marketSources.filter((source) =>
    rows.some((row) => row.source_key === source.key),
  );
  return Promise.all(
    sources.map(async (source) => ({
      source: source.key,
      result: await checkSource(source),
    })),
  );
}
