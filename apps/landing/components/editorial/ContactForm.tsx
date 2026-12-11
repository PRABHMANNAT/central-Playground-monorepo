"use client";

import { useRef, useState, type FormEvent } from "react";
import { inquiryTopics, type InquiryTopic } from "@/lib/contact-inquiry";
import styles from "./field-guide.module.css";

export function ContactForm({ initialTopic, initialMessage, projectStyle = false, callRequest = false }: { initialTopic: InquiryTopic; initialMessage: string; projectStyle?: boolean; callRequest?: boolean }) {
  const reference = useRef("");
  const sending = useRef(false);
  const [state,setState] = useState<"idle"|"sending"|"sent"|"error">("idle");
  const [error,setError] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const input = Object.fromEntries(new FormData(form));
    if (projectStyle && typeof input.message === "string" && input.message.trim().split(/\s+/u).length > 1200) {
      setError("Please use no more than 1,200 words.");
      setState("error");
      return;
    }
    sending.current = true;
    setState("sending");
    try {
      if (callRequest) {
        const local = new Date(`${input.date}T${input.time}`);
        if (!Number.isFinite(local.valueOf()) ||
            local.getHours() !== Number(String(input.time).slice(0, 2)) ||
            local.getMinutes() !== Number(String(input.time).slice(3, 5))) {
          throw new Error("Choose a valid local date and time.");
        }
        delete input.date;
        delete input.time;
        input.kind = "call_request";
        input.preferredAt = local.toISOString();
        input.timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      }
      if (!reference.current) reference.current = crypto.randomUUID();
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": reference.current },
        body: JSON.stringify(input),
      });
      const result = await response.json();
      if (!response.ok || result.accepted !== true) throw new Error(result.error || "Delivery could not be confirmed. Please try again.");
      setState("sent");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delivery could not be confirmed. Please try again.");
      setState("error");
    } finally {
      sending.current = false;
    }
  }

  if (state === "sent") return <p role="status">{callRequest ? "Your call request was sent. We’ll reply by email to confirm a time." : "Your message was delivered to the Playground team."}</p>;
  return <form className={styles.form} onSubmit={send} onChange={() => { reference.current = ""; if (state === "error") setState("idle"); }}>
    <fieldset disabled={state === "sending"} style={{ display: "grid", gap: "16px", padding: 0, margin: 0, border: 0, minWidth: 0 }}>
      {callRequest ? <label>Your name<input name="name" autoComplete="name" minLength={2} maxLength={100} required /></label> : projectStyle ? <input type="hidden" name="topic" value={initialTopic} /> : <label>What is your message about?<select name="topic" defaultValue={initialTopic}>{Object.entries(inquiryTopics).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
      <label>Your reply email<input name="email" type="email" autoComplete="email" maxLength={254} placeholder={projectStyle ? "you@yourbusiness.com" : undefined} required /></label>
      {callRequest ? <>
        <label>Preferred date<input name="date" type="date" required /></label>
        <label>Preferred time (your local time)<input name="time" type="time" required /></label>
      </> : <label>{projectStyle ? "Tell us about your idea" : "Message"}<textarea name="message" defaultValue={initialMessage} placeholder={projectStyle ? "What would you like to build or make easier?" : undefined} minLength={10} maxLength={projectStyle ? 12000 : 3000} required /></label>}
      <label className={styles.honey} aria-hidden="true">Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
      <p>{callRequest ? "Choose a time within the next 60 days. We’ll confirm by email." : initialTopic === "project" ? "Up to 1,200 words or 12,000 characters." : "Your message goes to the team inbox. Include the page and source for archive corrections. Please leave out passwords and other private records."}</p>
      <button type="submit">{state === "sending" ? "Sending…" : callRequest ? "Request a call" : "Send message"}</button>
    </fieldset>
    {state === "error" && <p role="alert">{error}</p>}
  </form>;
}
