"use client"

import { useRef, useState } from "react"

export function CopyLink({ role, url }: { role: string; url: string }) {
  const [message, setMessage] = useState("")
  const input = useRef<HTMLInputElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setMessage("Link copied.")
    } catch {
      input.current?.select()
      setMessage("Select and copy the link above.")
    }
  }
  return <>
    <input aria-label={role + " referral link"} value={url} readOnly ref={input} onFocus={e => e.currentTarget.select()} />
    <button type="button" className="pg-button pg-primary" onClick={copy}>Copy {role} link</button>
    <span role="status">{message}</span>
  </>
}
