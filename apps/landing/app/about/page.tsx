import { EntryList, FieldGuide, MarginNote, pageMetadata } from "@/components/editorial/FieldGuide";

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
  return (
    <FieldGuide
      section="About"
      title="The question comes first."
      intro="A founder can have plenty of feedback and still be unsure what to do on Monday. Playground keeps the product question, its evidence and the next decision together."
      actions={[{ href: "/product", label: "See how Playground works" }]}
      aside={<MarginNote label="Our approach"><p>Write down what would change your mind before you run the test.</p></MarginNote>}
    >
      <EntryList entries={entries} />
    </FieldGuide>
  );
}
