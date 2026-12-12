import Link from "next/link";
import { ArrowUpRight, Compass, Files, Layers, ScanSearch } from "lucide-react";
import styles from "./archive.module.css";

export default function ResearchPreview() {
  return (
    <section className={styles.researchDemo} aria-labelledby="research-title">
      <div className={styles.demoIntro}>
        <h2 id="research-title"><span className={styles.researchBrand}>Playground</span>{" "}Market Intelligence</h2>
        <p className={styles.subtitle}>What can past startups teach you?</p>
        <ul className={styles.capabilities}>
          <li><strong>Define your market.</strong> Identify who buys, what they use today and where their needs go unmet.</li>
          <li><strong>Find patterns.</strong> Compare competitors and check what past startups learned about pricing, demand and retention.</li>
          <li><strong>Decide what to test.</strong> Use the evidence to choose which assumption to check before you build.</li>
        </ul>
        <Link className={styles.glassButton} href="/demo?view=decisions">See the decision board <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className={styles.demoFrame}>
        <div className={styles.demoWindow}>
          <figure className={styles.researchFigure}>
            <figcaption>Market research flow <span>300,000 startups</span></figcaption>
            <div className={styles.researchFlow}>
              <div className={`${styles.flowNode} ${styles.marketNode}`}>
                <Layers size={19} aria-hidden="true" />
                <strong>Your market</strong>
                <p>Audience and what they use today</p>
              </div>
              <div className={styles.evidenceBranches}>
                <div className={`${styles.flowNode} ${styles.caseNode}`}>
                  <Files size={19} aria-hidden="true" />
                  <strong>Startup outcomes</strong>
                  <p>What worked and where teams got stuck</p>
                </div>
                <div className={`${styles.flowNode} ${styles.signalNode}`}>
                  <ScanSearch size={19} aria-hidden="true" />
                  <strong>Market signals</strong>
                  <p>Competitors, pricing and demand</p>
                </div>
              </div>
              <div className={`${styles.flowNode} ${styles.decisionNode}`}>
                <Compass size={19} aria-hidden="true" />
                <strong>What to test</strong>
                <p>The assumption that could change your plan</p>
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
