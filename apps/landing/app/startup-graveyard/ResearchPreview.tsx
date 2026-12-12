import Link from "next/link";
import { ArrowUpRight, Files, Layers, MessagesSquare, ScanSearch } from "lucide-react";
import styles from "./archive.module.css";

const brief = [
  { Icon: Layers, label: "Your market", detail: "Who buys your product and what they use today" },
  { Icon: ScanSearch, label: "Similar startups", detail: "Teams that served the same audience or solved the same problem" },
  { Icon: Files, label: "Evidence to review", detail: "Founders’ shutdown notes on pricing, demand and retention" },
];

export default function ResearchPreview() {
  return (
    <section className={styles.researchDemo} aria-labelledby="research-title">
      <div className={styles.demoIntro}>
        <h2 id="research-title">Playground Market Intelligence</h2>
        <p className={styles.subtitle}>What can past startups teach you?</p>
        <ul className={styles.capabilities}>
          <li><strong>Find a match.</strong> Search the Startup Graveyard for teams that faced the same buying decision.</li>
          <li><strong>Check the evidence.</strong> Read why they closed and see which risks apply to your market.</li>
          <li><strong>Plan your next interview.</strong> Ask customers about their last purchase to test your assumptions.</li>
        </ul>
        <Link className={styles.glassButton} href="/demo?view=decisions">See the decision board <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={styles.demoFrame}>
        <div className={styles.demoWindow}>
          <header>Research brief <span>300,000 startups</span></header>
          <ol className={styles.trail}>
            {brief.map(({ Icon, label, detail }) => (
              <li key={label}>
                <span><Icon size={20} aria-hidden="true" /></span>
                <div><strong>{label}</strong><p>{detail}</p></div>
              </li>
            ))}
          </ol>
          <div className={styles.prompt}>
            <strong><MessagesSquare size={17} aria-hidden="true" /> Next interview</strong>
            <p>“What made you choose the product you use today?”</p>
          </div>
        </div>
      </div>
    </section>
  );
}
