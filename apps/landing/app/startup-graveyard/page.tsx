import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Check, FileText, MessageCircle, Minus, Plus, Search } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { PencilIcon } from "../FeaturePreviews";
import quote from "../FounderQuote.module.css";
import { SketchIcon } from "../SketchIcon";
import home from "../validation.module.css";
import ResearchPreview from "./ResearchPreview";
import styles from "./archive.module.css";

export const metadata = pageMetadata("Startup Graveyard: learn before you build", "Learn from startup shutdowns and test your idea with real people before you spend months building.", "/startup-graveyard");

const caseQuestions = [
  { icon: "market", title: "What went wrong?", text: "Read the original account and look for what the team learned too late." },
  { icon: "audience", title: "Could it happen here?", text: "Compare who you’re building for, what they use today and what it costs to serve them." },
  { icon: "test", title: "How can you tell?", text: "Pick one risk and watch a customer try the task it could affect." },
] as const;
const steps = [
  { label: "01", title: "Pick a case.", text: "Pocket shut down. What happened to the articles people had saved?" },
  { label: "02", title: "Check the source.", text: "Read the export instructions. Which parts of a library could people take with them?" },
  { label: "03", title: "Ask a reader.", text: "Have them show you the last time they moved a reading list. Where did they get stuck?" },
  { label: "04", title: "Test the switch.", text: "Try importing a real list. If readers lose their tags, fix that before adding more features." },
];
const comparisonTools = [
  { name: "AI chat", strength: "Quickly generates interview questions and possible reasons readers stay.", limit: "You still have to check which reasons apply to your readers." },
  { name: "Decision matrix", strength: "Makes trade-offs between an importer and a better reader explicit.", limit: "The ranking depends on the evidence behind your scores." },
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

      <figure className={`${quote.quote} ${styles.atlasQuote}`}>
        <blockquote>“Atlas pulled up startups that had tried our idea and showed us what to test. We changed the plan before spending $80,000. It was fucking crazy.”</blockquote>
        <figcaption>
          <span className={quote.rule} aria-hidden="true" />
          <div><strong>Alex Bennett</strong><span>Illustrative Atlas scenario · fictional founder</span></div>
        </figcaption>
      </figure>

      <section className={`${styles.contentSection} ${styles.caseQuestions}`} aria-labelledby="case-questions-title">
        <h2 id="case-questions-title">Three questions to ask when reading a case.</h2>
        <ol className={styles.questionPath}>
          {caseQuestions.map(({ icon, title, text }) => (
            <li key={icon}>
              <SketchIcon kind={icon} />
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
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
          <h2 id="comparison-title">Which feature should you build first?</h2>
          <p className={styles.sectionLead}>Before you choose, find out what would make a reader switch.</p>
        </div>
        <div className={styles.comparisonCards}>
          <article className={styles.comparisonCard} aria-labelledby="chat-matrix-title">
            <h3 id="chat-matrix-title">AI chat + decision matrix</h3>
            <dl className={styles.comparisonPoints}>
              {comparisonTools.map(({ name, strength, limit }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd><Plus size={16} aria-hidden="true" />{strength}</dd>
                  <dd><Minus className={styles.limit} size={16} aria-hidden="true" />{limit}</dd>
                </div>
              ))}
            </dl>
          </article>
          <article className={`${styles.comparisonCard} ${styles.featuredComparison}`} aria-labelledby="playground-comparison-title">
            <h3 id="playground-comparison-title">Playground</h3>
            <dl className={styles.comparisonPoints}>
              <div>
                <dt>Find a risk worth testing</dt>
                <dd><Check size={16} aria-hidden="true" />Bring your idea to Atlas and use startup cases to choose a question.</dd>
              </div>
              <div>
                <dt>Watch someone try it</dt>
                <dd><Check size={16} aria-hidden="true" />Ask a reader to import a saved library. If their tags vanish, you know what to fix first.</dd>
              </div>
            </dl>
            <Link href="/join" className={styles.comparisonAction}>
              Test your idea <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      <section className={`${home.close} ${styles.archiveClose}`} aria-labelledby="closing-title">
        <div className={home.cloudDecoration} aria-hidden="true" />
        <PencilIcon kind="decisions" />
        <h2 id="closing-title">What would you<br />test first?</h2>
        <p>Bring one risk from a case file into your own research.</p>
        <div className={home.actions}>
          <Link href="/join" className={home.primary}>Test your idea</Link>
          <Link href="/demo" className={home.secondary}>Explore the demo</Link>
        </div>
      </section>
    </main>
  );
}
