import Link from "next/link";
import { ArrowUpRight, Check, X } from "lucide-react";
import styles from "./DecisionComparison.module.css";

const comparison = [
  ["Brainstorm product ideas", "Explore ideas for your target customers"],
  ["Summarise notes you provide", "Connect interview notes to your idea"],
  ["Draft interview questions", "Tailor questions to specific risks"],
  ["Rank options by your criteria", "Rank options using customer feedback"],
  ["No built-in Startup Graveyard", "Search 300,000 failed startups"],
  ["Find similar teams yourself", "Match startups by market and audience"],
  ["Gather shutdown reports yourself", "Trace risks to original shutdown reports"],
  ["Recruit testers separately", "Find testers who fit your audience"],
  ["Arrange expert calls separately", "Talk to industry experts on Playground Meet"],
  ["Track test results elsewhere", "Keep results beside your next decision"],
];

export function DecisionComparison({ backgroundArtwork = false }: { backgroundArtwork?: boolean }) {
  return (
    <section className={styles.comparisonScene} aria-labelledby="comparison-title">
      <div className={styles.contentSection}>
        <div className={styles.sectionHeader}>
          <h2 id="comparison-title">Make product decisions with evidence.</h2>
          <p className={styles.sectionLead}>Compare a standalone AI chat and decision matrix with Playground’s research tools.</p>
        </div>
        <div className={styles.comparisonCards}>
          <article className={styles.comparisonCard} aria-labelledby="tools-title">
            <h3 id="tools-title">Normal AI chat &amp; decision tools</h3>
            <ul className={styles.comparisonPoints}>
              {comparison.map(([point], index) => (
                <li key={point}>
                  {index < 4 ? <Check size={17} aria-hidden="true" /> : <X className={styles.limit} size={17} aria-hidden="true" />}
                  {point}
                </li>
              ))}
            </ul>
          </article>
          <article className={`${styles.comparisonCard} ${styles.featuredComparison}`} aria-labelledby="playground-comparison-title" data-background-artwork={backgroundArtwork || undefined}>
            <h3 id="playground-comparison-title">Playground Market Intelligence</h3>
            <ul className={styles.comparisonPoints}>
              {comparison.map(([, point]) => (
                <li key={point}><Check size={17} aria-hidden="true" />{point}</li>
              ))}
            </ul>
            <Link href="/join" className={styles.comparisonAction}>
              Test your idea <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
