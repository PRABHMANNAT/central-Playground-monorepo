import { EntryList, FieldGuide, MarginNote, pageMetadata } from "@/components/editorial/FieldGuide";

export const metadata = pageMetadata("The Playground workspace", "One workspace for your market, product tests, customer research and startup decisions.", "/product");

const entries = [
  {
    title: "Study the market",
    text: "Compare alternatives, inspect the original source and write down what it suggests about your own product. Keep historical cases close to the current competitors.",
    action: { label: "See market research", href: "/market-research" },
  },
  {
    title: "Try the journey",
    text: "Play through a simulated signup and select the field that caused the problem. Read the observation beside the proposed change.",
    action: { label: "Visit Simulation Theatre", href: "/simulation-theatre" },
  },
  {
    title: "Ask a customer",
    text: "Turn the open question into a study brief, recruit people who fit and use Playground Meet for the conversation.",
    action: { label: "Find pilot customers", href: "/human-research" },
  },
  {
    title: "Keep track of the decision",
    text: "Use your taskboard to move a question from investigation through testing to a decision. Keep an owner, the evidence and a date to revisit the choice.",
    action: { label: "Join workspace", href: "/join" },
  },
];

export default function Page() {
  return (
    <FieldGuide
      section="Product"
      title="What should you test next?"
      intro="Bring the question you’re deciding this week. Look at what other companies tried, watch someone attempt a task, then find a customer who can tell you what the evidence missed."
      actions={[{ href: "/demo", label: "Explore the demo" }]}
      aside={<MarginNote label="In the workspace"><p>Socrates follows the question. Sherlock helps you find the right person to ask.</p></MarginNote>}
    >
      <EntryList entries={entries} />
    </FieldGuide>
  );
}
