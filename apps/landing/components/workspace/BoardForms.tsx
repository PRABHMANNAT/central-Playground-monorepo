"use client";
import { meetUrl } from "@/lib/application-links";
import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { addQuestion, editQuestion } from "@/app/workspace/actions";
import { outcomes, stages, type Question } from "@/lib/workspace/types";
import { track } from "@/lib/analytics";

export function QuestionComposer({ initial }: { initial: string }) {
  const [result, action, pending] = useActionState(addQuestion, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (result.saved) {
      form.current?.reset();
      if (result.first) track("first_question_saved");
    }
  }, [result]);
  return (
    <form className="ws-form ws-compose" action={action} ref={form}>
      <label htmlFor="ws-question">What do you want to find out?</label>
      <div>
        <input
          name="title"
          id="ws-question"
          maxLength={300}
          required
          placeholder="Write a research question"
          defaultValue={initial}
        />
        <button className="pg-button pg-ink" disabled={pending}>
          <Plus size={16} /> Add question
        </button>
      </div>
      {result.error && (
        <p className="ws-error" role="alert">
          {result.error}
        </p>
      )}
      {result.saved && <p role="status">Question saved to your board.</p>}
    </form>
  );
}
export function QuestionCard({ question }: { question: Question }) {
  const [draft, setDraft] = useState(question);
  const change = (key: keyof Question, value: string) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const [result, action, pending] = useActionState(
    editQuestion.bind(null, question.id),
    {},
  );
  return (
    <article className="ws-card">
      <h3>{question.title}</h3>
      {question.evidence && <p className="ws-note">{question.evidence}</p>}
      <div className="ws-cardmeta">
        <span>Owner · You</span>
        {question.review_date && <span>Review · {question.review_date}</span>}
      </div>
      {question.outcome && (
        <p>
          <strong>{question.outcome}</strong>
          {question.reason && " · " + question.reason}
        </p>
      )}
      <div className="ws-researchlinks">
        <Link
          href={
            "/run-a-test?focus=" +
            encodeURIComponent(question.title.slice(0, 120))
          }
        >
          Request a human study
        </Link>
        <a href={meetUrl}>Open Playground Meet</a>
      </div>
      <details>
        <summary>Edit question</summary>
        <form action={action} className="ws-form">
          <label>
            Status
            <select
              name="stage"
              value={draft.stage}
              onChange={(e) => change("stage", e.target.value)}
            >
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Evidence or source
            <textarea
              name="evidence"
              maxLength={1000}
              value={draft.evidence}
              onChange={(e) => change("evidence", e.target.value)}
              placeholder="Paste a source or add an observation."
            />
          </label>
          <label>
            Next review
            <input
              type="date"
              name="review"
              value={draft.review_date || ""}
              onChange={(e) => change("review_date", e.target.value)}
            />
          </label>
          <label>
            Decision
            <select
              name="outcome"
              value={draft.outcome}
              onChange={(e) => change("outcome", e.target.value)}
            >
              <option value="">Still investigating</option>
              {outcomes.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label>
            Reasoning
            <textarea
              name="reason"
              maxLength={1000}
              value={draft.reason}
              onChange={(e) => change("reason", e.target.value)}
            />
          </label>
          {result.error && (
            <p className="ws-error" role="alert">
              {result.error}
            </p>
          )}
          {result.saved && <p role="status">Changes saved.</p>}
          <button className="pg-button pg-ink" disabled={pending}>
            Save changes
          </button>
        </form>
      </details>
    </article>
  );
}

export function WorkspaceArrival({ joined }: { joined?: string }) {
  const tracked = useRef(false);
  useEffect(() => {
    if (tracked.current || (joined !== "new" && joined !== "with-question"))
      return;
    tracked.current = true;
    track("signup_completed");
    if (joined === "with-question") track("first_question_saved");
    const url = new URL(window.location.href);
    url.searchParams.delete("joined");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, [joined]);
  return null;
}
