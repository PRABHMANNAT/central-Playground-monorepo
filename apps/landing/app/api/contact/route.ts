import { createSignupHandler } from "@/lib/signup-handler";
import { sendContactInquiry } from "@/lib/gmail";
import { validateInquiry } from "@/lib/contact-inquiry";

export const runtime = "nodejs";
export const maxDuration = 30;
export const POST = createSignupHandler({
  validate: validateInquiry,
  send: sendContactInquiry,
  maxBodyBytes: 16000,
  unavailableMessage: "The contact inbox is temporarily unavailable. Please try again later.",
  failureMessage: "Delivery could not be confirmed. Please try again.",
});
