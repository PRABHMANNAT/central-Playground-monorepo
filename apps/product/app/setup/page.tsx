import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/auth"
import { member, complete, destination, requireMember } from "@/lib/playground/member"
import { database, checked } from "@/lib/sherlock-beta/db"
import { chooseWorkspace } from "./actions"
import { Details } from "./details"
import styles from "./setup.module.css"

export default async function Setup({ searchParams }: { searchParams: Promise<{ next?: string; question?: string; ref?: string }> }) {
  const { next = "", question, ref = "" } = await searchParams
  const user = await getSessionUser()
  if (user && !await member()) {
    const pending = checked(await database().from("playground_pending_google").select("owner").eq("owner", user.id).maybeSingle())
    if (!pending) return <main className="pg-app"><p>Your workspace could not be loaded. Please contact support.</p></main>
    return <main className="pg-app"><form action={chooseWorkspace.bind(null, next, ref)} className={styles.card}>
      <h1>Choose your workspace</h1>
      <button className="pg-button pg-primary" name="role" value="founder">Founder</button>
      <button className="pg-button pg-secondary" name="role" value="tester">Tester</button>
    </form></main>
  }
  const account = await requireMember(next)
  if (complete(account)) redirect(destination(account.role, next))
  return <main className="pg-app"><Details account={account} next={next} fromDemo={question === "signup"} /></main>
}
