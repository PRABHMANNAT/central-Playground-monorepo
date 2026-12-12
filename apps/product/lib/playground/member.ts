import "server-only"
import { cache } from "react"
import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth"
import { getPlaygroundAccount, getOwnedTesterProfile } from "./database"
import { signInHref, workspaceHome, safeReturnPath, type Workspace } from "./routes"
import { localAccount, localLanding, type TesterBasics } from "@/lib/sherlock-beta/local-founder"
import { checked, database, startupContext } from "@/lib/sherlock-beta/db"

export const member = cache(async () => {
  if (localLanding) {
    const local = await localAccount()
    if (!local) return null
    return { id: local.id, role: local.role, local: true, name: "", context: local.context,
      tester: local.tester, product: local.product, question: local.question }
  }
  const user = await getSessionUser()
  if (!user) return null
  const account = await getPlaygroundAccount()
  if (!account) return null
  const context = account.role === "founder" ? await startupContext(account.id) : null
  const tester = account.role === "tester" ? checked(await database().from("playground_tester_basics")
    .select("name,country,timezone,interests").eq("owner", account.id).maybeSingle<TesterBasics>()) : null
  const existing = account.role === "tester" && !tester ? await getOwnedTesterProfile(account.id) : null
  return { ...account, local: false, context, tester, product: "", question: "",
    name: existing?.display_name || String(user.user_metadata?.full_name ?? "") }
})
export type Member = NonNullable<Awaited<ReturnType<typeof member>>>
export function complete(account: Member) {
  return account.role === "tester" ? Boolean(account.tester) : Boolean(account.context?.completed)
}
export function destination(role: Workspace, requested?: string) {
  const path = safeReturnPath(requested)
  if (path && (path === "/profile" || path === "/referrals" || (role === "founder" && /^\/settings(?:\/profile)?(?:[?#]|$)/.test(path)) ||
    (path.startsWith(workspaceHome[role] + "/") && !path.startsWith("/founder/start")) ||
    path.split(/[?#]/)[0] === workspaceHome[role])) return path
  return role === "founder" ? "/founder?workspace=mine" : "/tester"
}
export async function requireMember(next: string) {
  const account = await member()
  if (!account) {
    if (await getSessionUser()) redirect("/setup")
    redirect(localLanding ? localLanding + "/sign-in?next=" + encodeURIComponent(next) : signInHref("founder", "/setup?next=" + encodeURIComponent(next)))
  }
  return account
}
export async function guardWorkspace(role: Workspace) {
  const account = await member()
  if (!account && await getSessionUser()) redirect("/setup")
  if (account && !complete(account)) redirect("/setup")
  if (account && account.role !== role) redirect(destination(account.role))
  return account
}
