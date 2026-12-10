import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import { DemoConsole } from "@/components/demo/DemoConsole";
import { WorkspacePreview } from "@/components/demo/WorkspacePreview";
import { captureDate, evidence, findings, parseFinding, parseView, reviewSource } from "@/components/demo/walkthrough";
import styles from "@/components/demo/DemoConsole.module.css";
import home from "../validation.module.css";

export const metadata: Metadata = {
  title: "Explore the JobPitch product demo",
  description: "Follow a JobPitch Studio signup finding from its market context and scripted replay to an interview brief and retest.",
  alternates: { canonical: "/demo" },
};

type Query = Promise<{ view?: string; finding?: string }>;

export default async function DemoPage({ searchParams }: { searchParams: Query }) {
  const query = await searchParams;
  return (
    <main id="main" className={`${home.page} ${styles.demoPage}`}>
      <div className={styles.study}>
        <header className={styles.pageIntro} id="signup-study">
          <p className={styles.studyLabel}>JobPitch Studio · Interactive demo</p>
          <h1>Inside a <em>signup study.</em></h1>
          <p>Watch what happens when a visitor starts typing. Inspect two signup issues, then choose what you’d ask a customer.</p>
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
            <Link href={"/demo?finding=" + id + "#study-console"}>Inspect this finding <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </article>)}
        </div>
      </section>
      <section className={styles.workspace} aria-labelledby="workspace-title">
        <div className={styles.workspaceIntro}>
          <h2 id="workspace-title">Take the next question<br />into your workspace.</h2>
          <p>Try a research prompt in the preview below, or start your own study with the signup question from this demo.</p>
          <Link className={home.primary} href="/join?question=signup">Try this in your workspace <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className={styles.workspaceFrame}><WorkspacePreview walkthroughHref="#signup-study" /></div>
      </section>
    </main>
  );
}

