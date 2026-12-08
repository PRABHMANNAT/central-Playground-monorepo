import { isValidWaitlistEmail } from "@/lib/email";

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
  if (!isInquiryTopic(input.topic)) return { error: "Choose the reason for your message." };
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (message.length < 10 || message.length > 3000) return { error: "Use between 10 and 3,000 characters for your message." };
  return { signup: { email, topic: input.topic, message } };
}
