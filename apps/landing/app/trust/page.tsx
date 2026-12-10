import Link from "next/link";
import { PolicyLayout } from "@/components/editorial/PolicyLayout";
import { pageMetadata } from "@/components/editorial/FieldGuide";

export const metadata = pageMetadata("Trust and research practices", "Learn which evidence Playground uses, how examples are labeled and how to raise data or research concerns.", "/trust");

const entries = [
  {
    title: "Published case files",
    text: "Archive entries quote or paraphrase the organization’s public account and link to the source. Each file identifies the event date and separates the editorial research question.",
    action: { label: "Read our method", href: "/startup-graveyard#method" },
  },
  {
    title: "Demonstrations",
    text: "The public JobPitch walkthrough is scripted. Its scenes and participant examples illustrate the workflow. Actual research reports depend on the scope and evidence of the study.",
    action: { label: "Explore the demo", href: "/demo" },
  },
  {
    title: "Meet sessions",
    text: "Agree on the session purpose, recording and who can access the results before you start. Hosts should explain any recording, transcription or sharing and collect permission for the intended use.",
    action: { label: "Read the privacy notice", href: "/privacy" },
  },
  {
    title: "Report a concern",
    text: "For a correction, privacy request or security concern, send the page and a short description. Keep passwords, private records and access tokens out of the message.",
    action: { label: "Contact the team", href: "/contact" },
  },
];

export default function Page() {
  const sections = entries.map(entry => ({ title: entry.title, content: <><p>{entry.text}</p><Link href={entry.action.href}>{entry.action.label}</Link></> }));
  return <PolicyLayout page="/trust" title="Where the evidence comes from." intro="A source, a simulation and a conversation each tell you something different. Playground identifies the type of evidence beside the finding so you can judge what it supports." note="Look for the original source, the task that was attempted and the question still open." sections={sections} />;
}
