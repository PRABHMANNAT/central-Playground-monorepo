import { redirect } from "next/navigation"
import { localLanding } from "@/lib/sherlock-beta/local-founder"
import { member, complete, destination } from "@/lib/playground/member"
import { workspaceHome } from "@/lib/playground/routes"

export default async function HomePage() {
  const account = await member()
  if (account) redirect(complete(account) ? destination(account.role) : "/setup")
  redirect(localLanding ?? workspaceHome.founder)
}
