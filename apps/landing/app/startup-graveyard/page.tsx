import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import home from "../validation.module.css";
import styles from "./archive.module.css";

export const metadata = pageMetadata("Startup Graveyard: learn before you build", "Learn from startup shutdowns and test your idea with real people before you spend months building.", "/startup-graveyard");

const benefits = [
  { title: "Spot the traps.", text: "See where others got stuck. Look for the assumptions about customers, pricing or distribution that you need to check." },
  { title: "Ask better questions.", text: "When a product closes, its customers still have a problem to solve. What did they keep? Where did they go next? What would they pay for?" },
  { title: "Test the risky part first.", text: "Use those clues to choose which customers to start with, what to build first, and what to test before you commit." },
];
const steps = [
  { label: "01", title: "Share your doubt.", text: "Will people pay for this? Do they need it often enough? Bring one question you need to answer." },
  { label: "02", title: "Look around.", text: "Use Atlas to research your market and the alternatives customers already use. Read relevant startup stories with your decision in mind." },
  { label: "03", title: "Ask real people.", text: "Talk to people who face the problem today. Ask about what they actually do, or run a product test to see where they get stuck." },
  { label: "04", title: "Decide, and save the reason.", text: "Build it, change it or run another test. Keep the question, evidence and next step together so your team can revisit the decision." },
];
const questions = [
  ["Will this tell me if my startup will succeed?", "No one can promise that. Startup history helps you find questions worth asking. Customer research helps you decide what to check first."],
  ["A similar startup failed. Should I quit?", "Not on that evidence alone. A different time, price or customer can change the result. Look at what happened, then test whether the same conditions apply to you."],
  ["Do I need a finished product?", "No. Bring your idea and one doubt. You can start by researching alternatives or talking to potential customers before you build."],
];

export default function Archive() {
  return (
    <main id="main" className={home.page}>
      <section className={styles.hero} aria-labelledby="archive-title">
        <div className={styles.intro}>
          <h1 id="archive-title">Startup <em>Graveyard</em></h1>
          <p className={styles.heroPromise}>Before you build, see what others tried.</p>
          <p className={styles.lead}>Someone may have tried your idea already. Learn what happened, ask better questions, and test your next move.</p>
          <div className={styles.actions}>
            <Link className={home.primary} href="/join">Test your idea <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <Link className={styles.textLink} href="#how-it-works">See how it works ↓</Link>
          </div>
        </div>
        <Image className={styles.artwork} src="/research/startup-graveyard/churchyard-ink.webp" alt="" fill sizes="100vw" priority />
      </section>

      <section className={styles.contentSection} aria-labelledby="why-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Why this matters</p>
          <h2 id="why-title">Don’t learn everything the hard way.</h2>
        </div>
        <div className={styles.standards}>{benefits.map(benefit => (
          <div key={benefit.title}><h3>{benefit.title}</h3><p>{benefit.text}</p></div>
        ))}</div>
      </section>

      <section className={styles.contentSection} aria-labelledby="database-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>The database</p>
          <h2 id="database-title">Building toward 300,000 startup stories.</h2>
          <p className={styles.sectionLead}>We’re documenting company closures and product shutdowns, with a goal of 300,000 startup stories. Every story we publish links to its original sources, so you can see what happened and judge how closely it applies to your business.</p>
          <p className={styles.sectionLead}>Explore the stories with a decision in mind. A founder choosing a price will read the same story differently from a founder choosing a distribution channel.</p>
          <Link className={styles.textLink} href="/contact?topic=correction">Suggest a startup →</Link>
        </div>
      </section>

      <section className={styles.contentSection} id="how-it-works" aria-labelledby="workflow-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>How it works</p>
          <h2 id="workflow-title">Go from “I think” to “I checked.”</h2>
          <p className={styles.sectionLead}>Bring a question about your startup. Playground helps you work through it with market research, customer conversations and a record of what you learned.</p>
        </div>
        <ol className={`${styles.steps} ${styles.fourSteps}`}>{steps.map(step => (
          <li key={step.label}><span className={styles.stepLabel}>{step.label}</span><h3>{step.title}</h3><p>{step.text}</p></li>
        ))}</ol>
        <p className={styles.note}>As the database grows, our aim is to bring relevant startup stories into this decision workflow.</p>
        <Link className={styles.textLink} href="/demo?view=decisions">See the decision board →</Link>
        <aside className={styles.example} aria-labelledby="example-title">
          <h3 id="example-title">A real case. A decision you can test.</h3>
          <p>If you’re building a read-it-later app, the Pocket shutdown raises a useful question: what did readers want to take with them? Ask former users what they moved and what made switching difficult. Their answers can help you decide whether importing a saved library belongs in your first release.</p>
          <Link href="/startup-graveyard/pocket">Read the Pocket story →</Link>
        </aside>
      </section>

      <section className={styles.contentSection} aria-labelledby="comparison-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Why Playground</p>
          <h2 id="comparison-title">Turn a useful answer into something you can check.</h2>
          <p className={styles.sectionLead}>Playground is built for the moment when research has to become a decision. Should you build it, change it, or run one more test?</p>
        </div>
        <table className={`${styles.comparison} ${styles.simpleComparison}`}>
          <thead><tr><th scope="col">Tool</th><th scope="col">Where it fits</th></tr></thead>
          <tbody>
            <tr><th scope="row">General AI chat</th><td>Explore a broad question, research options and organise the information you provide.</td></tr>
            <tr><th scope="row">Decision-matrix software</th><td>Compare options against criteria your team has already defined.</td></tr>
            <tr><th scope="row">Playground</th><td>Start with a question about your startup, test the assumption with customers, and keep the evidence behind your choice.</td></tr>
          </tbody>
        </table>
      </section>

      <section className={styles.contentSection} aria-labelledby="faq-title">
        <div className={styles.sectionHeader}><p className={styles.eyebrow}>Common questions</p><h2 id="faq-title">Before you start.</h2></div>
        <div className={styles.faqList}>{questions.map(([question, answer]) => (
          <details key={question}><summary>{question}</summary><p>{answer}</p></details>
        ))}</div>
      </section>

      <section className={styles.closing} aria-labelledby="closing-title">
        <p className={styles.eyebrow}>What are you deciding this week?</p>
        <h2 id="closing-title">Test your idea while changing it is still cheap.</h2>
        <p>Bring a question about your product, pricing or market. Start with the evidence you have and find out what you need to learn next.</p>
        <div className={styles.actions}>
          <Link href="/join" className={home.primary}>Start your research <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <Link className={styles.textLink} href="/demo">Explore the demo →</Link>
        </div>
      </section>
    </main>
  );
}
