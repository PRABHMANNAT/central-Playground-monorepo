import { productOrigin } from "@/lib/application-links";
import { EntryList, FieldGuide, MarginNote, pageMetadata } from "@/components/editorial/FieldGuide";

export const metadata = pageMetadata("Market research for founders", "Compare competitors and historical startup outcomes, then carry a sourced observation into a pilot interview.", "/market-research");

const entries = [
  {
    title: "Company comparisons",
    text: "The research workspace includes curated examples with a market observation and a link to the company. Follow it to check the scope, audience and current offer.",
    action: { label: "Open market research", href: `${productOrigin}/founder/research` },
  },
  {
    title: "The Startup Graveyard",
    text: "Read the original announcements behind company closures and product shutdowns. Look for the decision a founder faced and what you would need to test in your own market.",
    action: { label: "Read the case files", href: "/startup-graveyard" },
  },
  {
    title: "Competitor watchlists",
    text: "Save a supported pricing source in your workspace. Open a dated observation, compare it with the previous edition, and check the original page.",
    action: { label: "Open your watchlist", href: "/workspace/watchlist" },
  },
];

export default function Page() {
  return (
    <FieldGuide
      section="Market research"
      title="Who else has tried this?"
      intro="Start with what another company actually offered. Open the source, compare its approach with yours and turn the difference into a question for a potential customer."
      actions={[{ href: `${productOrigin}/founder/market`, label: "Explore the company index" }]}
      aside={<MarginNote label="From the company index"><p>In the home monitoring example, a virtual-care product raises a practical question. Who walks the patient through the first home exam?</p></MarginNote>}
    >
      <EntryList entries={entries} />
    </FieldGuide>
  );
}
