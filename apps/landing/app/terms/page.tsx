import Link from "next/link";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { PolicyLayout } from "@/components/editorial/PolicyLayout";

export const metadata = pageMetadata("Terms of use", "Terms for using Playground workspaces, public examples, research enquiries and tester applications.", "/terms");

const sections = [
  { title: "Using your workspace", content: <><p>Use an account you control. Keep your sign-in details private, save material you have permission to use and only access workspaces you are authorized to enter. Please report an account or security issue through <Link href="/contact?topic=security">our contact form</Link>.</p></> },
  { title: "Examples and research decisions", content: <><p>The scripted demo uses example screens, participants and findings to illustrate the workflow. Archive entries explain the cited sources and identify our interpretation. Consider the task, evidence and unresolved questions before making a decision. Playground cannot guarantee sales, market success or a product without problems.</p></> },
  { title: "Study requests and the waitlist", content: <><p>Submitting a study brief starts a conversation and joins the waitlist with your agreement to receive early-access and launch updates. Saving a local copy creates a file on your device. A waitlist entry expresses interest in early access. Admission, pricing, delivery dates and bookings require separate confirmation. You may opt out through <Link href="/contact?topic=privacy">a data request</Link>.</p><p>The team agrees the question, audience, price and timing with you before paid work starts. This website does not take payment.</p></> },
  { title: "Taking part in research", content: <><p>Applying to become a tester tells us about your background and permits contact about relevant opportunities. We agree the task, timing, payment amount and payment method before you choose to take part. An application does not guarantee a paid assignment. Sign-up for customer updates is separate.</p></> },
  { title: "Sharing products and information", content: <><p>Share only products and prototypes you have permission to show. Keep passwords and other people’s private records out of submissions. Obtain participant permission for any recording, transcription or sharing of interview material.</p></> },
  { title: "Questions about these terms", content: <><p><Link href="/contact">Contact Playground</Link> or reply through the channel the team used to contact you about a study.</p></> }
];

export default function Page() {
  return <PolicyLayout page="/terms" title="Terms of use" intro="These terms apply when you use the website, open a workspace, request research or apply to take part. Paid research is scoped and agreed separately." note="Paid research is scoped and agreed separately, before work begins." sections={sections} />;
}
