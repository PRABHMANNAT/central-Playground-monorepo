"use client"

import Link from "next/link"
import { useActionState, useEffect, useState, useTransition } from "react"
import type { TesterBasics } from "@/lib/sherlock-beta/local-founder"
import { signOutOfPlayground } from "@/app/login/actions"
import { importBusiness, saveBasics } from "./actions"
import styles from "./setup.module.css"

export function BasicsForm(props: {
  role: "founder" | "tester"; name: string; startupName: string; description: string; website: string;
  tester?: TesterBasics | null; edit: boolean; next: string; fromDemo: boolean
}) {
  const { role, edit, tester } = props
  const [status, action, saving] = useActionState(saveBasics.bind(null, edit, props.next), {})
  const [name, setName] = useState(props.name)
  const [country, setCountry] = useState(tester?.country || "")
  const [interests, setInterests] = useState(tester?.interests || "")
  const [changed, setChanged] = useState(false)
  const [website, setWebsite] = useState(props.website)
  const [business, setBusiness] = useState(props.startupName)
  const [description, setDescription] = useState(props.description)
  const [message, setMessage] = useState("")
  const [importing, start] = useTransition()
  const [zone, setZone] = useState(() => tester?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC")

  useEffect(() => {
    if (status.next) window.location.assign(status.next)
  }, [status.next])

  function prefill() {
    const url = /^https?:\/\//i.test(website.trim()) ? website.trim() : "https://" + website.trim()
    setChanged(true)
    setWebsite(url)
    start(async () => {
      const result = await importBusiness(url).catch(() => null)
      if (result) {
        setBusiness(result.name)
        setDescription(result.description)
        setMessage("Review the imported details and edit anything you need.")
      } else setMessage("We couldn’t read that site. Enter the details below or skip the website.")
    })
  }

  return <div className={styles.card}>
    <header><strong>Playground · {role === "founder" ? "Founder" : "Tester"}</strong>
      <h1>{edit ? "Edit profile" : role === "founder" ? "Tell us about your business" : "What do you like to test?"}</h1>
    </header>
    <form className={styles.fields} action={action} onChange={() => setChanged(true)} onSubmit={() => setChanged(false)}>
      <input name="fromDemo" type="hidden" value={props.fromDemo ? "yes" : "no"} />
      <label>Your name<input name="name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} maxLength={100} required /></label>
      {role === "founder" ? <>
        <input type="hidden" name="timezone" value={zone} />
        <label>Website (optional)<input name="website" type="url" inputMode="url" value={website}
          placeholder="https://example.com" maxLength={800} readOnly={importing} onChange={e => { setWebsite(e.target.value); setMessage("") }} /></label>
        <div className={styles.actions}>
          <button type="button" disabled={!website.trim() || importing} onClick={prefill}>{importing ? "Reading…" : "Import details"}</button>
          <button type="button" disabled={importing} onClick={() => { setChanged(true); setWebsite(""); setMessage(""); document.getElementById("business-name")?.focus() }}>Skip website</button>
        </div>
        {message && <p role="status">{message}</p>}
        <label>Business name<input id="business-name" name="startupName" value={business} onChange={e => setBusiness(e.target.value)} readOnly={importing} maxLength={140} required /></label>
        <label>Short description<textarea name="description" rows={3} value={description} onChange={e => setDescription(e.target.value)} readOnly={importing} maxLength={1800} required /></label>
      </> : <>
        <label>Country<input name="country" value={country} onChange={e => setCountry(e.target.value)} autoComplete="country-name" maxLength={100} required /></label>
        <label>Time zone<input name="timezone" value={zone} onChange={e => setZone(e.target.value)} list="zones" maxLength={80} required /></label>
        <datalist id="zones">{Intl.supportedValuesOf("timeZone").map(tz => <option key={tz} value={tz} />)}</datalist>
        <label>Interests<textarea name="interests" value={interests} onChange={e => setInterests(e.target.value)} rows={3} placeholder="Travel apps, online shopping…" maxLength={300} required /></label>
      </>}
      {status.message && !changed && !saving && <p role="status">{status.message}</p>}
      {status.next && <p role="status">Setup saved. <a href={status.next}>Continue to your workspace</a></p>}
      <button className="pg-button pg-primary" type="submit" disabled={saving || importing || !!status.next}>{saving || status.next ? "Saving…" : edit ? "Save changes" : "Open workspace"}</button>
    </form>
    <div className={styles.actions}>
      {edit && <Link href={"/" + role}>Back to workspace</Link>}
      <form action={signOutOfPlayground}><button>Sign out</button></form>
    </div>
  </div>
}
