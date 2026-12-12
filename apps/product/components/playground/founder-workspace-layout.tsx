import { guardWorkspace } from "@/lib/playground/member"
import type { ReactNode } from "react"
import { PlaygroundWorkspace } from "./workspace-shell"
import { getWorkspaceSession } from "@/lib/playground/session"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export default async function FounderLayout({ children }: { children: ReactNode }) {
  const current = await guardWorkspace("founder")
  const session = await getWorkspaceSession()
  return <PlaygroundWorkspace workspace="founder" signedIn={Boolean(current || session)} showStudies={isSupabaseConfigured()}>{children}</PlaygroundWorkspace>
}
