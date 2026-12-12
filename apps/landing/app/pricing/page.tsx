import { EntryList, FieldGuide, MarginNote, pageMetadata } from "@/components/editorial/FieldGuide";

export const metadata = pageMetadata("Workspace and study pricing", "Understand Playground workspace access, the planned subscription and individually scoped customer studies.", "/pricing");

const entries = [
  {
    title: "Workspace access",
    text: "Create a workspace to keep your questions and track decisions. Subscription rates and usage limits have not been published. This site does not take subscription payments.",
    action: { label: "Join workspace", href: "/join" },
  },
  {
    title: "Recurring research",
    text: "The workspace includes a competitor pricing watchlist and dated observations. Recurring browser retests are in development. Try a scripted example in the demo.",
    action: { label: "See the product", href: "/product" },
  },
  {
    title: "Human studies",
    text: "Recruitment, facilitation and participant incentives are scoped per study. Tell us who you need and what you want them to do. You see the proposed price and timing before agreeing to proceed.",
    action: { label: "Request a study", href: "/run-a-test" },
  },
];

export default function Page() {
  return (
    <FieldGuide
      section="Pricing"
      title="Workspace access and study costs."
      intro="Start with the public demo or send a brief for a human study. Study pricing depends on the audience, the work and the participant incentives. We confirm the scope and price before work starts."
      actions={[{ href: "/product#walkthrough", label: "Explore the demo" }]}
      aside={<MarginNote label="Public demo"><p>Try the full JobPitch walkthrough without signing in or entering payment details.</p></MarginNote>}
    >
      <EntryList entries={entries} />
    </FieldGuide>
  );
}
