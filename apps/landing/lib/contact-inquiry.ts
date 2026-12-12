import { isValidWaitlistEmail } from "@/lib/email";

export const contactEmail = "contact@tryplayground.net";
export const callRequestWindowMs = 60 * 86400000;

export const inquiryTopics = {
  project: "Website or software project",
  general: "General question",
  correction: "Archive correction",
  privacy: "Privacy or data request",
  security: "Security concern",
} as const;

export type InquiryTopic = keyof typeof inquiryTopics;
export type ContactInquiry = { email: string; topic: InquiryTopic; message: string };

export function isInquiryTopic(value: unknown): value is InquiryTopic {
  return typeof value === "string" && Object.hasOwn(inquiryTopics, value);
}

export function validateInquiry(input: Record<string, unknown>): { signup: ContactInquiry } | { error: string } {
  const email = typeof input.email === "string" ? input.email.trim() : "";
  if (!isValidWaitlistEmail(email)) return { error: "Enter a valid reply email." };
  if (input.kind === "call_request") return validateCallRequest(input, email);
  if (!isInquiryTopic(input.topic)) return { error: "Choose the reason for your message." };
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (input.topic === "project") {
    if (message.length < 10 || message.length > 12000 || message.split(/\s+/u).length > 1200)
      return { error: "Use at least 10 characters and no more than 1,200 words or 12,000 characters." };
  } else if (message.length < 10 || message.length > 3000) return { error: "Use between 10 and 3,000 characters for your message." };
  return { signup: { email, topic: input.topic, message } };
}

function validateCallRequest(input: Record<string, unknown>, email: string): ReturnType<typeof validateInquiry> {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name)) return { error: "Enter your name." };
  const preferredAt = typeof input.preferredAt === "string" ? input.preferredAt : "";
  const requested = new Date(preferredAt);
  const now = Date.now();
  if (!Number.isFinite(requested.valueOf()) || requested.toISOString() !== preferredAt ||
      requested.valueOf() <= now || requested.valueOf() > now + callRequestWindowMs) {
    return { error: "Choose a future time within the next 60 days." };
  }
  const notes = typeof input.notes === "string" ? input.notes.trim() : "";
  if (notes.length > 1000) return { error: "Keep project notes within 1,000 characters." };
  const timeZone = typeof input.timeZone === "string" ? input.timeZone : "";
  if (!/^[A-Za-z0-9_+/-]{1,80}$/.test(timeZone)) return { error: "Choose a valid time zone." };
  let preferred: string;
  try {
    preferred = new Intl.DateTimeFormat("en-AU", { dateStyle: "full", timeStyle: "short", timeZone }).format(requested);
  } catch {
    return { error: "Choose a valid time zone." };
  }
  const details = notes ? `\n\nProject notes:\n${notes}` : "";
  return { signup: {
    email,
    topic: "project",
    message: `30-minute discovery call request\nName: ${name}\nPreferred time: ${preferred} (${timeZone})\nUTC: ${preferredAt}\nPlease reply to confirm a time.${details}`,
  } };
}
