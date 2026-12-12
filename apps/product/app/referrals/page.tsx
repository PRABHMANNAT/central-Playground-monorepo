import { PlaygroundWorkspace } from "@/components/playground/workspace-shell"
import { requireMember } from "@/lib/playground/member"
import { localAccount, localLanding } from "@/lib/sherlock-beta/local-founder"
import { createClient } from "@/lib/supabase/server"
import { CopyLink } from "./copy-link"
import styles from "./referrals.module.css"

export default async function Referrals() {
  const account = await requireMember("/referrals")
  const origin = localLanding || process.env.PLAYGROUND_LANDING_ORIGIN
  const summary = account.local ? (await localAccount())?.referrals :
    (await (await createClient()).rpc("playground_invite_summary").single<{ code: string; founder: number; tester: number }>()).data
  return <PlaygroundWorkspace workspace={account.role} signedIn liveNotifications={!account.local}>
    <header className="pg-page-heading">
      <h1>Referrals</h1>
      <p>Share a link with a founder or a tester. Each new account counts once, after sign-in.</p>
    </header>
    {origin && summary ? <section className={styles.grid} aria-label="Your referral links">
      {(["founder", "tester"] as const).map(role => {
        const url = new URL("/join", origin)
        url.searchParams.set("role", role)
        url.searchParams.set("ref", summary.code)
        return <article key={role}>
          <h2>{role === "founder" ? "Founders" : "Testers"}</h2>
          <p><strong>{summary[role]}</strong> {summary[role] === 1 ? "signup" : "signups"}</p>
          <CopyLink role={role} url={url.href} />
        </article>
      })}
    </section> : <p role="alert">Referral links are unavailable right now.</p>}
  </PlaygroundWorkspace>
}
