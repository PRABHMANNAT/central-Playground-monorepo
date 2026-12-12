import { meetUrl } from "@/lib/application-links";
import { EntryList, FieldGuide, MarginNote, pageMetadata } from "@/components/editorial/FieldGuide";

export const metadata = pageMetadata("Human research and pilot customers", "Recruit the right pilot customers, testers and subject-matter experts for interviews and product studies.", "/human-research");

const entries = [
  {
    title: "Define a useful participant",
    text: "Describe the experience that matters, the decision you’re making and what you want the person to try. Recruitment, timing, participant incentives and cost are agreed before a paid study.",
    action: { label: "Write a study brief", href: "/run-a-test" },
  },
  {
    title: "Meet with the participant",
    text: "Use Playground Meet to schedule or join a call. Agree who will join, what will be recorded and how the material may be used before the session.",
    action: { label: "Open Playground Meet", href: meetUrl },
  },
  {
    title: "How Sherlock fits",
    text: "The guided demo shows the proposed shortlist and scheduling handoff. Automated qualification, outreach approval and cross-product booking are planned. An invitation always depends on the participant’s interest and availability.",
    action: { label: "Explore the demo", href: "/product#walkthrough" },
  },
  {
    title: "Take part in studies",
    text: "Tell us about your experience and how you prefer to be reached. We contact applicants about studies that fit their background.",
    action: { label: "Become a tester", href: "/become-a-tester" },
  },
];

export default function Page() {
  return (
    <FieldGuide
      section="Human research"
      title="Who could answer this firsthand?"
      intro="Tell us what someone needs to have done, bought or decided to help with your question. We use that brief to scope a study with prospective customers, testers or industry specialists."
      actions={[{ href: "/run-a-test", label: "Request a study" }]}
      aside={<MarginNote label="Screening question"><p>When did you last choose a tool like this, and who else had a say in the purchase?</p></MarginNote>}
    >
      <EntryList entries={entries} />
    </FieldGuide>
  );
}
