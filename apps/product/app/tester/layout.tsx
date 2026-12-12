import { guardWorkspace } from "@/lib/playground/member"
import type { ReactNode } from "react"
import { PlaygroundWorkspace } from "@/components/playground/workspace-shell"
import { getWorkspaceSession } from "@/lib/playground/session"

export default async function TesterLayout({ children }: { children: ReactNode }) {
  const current = await guardWorkspace("tester")
  const session = await getWorkspaceSession()
  return <PlaygroundWorkspace workspace="tester" signedIn={Boolean(current || session)} liveNotifications={Boolean(session)}>{children}</PlaygroundWorkspace>
}
