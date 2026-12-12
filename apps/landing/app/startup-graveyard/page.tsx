import quote from "../FounderQuote.module.css";
import ResearchPreview from "./ResearchPreview";
import { PencilIcon } from "../FeaturePreviews";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, FileText, MessageCircle, Search, Bookmark, SearchCheck, MessagesSquare, FlaskConical } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import home from "../validation.module.css";
import styles from "./archive.module.css";

export const metadata = pageMetadata("Startup Graveyard: learn before you build", "Learn from startup shutdowns and test your idea with real people before you spend months building.", "/startup-graveyard");

const benefits = [
  { icon: "spot-traps", title: "What went wrong?", text: "Read the original account." },
  { icon: "ask-questions", title: "Could it happen here?", text: "Compare customers and costs." },
  { icon: "test-first", title: "How can you tell?", text: "Try one task with a customer." },
];
const steps = [
  { label: "01", title: "Pick a case.", text: "Pocket shut down. What happened to the articles people had saved?" },
  { label: "02", title: "Check the source.", text: "Read the export instructions. Which parts of a library could people take with them?" },
  { label: "03", title: "Ask a reader.", text: "Have them show you the last time they moved a reading list. Where did they get stuck?" },
  { label: "04", title: "Test the switch.", text: "Try importing a real list. If readers lose their tags, fix that before adding more features." },
];
const toolComparisons = [
  { name: "AI chat", label: "Explore reasons", points: [
    ["Ask", "Why might readers stay with their current app?"],
    ["Take away", "A list of possible reasons to check in interviews."],
  ] },
  { name: "Decision matrix", label: "Compare options", points: [
    ["Ask", "Should we build an importer or a better reader?"],
    ["Take away", "A ranking based on what matters most to your team."],
  ] },
  { name: "Playground", label: "Test a decision", points: [
    ["Ask", "Can a reader move their library without help?"],
    ["Take away", "A task to try, a record of where readers struggle and a fix to test."],
  ] },
];

function StepPreview({ step }: { step: string }) {
  return <div className={`${styles.stepPreview} ${styles[`preview${step}`]}`} aria-hidden="true">
    {step === "01" && <><div className={styles.previewSheet}><span>YOUR NEXT QUESTION</span><strong>What could readers lose?</strong><div className={styles.previewChips}><i>Pocket</i><i>Reading lists</i></div></div><div className={styles.previewSticker}>Start with one doubt.</div></>}
    {step === "02" && <><div className={styles.previewSheet}><span>MARKET NOTES</span><strong>Can I keep my tags?</strong><div className={styles.previewRows}><b><Search size={14} /> Existing tools</b><b><FileText size={14} /> Source notes</b><b><Bookmark size={14} /> Saved alternatives</b></div></div><div className={styles.previewSticker}>Follow the evidence ↗</div></>}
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
          <p className={styles.lead}>Read why a product shut down. Then ask which risks your idea shares and how you could test them.</p>
          <div className={styles.actions}>
            <Link className={home.primary} href="/join">Test your idea <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <Link className={styles.textLink} href="#how-it-works">See how it works ↓</Link>
          </div>
        </div>
        <Image className={styles.artwork} src="/research/startup-graveyard/churchyard-ink.webp" alt="" fill sizes="100vw" priority />
      </section>

      <section className={`${styles.contentSection} ${styles.benefitsSection}`} aria-labelledby="why-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Reading a case</p>
          <h2 id="why-title">Three questions to ask.</h2>
        </div>
        <ol className={styles.benefitPath}>{benefits.map(benefit => (
          <li key={benefit.icon}>
            <div className={styles.benefitIcon}>{benefit.icon === "spot-traps" ? <SearchCheck aria-hidden="true" /> : benefit.icon === "ask-questions" ? <MessagesSquare aria-hidden="true" /> : <FlaskConical aria-hidden="true" />}</div>
            <div><h3>{benefit.title}</h3><p>{benefit.text}</p></div>
          </li>
        ))}</ol>
      </section>

      <section className={`${styles.contentSection} ${styles.databaseSection}`} id="method" aria-labelledby="database-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>Our archive goal</p>
          <h2 id="database-title">Why did they close?</h2>
          <p className={styles.archiveNumber}>300,000 <span>stories planned</span></p>
          <p className={styles.sectionLead}>We’re collecting shutdown stories one at a time. Each case links to the original announcement so you can check what the company said for yourself.</p>
          <Link className={styles.glassButton} href="/product">Explore Playground <ArrowUpRight size={16} /></Link>
        </div>
        <Image className={styles.statue} src="/research/startup-graveyard/statue-cutout.webp" alt="" width={600} height={900} />
      </section>

      <section className={`${styles.contentSection} ${styles.workflowSection}`} id="how-it-works" aria-labelledby="workflow-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>How it works</p>
          <h2 id="workflow-title">Would your customers switch?</h2>
          <p className={styles.sectionLead}>Imagine you’re building a reading app. Start with the <Link href="/startup-graveyard/pocket">Pocket case file</Link>.</p>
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
          <h2 id="comparison-title">Is switching worth the effort?</h2>
          <p className={styles.sectionLead}>Three ways to tackle the same product question.</p>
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

      <figure className={quote.quote}>
        <blockquote>“We thought readers wanted a faster app. Then we watched one try to move six years of saved articles. We built the importer first.”</blockquote>
        <figcaption><span className={quote.rule} aria-hidden="true" /><div><strong>Alex Bennett</strong><span>Demo testimonial · fictional founder</span></div></figcaption>
      </figure>

      <section className={`${home.close} ${styles.archiveClose}`} aria-labelledby="closing-title">
        <div className={home.cloudDecoration} aria-hidden="true" />
        <PencilIcon kind="decisions" />
        <h2 id="closing-title">What would you<br />test first?</h2>
        <p>Bring one risk from a case file into your own research.</p>
        <div className={home.actions}>
          <Link href="/join" className={home.primary}>Test your idea</Link>
          <Link href="/product#walkthrough" className={home.secondary}>Explore the demo</Link>
        </div>
      </section>
    </main>
  );
}
