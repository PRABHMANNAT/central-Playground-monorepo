import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { ArchiveIndex } from "@/components/editorial/ArchiveIndex";
import { EvidenceDesk } from "@/components/editorial/EvidenceDesk";
import { archiveCases } from "@/lib/archive-cases";
import home from "../validation.module.css";
import styles from "./archive.module.css";

export const metadata = pageMetadata("Startup Graveyard", "Learn from sourced startup closures and product shutdowns. Turn each case into a question you can research, simulate and test with customers.", "/startup-graveyard");
const workflow = [
  { label: "01 / Market research", title: "Find the assumption worth checking.", text: "Use a case to ask a sharper question about pricing, distribution or customer demand. Then investigate the alternatives in your market.", href: "/market-research", action: "Explore market research" },
  { label: "02 / Simulation Theatre", title: "Rehearse the difficult questions.", text: "Explore a scripted customer conversation and follow the evidence in the demo. Use it to prepare your own questions. A simulation is a rehearsal, not proof of demand.", href: "/simulation-theatre", action: "Explore the simulation" },
  { label: "03 / Human research", title: "Take the question to real people.", text: "Plan a study around the assumption that matters most. Ask customers about what they actually do, and use their feedback to decide what to test next.", href: "/human-research", action: "Plan an interview" },
];
const comparisons = [
  ["Research", "Explore possible explanations through a conversation.", "Read linked sources and compare alternatives in the market research workflow."],
  ["Assumptions", "Ask for objections and turn them into questions.", "Carry a question from a case into a simulation or a human research brief."],
  ["Validation", "Treat generated answers as hypotheses to investigate.", "Request a study with real people. The demo's scripted sessions remain clearly labelled."],
  ["Next step", "Summarise the discussion into a plan.", "Save evidence and decisions in your workspace, then choose the next test."],
];
export default function Archive() {
  return <main id="main" className={home.page}>
    <section className={styles.hero} aria-labelledby="archive-title">
      <div className={styles.intro}>
        <p className={styles.eyebrow}>Startup Graveyard</p>
        <h1 id="archive-title">Learn from the <br /><em>last chapter.</em></h1>
        <p className={styles.lead}>A product can disappear while its customers still have a job to do. Learn what happened, question your assumptions, and test your next move.</p>
        <div className={styles.actions}><Link className={home.primary} href="/join">Test your startup <ArrowUpRight size={16} aria-hidden="true" /></Link><Link className={styles.textLink} href="#case-files">Browse case files ↓</Link></div>
      </div>
      <Image className={styles.artwork} src="/research/startup-graveyard/forest-cemetery-anime.webp" alt="" fill sizes="100vw" priority />
    </section>
    <section className={styles.contentSection} aria-labelledby="collection-title">
      <div className={styles.sectionHeader}><p className={styles.eyebrow}>The collection</p><h2 id="collection-title">Startup history. Questions for your next decision.</h2><p className={styles.sectionLead}>The public Graveyard is a curated collection of source-linked case files. Each one separates the recorded outcome from our interpretation, then gives you a question to investigate in your own business.</p></div>
      <dl className={styles.facts}>
        <div><dt>{archiveCases.length} public case files</dt><dd>Readable for free, with links to the original announcements.</dd></div>
        <div><dt>First-party sources</dt><dd>Founder accounts, official notices and product updates.</dd></div>
        <div><dt>300,000-story ambition</dt><dd>Our archive target, rather than the number published or analyzed today.</dd></div>
      </dl>
    </section>
    <section className={styles.contentSection} id="case-files" aria-labelledby="case-title">
      <div className={styles.sectionHeader}><p className={styles.eyebrow}>Public case files</p><h2 id="case-title">What happened. What to ask next.</h2><p className={styles.sectionLead}>Read the original accounts of company closures and product shutdowns. A closure is an outcome to understand; it does not establish a single cause of failure.</p></div>
      <ul className={styles.caseGrid}>{archiveCases.map(item => <li key={item.slug}><Link className={styles.caseCard} href={`/startup-graveyard/${item.slug}`}><span className={styles.caseMeta}>{item.year} · {item.outcome}</span><h3>{item.name}</h3><p>{item.summary}</p><span className={styles.caseAction}>Read the case file <ArrowUpRight size={16} aria-hidden="true" /></span></Link></li>)}</ul>
      <ArchiveIndex />
      <p className={styles.inlineCta}>Building in a crowded category? Turn what you read into a question about your own product. <Link href="/demo">Explore the demo →</Link></p>
    </section>
    <EvidenceDesk />
    <section className={styles.contentSection} aria-labelledby="workflow-title">
      <div className={styles.sectionHeader}><p className={styles.eyebrow}>From a case file to your next test</p><h2 id="workflow-title">Make the lesson useful to your startup.</h2><p className={styles.sectionLead}>History gives you a starting question. Playground brings market research, simulation and human feedback into the work of answering it.</p></div>
      <ol className={styles.steps}>{workflow.map(step => <li key={step.label}><span className={styles.stepLabel}>{step.label}</span><h3>{step.title}</h3><p>{step.text}</p><Link href={step.href}>{step.action} <ArrowUpRight size={16} aria-hidden="true" /></Link></li>)}</ol>
    </section>
    <section className={styles.contentSection} aria-labelledby="comparison-title">
      <div className={styles.sectionHeader}><p className={styles.eyebrow}>Beyond the conversation</p><h2 id="comparison-title">Keep the evidence beside the answer.</h2><p className={styles.sectionLead}>A general AI conversation can help you explore an idea. Playground gives that work a place: source-linked research, explicit assumptions, study briefs and saved decisions.</p></div>
      <div className={styles.tableWrap} role="region" aria-label="Research workflow comparison" tabIndex={0}><table className={styles.comparison}><thead><tr><th scope="col">The work</th><th scope="col">In a general AI conversation</th><th scope="col">In Playground</th></tr></thead><tbody>{comparisons.map(([label, conversation, playground]) => <tr key={label}><th scope="row">{label}</th><td>{conversation}</td><td>{playground}</td></tr>)}</tbody></table></div>
      <p className={styles.note}>Neither historical cases nor simulated conversations guarantee an outcome. Customer evidence still needs to come from the market you plan to serve.</p>
    </section>
    <section className={styles.contentSection} id="method" aria-labelledby="method-title">
      <div className={styles.sectionHeader}><p className={styles.eyebrow}>Editorial standards</p><h2 id="method-title">How we verify every public case.</h2></div>
      <div className={styles.standards}>
        <div><h3>Start with the source.</h3><p>Every published case links to a founder account, shutdown notice or official product update. Our interpretation is separate from the recorded facts.</p></div>
        <div><h3>Name the outcome precisely.</h3><p>A product shutdown is different from a company closure. We record them separately, including when a project continues after its company closes.</p></div>
        <div><h3>Keep the record open.</h3><p>Stronger evidence can change a case. If a date, source or interpretation needs attention, <Link href="/contact?topic=correction">send a correction →</Link></p></div>
      </div>
    </section>
    <section className={styles.closing} aria-labelledby="closing-title"><p className={styles.eyebrow}>Your next chapter</p><h2 id="closing-title">Make your next move <br />a better-informed one.</h2><p>Choose one assumption. Gather evidence. Decide what to test before you commit to building.</p><div className={styles.actions}><Link href="/join" className={home.primary}>Join workspace <ArrowUpRight size={16} aria-hidden="true" /></Link><Link className={styles.textLink} href="/demo">Explore the demo →</Link></div></section>
  </main>;
}
