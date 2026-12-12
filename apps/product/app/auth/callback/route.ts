import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { syncLinkedInProfile } from "@/lib/profile/linkedin"
import { safeReturnPath, signInHref, workspaceForPath } from "@/lib/playground/routes"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = safeReturnPath(searchParams.get("next"))
  const mode = searchParams.get("mode")

  if (code && isSupabaseConfigured()) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const setup = next && next.split("?")[0] === "/setup" ? new URL(next, origin) : null
      const choice = setup?.searchParams.get("join")
      if (choice === "founder" || choice === "tester") {
        // The database only accepts a choice for a newly provisioned Google ID.
        const { error } = await supabase.rpc("playground_join_google", { chosen: choice, invite: setup?.searchParams.get("ref") ?? "" })
        if (error && setup) return NextResponse.redirect(setup)
      }
      const destination = next || "/setup"
      const redirectUrl = new URL(destination, origin)
      if (mode === "linkedin-connect" && data.user) {
        await syncLinkedInProfile(supabase, data.user)
        redirectUrl.searchParams.set("linkedin", "connected")
      }
      return NextResponse.redirect(redirectUrl)
    }
  }

  const loginUrl = new URL(signInHref(workspaceForPath(next), next ?? undefined), origin)
  loginUrl.searchParams.set("error", "auth_callback_failed")
  return NextResponse.redirect(loginUrl)
}
