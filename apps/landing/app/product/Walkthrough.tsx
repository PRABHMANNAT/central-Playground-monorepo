import Link from "next/link";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import { DemoConsole } from "@/components/demo/DemoConsole";
import { captureDate, evidence, findings, parseFinding, parseView, reviewSource } from "@/components/demo/walkthrough";
import styles from "@/components/demo/DemoConsole.module.css";
import home from "../validation.module.css";

export function Walkthrough({ query }: { query: { view?: string; finding?: string } }) {
  return <section id="walkthrough" aria-labelledby="study-title" className={styles.demoPage}>
      <div className={styles.study}>
        <header className={styles.pageIntro} id="signup-study">
          <p className={styles.studyLabel}>JobPitch Studio · Illustrative demo</p>
          <h2 id="study-title">Inside a <em>signup study.</em></h2>
          <p>Follow a scripted signup, inspect two issues and decide what to test with a real customer. All sample conversations and decisions are illustrative.</p>
          <div className={home.actions}>
            <a className={home.primary} href="#study-console"><Play size={15} aria-hidden="true" /> Explore the study</a>
            <a className={home.secondary} href="#session-report">Read the findings <ArrowDown size={15} aria-hidden="true" /></a>
          </div>
        </header>
        <div className={styles.stage} id="study-console">
          <DemoConsole key={(query.view ?? "") + "/" + (query.finding ?? "")} initialInspected={Boolean(query.finding)} initialView={query.finding ? "theatre" : parseView(query.view)} initialFinding={parseFinding(query.finding)} />
        </div>
      </div>
      <section className={styles.report} id="session-report" aria-labelledby="report-heading">
        <div>
          <h2 id="report-heading">The signup findings.</h2>
          <p>We captured JobPitch Studio’s public pages on {captureDate}. The replay shows two moments to revisit with customers.</p>
          <a href={reviewSource}>Open the original research <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        <div className={styles.reportRows}>
          {findings.map((id) => <article key={id}>
            <span className={styles.timecode}><Play size={12} aria-hidden="true" />00:{String(evidence[id].at).padStart(2, "0")}</span>
            <h3>{evidence[id].title}</h3>
            <p>{evidence[id].observation}</p><p>{evidence[id].action}</p>
            <Link href={"/product?finding=" + id + "#walkthrough"}>Inspect this finding <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </article>)}
        </div>
        <Link href="/join?question=signup">Try this in your workspace <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </section>
  </section>;
}
