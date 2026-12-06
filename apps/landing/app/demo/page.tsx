import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DemoConsole } from "@/components/demo/DemoConsole";
import { captureDate, evidence, findings, parseFinding, parseView, reviewSource } from "@/components/demo/walkthrough";
import styles from "@/components/demo/DemoConsole.module.css";

export const metadata: Metadata = {
  title: "Explore the JobPitch product demo",
  description: "Follow a JobPitch Studio signup finding from its market context and scripted replay to an interview brief and retest.",
  alternates: { canonical: "/demo" },
};

type Query = Promise<{ view?: string; finding?: string }>;

export default async function DemoPage({ searchParams }: { searchParams: Query }) {
  const query = await searchParams;
  return (
    <main id="main" className={styles.demoPage}>
      <header className={styles.pageIntro}>
        <h1>Inside a signup study.</h1>
        <p>Follow one JobPitch Studio finding from the first browser check to the next customer interview.</p>
      </header>
      <DemoConsole key={(query.view ?? "") + "/" + (query.finding ?? "")} initialInspected={Boolean(query.finding)} initialView={query.finding ? "theatre" : parseView(query.view)} initialFinding={parseFinding(query.finding)} />
      <section className={styles.report} id="session-report" aria-labelledby="report-heading">
        <div>
          <p className={styles.eyebrow}>JobPitch Studio / Text report</p>
          <h2 id="report-heading">The signup findings.</h2>
          <p>Based on the public pages captured on {captureDate}. The walkthrough recreates the observations with scripted input. The impact on customers still needs a human test.</p>
          <a href={reviewSource}>Open the original research <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        <div className={styles.reportRows}>
          {findings.map((id) => <article key={id}>
            <h3>{evidence[id].title}</h3>
            <p>{evidence[id].observation}</p><p>{evidence[id].action}</p>
            <Link href={"/demo?finding=" + id}>Open finding at 00:{String(evidence[id].at).padStart(2, "0")} <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </article>)}
          <Link className={styles.join} href="/join?question=signup">Try this in your workspace <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </main>
  );
}

