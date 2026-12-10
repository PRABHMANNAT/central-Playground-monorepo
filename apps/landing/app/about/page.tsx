import Link from "next/link";
import { PolicyLayout } from "@/components/editorial/PolicyLayout";
import { pageMetadata } from "@/components/editorial/FieldGuide";

export const metadata = pageMetadata("About Playground", "How Playground brings historical evidence, product simulations and first-hand customer research into startup decisions.", "/about");

const entries = [
  {
    title: "Historical evidence",
    text: "A company’s own account puts an outcome in context. We link to the source, distinguish the outcome from our interpretation and make room for corrections.",
    action: { label: "Read the archive method", href: "/startup-graveyard#method" },
  },
  {
    title: "Product behavior",
    text: "A simulation can reveal a confusing step and suggest a better question. We label scripted examples so readers can see how a finding was produced.",
    action: { label: "Explore Simulation Theatre", href: "/simulation-theatre" },
  },
  {
    title: "First-hand research",
    text: "Start with people who have the relevant experience. Give them a task, ask what happened and record the limitations alongside the finding.",
    action: { label: "Read about human research", href: "/human-research" },
  },
];

export default function Page() {
  const sections = entries.map(entry => ({ title: entry.title, content: <><p>{entry.text}</p><Link href={entry.action.href}>{entry.action.label}</Link></> }));
  return <PolicyLayout page="/about" title="The question comes first." intro="A founder can have plenty of feedback and still be unsure what to do on Monday. Playground keeps the product question, its evidence and the next decision together." note="Write down what would change your mind before you run the test." sections={sections} />;
}
