"use client"

import { useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { workspaceHome, type Workspace } from "@/lib/playground/routes"
import { PlaygroundBrand } from "./brand"
import { ThemeButton } from "./workspace-shell"

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48">
      <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.9Z" />
      <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.6l-6.6-5a12 12 0 0 1-6.9 1.9c-5.3 0-9.8-3.6-11.4-8.4H5.8v5.1A20 20 0 0 0 24 44Z" />
      <path fill="#FBBC05" d="M12.6 27.9a12 12 0 0 1 0-7.8V15H5.8a20 20 0 0 0 0 18l6.8-5.1Z" />
      <path fill="#EA4335" d="M24 11.7c3 0 5.7 1 7.8 3l5.9-5.9A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.8 15l6.8 5.1c1.6-4.8 6.1-8.4 11.4-8.4Z" />
    </svg>
  )
}

function GoogleSignIn({ onClick, busy = false, pending = false }: {
  onClick?: () => void
  busy?: boolean
  pending?: boolean
}) {
  return (
    <div className="pg-google-entry">
      <button
        className="pg-button pg-google-button"
        type="button"
        onClick={onClick}
        disabled={!onClick || busy}
        aria-busy={pending}
        aria-describedby={onClick ? undefined : "google-sign-in-note"}
      >
        {pending ? <LoaderCircle size={18} className="pg-spinner" aria-hidden="true" /> : <GoogleIcon />}
        {pending ? "Connecting to Google…" : "Sign in with Google"}
      </button>
      {!onClick && <p className="pg-fine" id="google-sign-in-note">Google sign-in requires a connected Supabase project.</p>}
    </div>
  )
}

function EmailDivider() {
  return <p className="pg-login-divider"><span>or use email</span></p>
}

type LoginProps = {
  initialWorkspace: Workspace
  returnPath: string | null
  callbackFailed: boolean
  signup?: boolean
}

export function PlaygroundLogin({ initialWorkspace, returnPath, callbackFailed, signup }: LoginProps) {
  const workspace = initialWorkspace
  const destination = returnPath && !returnPath.startsWith("/founder") && !returnPath.startsWith("/tester")
    ? returnPath : "/setup" + (returnPath ? "?next=" + encodeURIComponent(returnPath) : "")

  return (
    <div className="pg-app pg-login">
      <header className="pg-header">
        <div className="pg-wrap pg-login-header">
          <PlaygroundBrand href={workspaceHome[workspace]} />
          <div className="pg-login-nav">
            <Link href={workspaceHome[workspace]} className="pg-text-link pg-login-back" aria-label="Back to workspace">
              <ArrowLeft size={16} aria-hidden="true" /> Workspace
            </Link>
            <ThemeButton />
          </div>
        </div>
      </header>
      <main className="pg-wrap pg-login-main">
        <div className="pg-login-content">
          <h1>Sign in to Playground</h1>
          <p className="pg-lead">{signup ? "Create your " + workspace + " workspace." : "Continue to your workspace."}</p>
          <SupabaseLogin signup={signup} workspace={workspace} destination={destination} callbackFailed={callbackFailed} />
        </div>

        <aside className="pg-login-landscape" aria-hidden="true">
          <div className="pg-login-landscape-copy">
            <p>See how people use your product.</p>
            <p>Find where they get stuck before you ship.</p>
          </div>
          <div className="pg-login-landscape-image">
            <Image
              src="/playground/sign-in-landscape.webp"
              alt=""
              fill
              sizes="(max-width: 760px) 100vw, 640px"
              loading="eager"
            />
          </div>
        </aside>
      </main>
    </div>
  )
}

function SupabaseLogin({ workspace, destination, callbackFailed, signup }: {
  workspace: Workspace; destination: string; callbackFailed: boolean; signup?: boolean
}) {
  const [creating, setCreating] = useState(Boolean(signup))
  const [choice, setChoice] = useState(workspace)
  const pickRole = creating && !signup
  const [busy, setBusy] = useState<"google" | "email" | null>(null)
  const [error, setError] = useState(callbackFailed ? "Sign-in could not be completed. Try again." : "")
  const [notice, setNotice] = useState("")

  function callbackUrl() {
    const url = new URL("/auth/callback", window.location.origin)
    const target = new URL(destination, window.location.origin)
    if (pickRole) {
      if (target.pathname !== "/setup") {
        target.search = new URLSearchParams({ next: destination }).toString()
        target.pathname = "/setup"
        target.hash = ""
      }
      target.searchParams.set("join", choice)
    }
    url.searchParams.set("next", target.pathname + target.search + target.hash)
    return url.toString()
  }

  async function signInWithGoogle() {
    setBusy("google")
    setError("")
    setNotice("")
    try {
      const { error: authError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: callbackUrl() },
      })
      if (authError) throw authError
    } catch (error) {
      setError(error instanceof Error ? error.message : "Google sign-in is unavailable. Try again.")
      setBusy(null)
    }
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email") ?? "").trim()
    const password = String(form.get("password") ?? "")
    setBusy("email")
    setError("")
    setNotice("")

    try {
      const client = createClient()
      if (creating) {
        const { data, error: authError } = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              playground_ref: new URL(destination, window.location.origin).searchParams.get("ref") ?? "",
              role: choice === "founder" ? "recruiter" : "student",
            },
            emailRedirectTo: callbackUrl(),
          },
        })
        if (authError) throw authError
        if (!data.session) {
          setNotice("Check your email to confirm your account.")
          setCreating(false)
          return
        }
      } else {
        const { error: authError } = await client.auth.signInWithPassword({ email, password })
        if (authError) throw authError
      }
      window.location.assign(destination)
    } catch (error) {
      setError(error instanceof Error ? error.message : "Sign-in is unavailable. Try again.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      {pickRole && <div className="pg-form">
        <label>Workspace<select value={choice} disabled={!!busy} onChange={e => setChoice(e.target.value === "tester" ? "tester" : "founder")}>
          <option value="founder">Founder</option>
          <option value="tester">Tester</option>
        </select></label>
      </div>}
      <GoogleSignIn onClick={signInWithGoogle} busy={busy !== null} pending={busy === "google"} />
      <EmailDivider />
      <form className="pg-form" onSubmit={submitEmail} key={String(creating)}>
        <label>Email<input name="email" type="email" autoComplete="username" maxLength={254} required /></label>
        <label>Password<input name="password" type="password" autoComplete={creating ? "new-password" : "current-password"} minLength={creating ? 6 : undefined} required /></label>
        {error && <p className="pg-form-error" role="alert">{error}</p>}
        {notice && <p className="pg-form-message" role="status">{notice}</p>}
        <div className="pg-form-actions">
          <button type="submit" className="pg-button pg-primary" disabled={busy !== null}>
            {busy === "email" && <LoaderCircle size={17} className="pg-spinner" aria-hidden="true" />}
            {creating ? "Create account" : "Sign in with email"}
          </button>
          <button type="button" className="pg-text-link" disabled={busy !== null} onClick={() => {
            setError("")
            setNotice("")
            setCreating(!creating)
          }}>{creating ? "Use an existing account" : "Create an account"}</button>
        </div>
      </form>
    </>
  )
}
