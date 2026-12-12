import type { Metadata } from "next";
import { EntryPage } from "@/components/workspace/EntryPage";
export const metadata: Metadata = {
  title: "Join workspace",
  robots: { index: false, follow: false },
};
export default async function Join({
  searchParams,
}: {
  searchParams: Promise<{ question?: string; role?: string; next?: string; ref?: string; providerError?: string }>;
}) {
  const params = await searchParams;
  return <EntryPage join={true} fromDemo={params.question === "signup"}
    providerError={params.providerError}
    role={params.role === "tester" || params.role === "founder" ? params.role : undefined}
    referral={typeof params.ref === "string" && /^[0-9a-f-]{36}$/.test(params.ref) ? params.ref : ""}
    next={typeof params.next === "string" ? params.next : ""} />;
}
