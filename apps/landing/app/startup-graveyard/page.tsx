import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, FileText, MessageCircle, Search, Bookmark } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import home from "../validation.module.css";
import styles from "./archive.module.css";

export const metadata = pageMetadata("Startup Graveyard: learn before you build", "Learn from startup shutdowns and test your idea with real people before you spend months building.", "/startup-graveyard");

const benefits = [
  { icon: "spot-traps", title: "Spot the traps.", text: "See where others got stuck." },
  { icon: "ask-questions", title: "Ask better questions.", text: "Know what to check with customers." },
  { icon: "test-first", title: "Test the risky part first.", text: "Learn before you commit to building." },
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

const toolComparisons = [
  { name: "General AI chat", label: "Explore the possibilities", points: [
    ["Start", "Ask a broad question."], ["Context", "Supply your files and background."],
    ["Research", "Explore explanations and options."], ["Customers", "Bring interview notes to discuss."],
    ["Decision", "Ask for a plan or a summary."], ["Record", "Keep the conversation for reference."],
  ] },
  { name: "Decision-matrix software", label: "Weigh your options", points: [
    ["Start", "Define the options to compare."], ["Context", "Choose your criteria and weights."],
    ["Research", "Add evidence to each criterion."], ["Customers", "Use feedback to adjust your scores."],
    ["Decision", "Rank options against your criteria."], ["Record", "Save the matrix and its inputs."],
  ] },
  { name: "Playground", label: "Built around your next test", points: [
    ["Start", "Bring one doubt about your startup."], ["Context", "Research your market and alternatives."],
    ["Research", "Keep sources beside your findings."], ["Customers", "Plan interviews or a product study."],
    ["Decision", "Choose what to build, change or test."], ["Record", "Save the evidence behind your choice."],
  ] },
];

function StepPreview({ step }: { step: string }) {
  return <div className={`${styles.stepPreview} ${styles[`preview${step}`]}`} aria-hidden="true">
    {step === "01" && <><div className={styles.previewSheet}><span>YOUR NEXT QUESTION</span><strong>Will people pay<br />for this?</strong><div className={styles.previewChips}><i>Pricing</i><i>Early idea</i></div></div><div className={styles.previewSticker}>Start with one doubt.</div></>}
    {step === "02" && <><div className={styles.previewSheet}><span>MARKET NOTES</span><strong>What do people use today?</strong><div className={styles.previewRows}><b><Search size={14} /> Existing tools</b><b><FileText size={14} /> Source notes</b><b><Bookmark size={14} /> Saved alternatives</b></div></div><div className={styles.previewSticker}>Follow the evidence ↗</div></>}
    {step === "03" && <><div className={styles.previewSheet}><span>INTERVIEW BRIEF</span><strong>Tell me about<br />the last time.</strong><div className={styles.previewRows}><b><MessageCircle size={14} /> What did you try?</b><b><MessageCircle size={14} /> What was difficult?</b></div></div><div className={styles.previewSticker}>Listen before you build.</div></>}
    {step === "04" && <><div className={styles.previewSheet}><span>DECISION NOTE</span><strong>Test the import<br />flow first.</strong><div className={styles.previewRows}><b><Check size={14} /> Evidence attached</b><b><Check size={14} /> Next test agreed</b></div></div><div className={styles.previewSticker}>Keep the reason.</div></>}
  </div>;
}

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

      <section className={`${styles.contentSection} ${styles.benefitsSection}`} aria-labelledby="why-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Why this matters</p>
          <h2 id="why-title">Don’t learn everything the hard way.</h2>
        </div>
        <ol className={styles.benefitPath}>{benefits.map(benefit => (
          <li key={benefit.icon}>
            <div className={styles.benefitIcon}><Image src={`/research/startup-graveyard/benefits/${benefit.icon}.webp`} alt="" width={480} height={480} sizes="(max-width: 760px) 100px, 132px" /></div>
            <div><h3>{benefit.title}</h3><p>{benefit.text}</p></div>
          </li>
        ))}</ol>
      </section>

      <section className={styles.contentSection} id="method" aria-labelledby="database-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>The database</p>
          <h2 id="database-title">Building toward 300,000 startup stories.</h2>
          <p className={styles.sectionLead}>We’re documenting company closures and product shutdowns, with a goal of 300,000 startup stories. Every story we publish links to its original sources, so you can see what happened and judge how closely it applies to your business.</p>
          <p className={styles.sectionLead}>Explore the stories with a decision in mind. A founder choosing a price will read the same story differently from a founder choosing a distribution channel.</p>
          <Link className={styles.textLink} href="/contact?topic=correction">Suggest a startup →</Link>
        </div>
      </section>

      <section className={`${styles.contentSection} ${styles.workflowSection}`} id="how-it-works" aria-labelledby="workflow-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>How it works</p>
          <h2 id="workflow-title">Go from “I think” to “I checked.”</h2>
          <p className={styles.sectionLead}>Bring a question about your startup. Playground helps you work through it with market research, customer conversations and a record of what you learned.</p>
        </div>
        <ol className={styles.stepGallery}>{steps.map(step => (
          <li key={step.label}>
            <StepPreview step={step.label} />
            <div className={styles.stepCopy}><span className={styles.stepLabel}>Step {step.label}</span><h3>{step.title}</h3><p>{step.text}</p></div>
          </li>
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
        <div className={styles.toolColumns}>
          {toolComparisons.map(tool => <article key={tool.name} className={tool.name === "Playground" ? styles.playgroundColumn : styles.toolColumn}>
            <p className={styles.toolLabel}>{tool.label}</p>
            <h3>{tool.name}</h3>
            <ul>{tool.points.map(([label, detail]) => <li key={label}><Check size={16} aria-hidden="true" /><span><strong>{label}</strong>{detail}</span></li>)}</ul>
            {tool.name === "Playground" && <Link href="/join" className={styles.panelButton}>Test your idea <ArrowUpRight size={16} aria-hidden="true" /></Link>}
          </article>)}
        </div>
      </section>

      <figure className={styles.demoQuote}>
        <figcaption>
          <span className={styles.quoteAvatar} aria-hidden="true">AB</span>
          <div><strong>Alex Bennett</strong><span>Founder, Wattle Metrics<br />Melbourne, Australia</span><small>Demo testimonial · fictional person and business</small></div>
        </figcaption>
        <blockquote>“We thought the next step was another feature. The better question was whether customers could move their existing work across. That gave us something specific to test.”</blockquote>
      </figure>

      <section className={styles.greenFeature} aria-labelledby="feature-title">
        <div className={styles.decisionVisual} aria-label="Illustrative decision notes">
          <div className={styles.researchWindow}><span>RESEARCH NOTES · EXAMPLE</span><h3>What would make<br />switching easier?</h3><p><Check size={16} aria-hidden="true" /> Ask about existing libraries</p><p><Check size={16} aria-hidden="true" /> Look at the current workaround</p><p><Check size={16} aria-hidden="true" /> Keep the original source</p></div>
          <div className={styles.decisionWindow}><span>NEXT TEST · EXAMPLE</span><h3>Try importing<br />a saved library.</h3><p>Watch where people get stuck.<br />Decide what to change next.</p><div><i>Question</i><i>Evidence</i><i>Decision</i></div></div>
        </div>
        <div className={styles.featureCopy}>
          <p className={styles.eyebrow}>Research that moves with you</p>
          <h2 id="feature-title">From one doubt<br />to a clear next step.</h2>
          <p>Bring your question, source notes and customer feedback together. Keep the reasoning close, so your next decision starts with what you already know.</p>
          <Link href="/demo?view=decisions" className={styles.glassButton}>Open the demo <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <ul><li><Search aria-hidden="true" /> Market research</li><li><MessageCircle aria-hidden="true" /> Customer questions</li><li><FileText aria-hidden="true" /> Source notes</li><li><Bookmark aria-hidden="true" /> Saved decisions</li></ul>
        </div>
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
