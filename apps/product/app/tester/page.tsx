import { member } from "@/lib/playground/member"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { TesterAvatar } from "@/components/playground/tester-directory"
import { TesterProfileForm } from "@/components/playground/tester-profile-form"
import { getRole } from "@/lib/auth"
import { getOwnedTesterProfile, getPlaygroundAccount } from "@/lib/playground/database"
import { getWorkspaceSession } from "@/lib/playground/session"
import { getCurrentProfile } from "@/lib/profile/queries"
import { demoTesters } from "@/lib/playground/testers"

export const metadata: Metadata = { title: "Tester workspace" }

export default async function TesterHomePage({ searchParams }: { searchParams: Promise<{ listing?: string }> }) {
  const current = await member()
  if (current?.tester && (current.local || (await searchParams).listing !== "edit")) return <>
    <header className="pg-page-heading"><h1>Tester workspace</h1><p>Welcome, {current.tester.name}.</p></header>
    <section className="pg-profile-main">
      <h2>Your tester profile</h2>
      <p>{current.tester.country} · {current.tester.timezone}</p>
      <p>{current.tester.interests}</p>
      {!current.local && <Link className="pg-text-link" href="/tester?listing=edit">Manage public tester listing</Link>}
      <Link className="pg-button pg-primary" href="/profile">Edit profile</Link>
    </section>
  </>
  const [session, account] = await Promise.all([getWorkspaceSession(), getPlaygroundAccount()])
  const profile = account?.role === "tester" ? await getOwnedTesterProfile(account.id) : null
  const legacy = !account && session?.kind === "supabase" && getRole(session.user) === "student"
    ? await getCurrentProfile() : null
  const demo = demoTesters[0]

  return (
    <>
      <header className="pg-page-heading">
        <h1>Your tester profile</h1>
        {current && <Link className="pg-text-link" href="/profile">Edit profile</Link>}
        <p>Tell founders which flows you test, what devices you use, and how you report what you find.</p>
      </header>
      <div className="pg-profile-grid">
        <section className="pg-profile-main" aria-labelledby="my-profile-title">
          {profile ? (
            <>
              <h2 id="my-profile-title">Profile details</h2>
              <TesterProfileForm profile={profile} />
            </>
          ) : (
            <>
              {!legacy && <p className="pg-fine">Example profile</p>}
              <div className="pg-tester-name">
                <TesterAvatar name={legacy ? legacy.full_name : demo.name} />
                <div>
                  <h2 id="my-profile-title">{legacy ? legacy.full_name || "Your profile" : demo.name}</h2>
                  <p>{legacy ? legacy.headline : demo.headline}</p>
                </div>
              </div>
              <p className="pg-profile-summary">{legacy ? legacy.about || "Add a short introduction in the profile editor." : demo.about}</p>
              <div className="pg-form-actions">
                {legacy ? <Link className="pg-button pg-primary" href="/student/notes">Edit profile <ArrowRight size={16} aria-hidden="true" /></Link> : (
                  <Link className="pg-text-link" href={`/founder/testers/${demo.id}`}>Open the example profile <ArrowRight size={16} aria-hidden="true" /></Link>
                )}
              </div>
            </>
          )}
        </section>
        <aside className="pg-profile-facts" aria-labelledby="profile-guide-title">
          <h2 id="profile-guide-title">What founders look for</h2>
          <dl className="pg-definition-list">
            <div><dt>Testing focus</dt><dd>Flows you know, such as onboarding or checkout.</dd></div>
            <div><dt>Your setup</dt><dd>The devices and assistive tools you can test with.</dd></div>
            <div><dt>Feedback</dt><dd>How you help a team understand where a task went wrong.</dd></div>
          </dl>
          {profile && <Link className="pg-text-link" href="/student/notes">Open portfolio editor <ArrowRight size={16} aria-hidden="true" /></Link>}
          {account?.role === "founder" && <p className="pg-fine">You're signed in as a founder. Publishing a tester profile requires a tester account.</p>}
        </aside>
      </div>
    </>
  )
}
