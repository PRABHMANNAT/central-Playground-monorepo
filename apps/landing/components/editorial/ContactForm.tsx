"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { callRequestWindowMs, contactEmail, inquiryTopics, isInquiryTopic, type InquiryTopic } from "@/lib/contact-inquiry";
import { BookingCalendar } from "./BookingCalendar";
import styles from "@/app/contact/contact.module.css";
import legacy from "./field-guide.module.css";

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const deliveryError = "Delivery could not be confirmed. Please try again.";

type ContactFormProps = {
  initialTopic: InquiryTopic;
  initialMessage: string;
  projectStyle?: boolean;
  callRequest?: boolean;
};

export function ContactForm({ initialTopic, initialMessage, projectStyle = false, callRequest = false }: ContactFormProps) {
  const reference = useRef("");
  const sending = useRef(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [topic, setTopic] = useState(initialTopic);
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);

  function resetDelivery() {
    reference.current = "";
    if (state === "error") setState("idle");
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const input = Object.fromEntries(new FormData(event.currentTarget));
    sending.current = true;
    setState("sending");
    try {
      if (topic === "project" && typeof input.message === "string" && input.message.trim().split(/\s+/u).length > 1200) {
        throw new Error("Please use no more than 1,200 words.");
      }
      if (callRequest) {
        if (!input.date) throw new Error("Choose a preferred date on the calendar.");
        const local = new Date(`${input.date}T${input.time}`);
        if (!Number.isFinite(local.valueOf()) ||
            local.getHours() !== Number(String(input.time).slice(0, 2)) ||
            local.getMinutes() !== Number(String(input.time).slice(3, 5))) {
          throw new Error("Choose a valid local date and time.");
        }
        const now = Date.now();
        if (local.getTime() <= now || local.getTime() > now + callRequestWindowMs) {
          throw new Error("Choose a future time within the next 60 days.");
        }
        delete input.date;
        delete input.time;
        input.kind = "call_request";
        input.preferredAt = local.toISOString();
        input.timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      }
      if (!reference.current) reference.current = crypto.randomUUID();
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": reference.current },
        body: JSON.stringify(input),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.accepted !== true) throw new Error(result.error || deliveryError);
      setState("sent");
    } catch (caught) {
      setError(caught instanceof Error && caught.name !== "TypeError" ? caught.message : deliveryError);
      setState("error");
    } finally {
      sending.current = false;
    }
  }

  if (state === "sent") {
    return (
      <p className={styles.success} role="status">
        <Check size={22} aria-hidden="true" />
        <span>{callRequest ? "Your call request was sent. We’ll reply by email to confirm a time." : "Your message was delivered to the Playground team."}</span>
      </p>
    );
  }

  const emailField = (
    <label>
      Your reply email
      <input name="email" type="email" autoComplete="email" maxLength={254} placeholder={projectStyle ? "you@yourbusiness.com" : "you@example.com"} required />
    </label>
  );

  return (
    <form aria-label={callRequest ? "Discovery call request" : "Contact Playground"} className={projectStyle ? legacy.form : styles.form} method="post" onSubmit={send} onChange={resetDelivery}>
      <fieldset className={styles.fields} disabled={!ready || state === "sending"}>
        {callRequest ? (
          <>
            <div className={styles.fieldRow}>
              <label>Your name<input name="name" autoComplete="name" minLength={2} maxLength={100} placeholder="Full name" required /></label>
              {emailField}
            </div>
            {ready && <BookingCalendar onSelectionChange={resetDelivery} />}
            <label>Project notes (optional)<textarea name="notes" rows={3} maxLength={1000} placeholder="A sentence on what you’d like to build" /></label>
          </>
        ) : (
          <>
            <div className={projectStyle ? undefined : styles.fieldRow}>
              {projectStyle ? <input type="hidden" name="topic" value={initialTopic} /> : (
                <label>
                  What is your message about?
                  <select name="topic" value={topic} onChange={(event) => {
                    const value = event.currentTarget.value;
                    if (isInquiryTopic(value)) setTopic(value);
                  }}>
                    {Object.entries(inquiryTopics).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
              )}
              {emailField}
            </div>
            <label>
              {projectStyle ? "Tell us about your idea" : "Message"}
              <textarea name="message" rows={6} defaultValue={initialMessage}
                placeholder={projectStyle ? "What would you like to build or make easier?" : "What can we help with?"}
                minLength={10} maxLength={topic === "project" ? 12000 : 3000} required />
            </label>
          </>
        )}
        <label className={projectStyle ? legacy.honey : styles.honey} aria-hidden="true">Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
        {state === "error" && (
          <p className={styles.error} role="alert">
            {error}{" "}
            <a href={`mailto:${contactEmail}`}>Email the team directly</a>
          </p>
        )}
        <div className={projectStyle ? styles.legacyActions : styles.actions}>
          <button className={projectStyle ? undefined : styles.submit} type="submit">
            {state === "sending" ? "Sending…" : callRequest ? "Request a call" : "Send message"}
            {!projectStyle && <ArrowUpRight size={18} aria-hidden="true" />}
          </button>
          {!callRequest && (
            <p className={styles.helper}>
              {topic === "project" ? "Up to 1,200 words or 12,000 characters." : "We’ll reply to the email you entered."}
            </p>
          )}
        </div>
      </fieldset>
      <noscript>To send your details, email <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</noscript>
    </form>
  );
}
