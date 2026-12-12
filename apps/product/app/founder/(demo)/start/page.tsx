import { redirect } from "next/navigation"

export default async function FounderStart({ searchParams }: { searchParams: Promise<{ question?: string }> }) {
  redirect((await searchParams).question === "signup" ? "/setup?question=signup" : "/setup")
}
