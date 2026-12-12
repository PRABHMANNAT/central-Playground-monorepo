import { requireMember } from "@/lib/playground/member"
import { PlaygroundWorkspace } from "@/components/playground/workspace-shell"
import { Details } from "../setup/details"

export default async function Profile() {
  const account = await requireMember("/profile")
  return <PlaygroundWorkspace workspace={account.role} signedIn liveNotifications={!account.local}>
    <Details account={account} edit />
  </PlaygroundWorkspace>
}
