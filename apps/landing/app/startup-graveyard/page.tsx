import ResearchPreview from "./ResearchPreview";
import { PencilIcon } from "../FeaturePreviews";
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
  { label: "01", title: "Share your doubt.", text: "Bring one question you need to answer." },
  { label: "02", title: "Look around.", text: "Research your market and the alternatives people use today." },
  { label: "03", title: "Ask real people.", text: "Ask about the last time they faced the problem." },
  { label: "04", title: "Save your decision.", text: "Build, change or test again. Keep the evidence with your choice." },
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
    <main id="main" className={`${home.page} ${styles.archivePage}`}>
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
            <div className={styles.benefitIcon}><PencilIcon kind={benefit.icon === "spot-traps" ? "market" : benefit.icon === "ask-questions" ? "audience" : "test"} /></div>
            <div><h3>{benefit.title}</h3><p>{benefit.text}</p></div>
          </li>
        ))}</ol>
      </section>

      <section className={`${styles.contentSection} ${styles.databaseSection}`} id="method" aria-labelledby="database-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>The database</p>
          <h2 id="database-title">Past attempts. Future possibilities.</h2>
          <p className={styles.archiveNumber}>300,000 <span>stories is our goal</span></p>
          <p className={styles.sectionLead}>We’re documenting startup closures and product shutdowns. Every published story links to original sources, so you can decide what applies to your idea.</p>
          <Link className={styles.glassButton} href="/contact?topic=correction">Suggest a startup <ArrowUpRight size={16} /></Link>
        </div>
        <Image className={styles.statue} src="/research/startup-graveyard/statue-cutout.webp" alt="" width={600} height={900} />
      </section>

      <section className={`${styles.contentSection} ${styles.workflowSection}`} id="how-it-works" aria-labelledby="workflow-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>How it works</p>
          <h2 id="workflow-title">Go from “I think” to “I checked.”</h2>
          <p className={styles.sectionLead}>One question. Four steps toward a better decision.</p>
        </div>
        <ol className={styles.stepGallery}>{steps.map(step => (
          <li key={step.label}>
            <StepPreview step={step.label} />
            <div className={styles.stepCopy}><span className={styles.stepLabel}>Step {step.label}</span><h3>{step.title}</h3><p>{step.text}</p></div>
          </li>
        ))}</ol>
      </section>
      <ResearchPreview />

      <section className={styles.contentSection} aria-labelledby="comparison-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Why Playground</p>
          <h2 id="comparison-title">Find your next move.</h2>
          <p className={styles.sectionLead}>Explore. Compare. Put your idea to the test.</p>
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
        <blockquote>“We stopped adding features and found the next thing to test.”</blockquote>
      </figure>

      <section className={styles.photoFeature} aria-labelledby="feature-title">
        <Image src="/research/startup-graveyard/research-desk.webp" alt="" fill sizes="100vw" />
        <div><p className={styles.eyebrow}>Keep the whole picture</p><h2 id="feature-title">Your research.<br />A clearer direction.</h2><p>Bring source notes and customer feedback together. Keep the evidence close to your next decision.</p><Link href="/demo?view=decisions" className={styles.glassButton}>Explore the workspace <ArrowUpRight size={17} /></Link></div>
      </section>

      <section className={styles.startBanner}>
        <div><h2>Let’s find your next step.</h2><p>Bring an idea. Start with one question.</p></div>
        <Link href="/join" className={styles.glassButton}>Start your research <ArrowUpRight size={17} /></Link>
      </section>
      <section className={`${home.close} ${styles.archiveClose}`} aria-labelledby="closing-title">
        <div className={home.cloudDecoration} aria-hidden="true" />
        <PencilIcon kind="decisions" />
        <h2 id="closing-title">The next chapter<br />starts with a good test.</h2>
        <p>Learn from the past. Build with a clearer purpose.</p>
        <div className={home.actions}>
          <Link href="/join" className={home.primary}>Test your idea</Link>
          <Link href="/demo" className={home.secondary}>Explore the demo</Link>
        </div>
      </section>
    </main>
  );
}
