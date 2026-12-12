import { guardWorkspace } from "@/lib/playground/member"
import type { ReactNode } from "react"
import { FounderDemoWorkspace } from "@/components/playground/founder-demo/workspace"

import { isSupabaseConfigured } from "@/lib/supabase/config"
import { getSessionUser } from "@/lib/auth"
import { audienceForIndustry, findIndustryId } from "@/lib/playground/product-industries"

export default async function FounderDemoLayout({ children }: { children: ReactNode }) {
  const account = await guardWorkspace("founder")
  const user = await getSessionUser()
  const accountId = account?.id
  const record = account?.context
  const context = record?.completed ? record.data : null
  const industry = findIndustryId(context?.industry) ?? findIndustryId(user?.user_metadata?.industry)
  return <FounderDemoWorkspace key={accountId ?? "guest"} accountId={accountId}
    defaultSample={accountId && accountId === process.env.PLAYGROUND_INGEN_DEMO_ACCOUNT_ID ? "ingen-student" : null}
    founderIndustry={industry}
    startupProject={context ? { name: context.startupName, goal: context.priorities || context.description,
      industry, audience: industry ? audienceForIndustry(industry) : "home" } : undefined}
    showStudies={isSupabaseConfigured()}>{children}</FounderDemoWorkspace>
}
