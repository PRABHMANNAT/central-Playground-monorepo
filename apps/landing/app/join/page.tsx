import type { Metadata } from "next";
import { EntryPage } from "@/components/workspace/EntryPage";
export const metadata: Metadata = {
  title: "Join workspace",
  robots: { index: false, follow: false },
};
export default async function Join({
  searchParams,
}: {
  searchParams: Promise<{ question?: string }>;
}) {
  return (
    <EntryPage join fromDemo={(await searchParams).question === "signup"} />
  );
}
