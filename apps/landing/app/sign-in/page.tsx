import type { Metadata } from "next";
import { EntryPage } from "@/components/workspace/EntryPage";
export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};
export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ question?: string }>;
}) {
  return (
    <EntryPage
      join={false}
      fromDemo={(await searchParams).question === "signup"}
    />
  );
}
