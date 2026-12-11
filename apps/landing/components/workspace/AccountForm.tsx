"use client";

import { useActionState, useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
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
        <style>{".ws-form :is(button[type=submit], .ws-password-toggle) { display: none !important; }"}</style>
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
      <PasswordField join={join} pending={pending} />
      {join && (
        <details className="ws-optional">
          <summary>Add a research question (optional)</summary>
          <label>
            Your first research question
            <input type="text" name="question" maxLength={300}
              defaultValue={fromDemo ? signupQuestion : ""}
              placeholder="What would you like to learn?" />
          </label>
        </details>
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

function PasswordField({ join, pending }: { join: boolean; pending: boolean }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const input = <input
    id={id}
    type={visible ? "text" : "password"}
    name="password"
    autoComplete={join ? "new-password" : "current-password"}
    minLength={join ? 12 : 1}
    maxLength={200}
    required
    placeholder={join ? "Create a password" : "Enter your password"}
  />;

  if (join) return <label htmlFor={id}>Password{input}<small>Use at least 12 characters.</small></label>;

  return (
    <div className="ws-password-field">
      <label htmlFor={id}>Password</label>
      <div className="ws-password-control">
        {input}
        <button
          className="ws-password-toggle"
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-controls={id}
          aria-pressed={visible}
          disabled={pending}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
