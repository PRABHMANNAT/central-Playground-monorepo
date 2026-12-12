import { localLanding } from "@/lib/sherlock-beta/local-founder"
import { redirect } from "next/navigation"
import { PlaygroundLogin } from "@/components/playground/login"
import { firstParam, safeReturnPath, workspaceForPath, workspaceHome } from "@/lib/playground/routes"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export default async function ConnectedAccountLogin({ searchParams }: {
  searchParams: Promise<{ next?: string | string[]; workspace?: string | string[]; error?: string | string[]; mode?: string }>
}) {
  const params = await searchParams
  const next = safeReturnPath(firstParam(params.next))
  const workspace = firstParam(params.workspace) === "tester" ? "tester" : workspaceForPath(next)
  if (localLanding) {
    const url = new URL(params.mode === "signup" ? "/join" : "/sign-in", localLanding)
    if (next) url.searchParams.set("next", next)
    redirect(url.href)
  }
  if (!isSupabaseConfigured()) redirect(workspaceHome[workspace])
  return <PlaygroundLogin initialWorkspace={workspace} returnPath={next} callbackFailed={Boolean(params.error)} signup={params.mode === "signup"} />
}
