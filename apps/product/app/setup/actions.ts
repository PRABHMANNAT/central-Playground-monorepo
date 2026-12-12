"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { member, destination } from "@/lib/playground/member"
import { createClient } from "@/lib/supabase/server"
import { database, checked } from "@/lib/sherlock-beta/db"
import { contextSchema, timezone } from "@/lib/sherlock-beta/contracts"
import { saveLocalContext, saveLocalTester } from "@/lib/sherlock-beta/local-founder"
import { validateSourceUrl, checkCollectorRateLimit } from "@/lib/sherlock/collector-utils"
import { fetchUrlText } from "@/lib/url-fetch"

export async function chooseWorkspace(next: string, invite: string, form: FormData) {
  const chosen = form.get("role")
  if (chosen !== "founder" && chosen !== "tester") return
  const client = await createClient()
  const { error } = await client.rpc("playground_join_google", { chosen, invite })
  if (error) throw new Error("Unable to start your workspace.")
  redirect("/setup?next=" + encodeURIComponent(next))
}

export async function importBusiness(input: string) {
  const account = await member()
  if (!account || account.role !== "founder" || input.length > 800 ||
    !checkCollectorRateLimit("business:" + account.id, 6).ok) return null
  const result = await fetchUrlText(input, async target => {
    const site = await validateSourceUrl(target)
    return site.ok && !site.url.port && !site.url.hostname.includes(":")
  })
  if (!result.ok || !result.title) return null
  const name = result.title.split(/\s+[|–—-]\s+/)[0].replace(/&amp;/g, "&").trim().slice(0, 140)
  const description = (result.description || result.text.replace(result.title, "").trim()).slice(0, 300)
  return { name, description }
}

const text = (limit: number) => z.string().trim().min(1).max(limit)
const tester = z.object({ name: text(100), country: text(100), timezone, interests: text(300) })
const defaults = Object.fromEntries(Object.keys(contextSchema.shape).map(key => [key, ""]))

type SetupResult = { message?: string; next?: string }

export async function saveBasics(edit: boolean, next: string, _: SetupResult, form: FormData): Promise<SetupResult> {
  const account = await member()
  if (!account) return { message: "Your session ended. Sign in again." }
  const values = Object.fromEntries(form)
  try {
    if (account.role === "tester") {
      const data = tester.parse(values)
      if (account.local) {
        if (!await saveLocalTester(data)) return { message: "Please sign in again." }
      } else {
        checked(await database().from("playground_tester_basics").upsert({ owner: account.id, ...data }))
      }
    } else {
      const data = contextSchema.parse({
        ...defaults, connections: [], timezone: values.timezone,
        priorities: account.question || (values.fromDemo === "yes" ? "Can a first-time visitor get through signup?" : ""),
        ...account.context?.data,
        founderName: text(120).parse(values.name), startupName: text(140).parse(values.startupName),
        description: text(1800).parse(values.description), website: values.website,
      })
      const record = { data, completed: true }
      if (account.local) {
        if (!await saveLocalContext(record)) return { message: "Please sign in again." }
      } else {
        checked(await database().from("pg_sherlock_context").upsert({ owner: account.id, ...record, updated_at: new Date().toISOString() }))
      }
    }
  } catch (error) {
    return {
      message: error instanceof z.ZodError
        ? "Check your details, including the website or time zone."
        : "Your changes could not be saved. Please try again.",
    }
  }
  if (!edit) return { next: destination(account.role, next) }
  revalidatePath("/", "layout")
  return { message: "Profile saved." }
}
