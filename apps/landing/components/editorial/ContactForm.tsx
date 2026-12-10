"use client";

import { useRef, useState, type FormEvent } from "react";
import { inquiryTopics, type InquiryTopic } from "@/lib/contact-inquiry";
import styles from "./field-guide.module.css";

export function ContactForm({ initialTopic, initialMessage, projectStyle = false }: { initialTopic: InquiryTopic; initialMessage: string; projectStyle?: boolean }) {
  const reference = useRef("");
  const sending = useRef(false);
  const [state,setState] = useState<"idle"|"sending"|"sent"|"error">("idle");
  const [error,setError] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const input = Object.fromEntries(new FormData(form));
    sending.current = true;
    setState("sending");
    try {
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

  if (state === "sent") return <p role="status">Your message was delivered to the Playground team.</p>;
  return <form className={styles.form} onSubmit={send} onChange={() => { reference.current = ""; if (state === "error") setState("idle"); }}>
    <fieldset disabled={state === "sending"} style={{ display: "grid", gap: "16px", padding: 0, margin: 0, border: 0, minWidth: 0 }}>
      {projectStyle ? <input type="hidden" name="topic" value={initialTopic} /> : <label>What is your message about?<select name="topic" defaultValue={initialTopic}>{Object.entries(inquiryTopics).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
      <label>Your reply email<input name="email" type="email" autoComplete="email" maxLength={254} placeholder={projectStyle ? "you@yourbusiness.com" : undefined} required /></label>
      <label>{projectStyle ? "Tell us about your idea" : "Message"}<textarea name="message" defaultValue={initialMessage} placeholder={projectStyle ? "What would you like to build or make easier?" : undefined} minLength={10} maxLength={3000} required /></label>
      <label className={styles.honey} aria-hidden="true">Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
      <p>{initialTopic === "project" ? "Tell us who will use it and what they need to do." : "Your message goes to the team inbox. Include the page and source for archive corrections. Please leave out passwords and other private records."}</p>
      <button type="submit">{state === "sending" ? "Sending…" : "Send message"}</button>
    </fieldset>
    {state === "error" && <p role="alert">{error}</p>}
  </form>;
}
