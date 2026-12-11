"use client";

import { useActionState } from "react";
import { authenticate } from "@/app/workspace/actions";

import { signupQuestion } from "@/lib/workspace/types";

export function AccountForm({
  join,
  fromDemo,
}: {
  join: boolean;
  fromDemo: boolean;
}) {
  const [state, action, pending] = useActionState(
    authenticate.bind(null, join ? "join" : "sign-in"),
    {},
  );
  return (
    <form action={action} className="ws-form">
      <noscript>
        <style>{".ws-form button[type=submit] { display: none !important; }"}</style>
        <p role="status">Enable JavaScript to sign in or create a workspace with email.</p>
      </noscript>
      <input type="hidden" name="fromDemo" value={fromDemo ? "yes" : "no"} />
      {join && (
        <label>
          Product or startup name
          <input
            name="product"
            autoComplete="organization"
            maxLength={100}
            required
            placeholder="Your product or idea"
          />
        </label>
      )}
      <label>
        Email address
        <input
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
          required
          placeholder="you@example.com"
        />
      </label>
      <label>
        Password
        <input
          type="password"
          name="password"
          autoComplete={join ? "new-password" : "current-password"}
          minLength={join ? 12 : 1}
          maxLength={200}
          required
          placeholder={join ? "Create a password" : "Enter your password"}
        />
        {join && <small>Use at least 12 characters.</small>}
      </label>
      {join && (
        <label>
          <span className="ws-field-heading">Your first research question <small>Optional</small></span>
          <input
            type="text"
            name="question"
            maxLength={300}
            defaultValue={fromDemo ? signupQuestion : ""}
            placeholder="e.g. Would customers pay for this?"
          />
        </label>
      )}
      {state.error && (
        <p role="alert" className="ws-error">
          {state.error}
        </p>
      )}
      <button type="submit" className="pg-button pg-ink" disabled={pending}>
        {pending ? "Opening workspace…" : join ? "Create workspace" : "Sign in"}
      </button>
    </form>
  );
}
