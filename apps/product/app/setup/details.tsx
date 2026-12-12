import type { Member } from "@/lib/playground/member"
import { BasicsForm } from "./form"

export function Details({ account, next = "", fromDemo = false, edit = false }: {
  account: Member; next?: string; fromDemo?: boolean; edit?: boolean
}) {
  const context = account.context?.data
  return <BasicsForm role={account.role} edit={edit} next={next} fromDemo={fromDemo}
    name={context?.founderName || account.tester?.name || account.name}
    startupName={context?.startupName || account.product || ""}
    website={context?.website || ""} description={context?.description || ""}
    tester={account.tester} />
}
