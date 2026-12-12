import { redirect } from "next/navigation";

export default async function LegacyDemo({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.set(key, value);
    else value?.forEach(item => query.append(key, item));
  }
  redirect("/product" + (query.size ? "?" + query : "") + "#walkthrough");
}
