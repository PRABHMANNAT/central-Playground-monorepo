import { productOrigin } from "@/lib/application-links";
import { EntryList, FieldGuide, MarginNote, pageMetadata } from "@/components/editorial/FieldGuide";

export const metadata = pageMetadata("AI Simulation Theatre", "Explore a scripted product-testing scenario, inspect an annotated finding and carry a question into a human study.", "/simulation-theatre");

const entries = [
  {
    title: "Choose the task",
    text: "The Simulation Studio has sample customers and scenarios. Choose who is trying the product and what they need to accomplish.",
    action: { label: "Open the Simulation Studio", href: `${productOrigin}/founder/sandbox` },
  },
  {
    title: "Inspect the finding",
    text: "In the JobPitch walkthrough, the field label disappears on entry. Inspect the annotated screen, then open the report to see the suggested change.",
    action: { label: "Inspect the walkthrough", href: "/product#walkthrough" },
  },
  {
    title: "Check it with people",
    text: "A simulated response gives you a testable hypothesis. Ask a first-time customer to complete the same task and observe whether the problem recurs. Live browser runs for your own URL are planned.",
    action: { label: "Plan a human study", href: "/human-research" },
  },
];

export default function Page() {
  return (
    <FieldGuide
      section="Simulation Theatre"
      title="Watch a product test unfold."
      intro="Give a simulated customer a task, follow the attempt and inspect the moment they need help. The public Theatre uses scripted scenarios you can explore without an account."
      actions={[{ href: "/product#walkthrough", label: "Play the JobPitch demo" }]}
      aside={<MarginNote label="A question to try"><p>Can a first-time visitor tell what belongs in the signup field after they start typing?</p></MarginNote>}
    >
      <EntryList entries={entries} />
    </FieldGuide>
  );
}
