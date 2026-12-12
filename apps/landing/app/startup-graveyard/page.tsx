import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, X } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { PencilIcon } from "../FeaturePreviews";
import quote from "../FounderQuote.module.css";
import { SketchIcon } from "../SketchIcon";
import home from "../validation.module.css";
import ResearchPreview from "./ResearchPreview";
import styles from "./archive.module.css";

export const metadata = pageMetadata("Startup Graveyard: learn before you build", "Learn from startup shutdowns and test your idea with real people before you spend months building.", "/startup-graveyard");

const caseQuestions = [
  { icon: "market", title: "Find similar startups", text: "Tell Playground what you sell and who buys it. It looks for startups that served similar customers." },
  { icon: "audience", title: "Compare the risks", text: "Playground points to the original shutdown notes so you can see where your business differs and which risks you share." },
  { icon: "test", title: "Choose a test", text: "Playground suggests a task for a customer to try. Watch where they get stuck before you spend time building a fix." },
] as const;
const steps = [
  {
    image: "idea",
    title: "Describe your idea",
    text: "Tell Playground who you’re building for, what they do today and why they’d switch.",
  },
  {
    image: "compare",
    title: "Compare similar startups",
    text: "See what worked for successful teams and where others went wrong. Playground suggests which risk to test first.",
  },
  {
    image: "expert",
    title: "Meet an industry expert",
    text: "Find a specialist in your field and talk on Playground Meet. Ask what would stop a customer from buying.",
  },
  {
    image: "launch",
    title: "Check before launch",
    text: "Have AI agents flag errors in your prototype. Test the fixes with customers and use their results to decide when to launch.",
  },
];
const comparison = [
  ["Brainstorm product ideas", "Explore ideas for your target customers"],
  ["Summarise notes you provide", "Connect interview notes to your idea"],
  ["Draft interview questions", "Tailor questions to specific risks"],
  ["Rank options by your criteria", "Rank options using customer feedback"],
  ["No built-in Startup Graveyard", "Search 300,000 failed startups"],
  ["Find similar teams yourself", "Match startups by market and audience"],
  ["Gather shutdown reports yourself", "Trace risks to original shutdown reports"],
  ["Recruit testers separately", "Find testers who fit your audience"],
  ["Arrange expert calls separately", "Talk to industry experts on Playground Meet"],
  ["Track test results elsewhere", "Keep results beside your next decision"],
];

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
          <p id="database-title" className={styles.archiveNumber}>300,000 <span>failed startups</span></p>
          <p className={styles.sectionLead}>Playground’s decision engine draws directly on the Startup Graveyard database of 300,000 failed startups. Compare your idea with what other teams tried, spot costly mistakes and decide what to test before you spend time and money building it.</p>
          <Link className={styles.glassButton} href="/join">Try Playground <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
        <Image className={styles.statue} src="/research/startup-graveyard/statue-cutout.webp" alt="" width={600} height={900} />
      </section>

      <section className={`${styles.contentSection} ${styles.caseQuestions}`} aria-labelledby="case-questions-title">
        <h2 id="case-questions-title">How Playground uses the Startup Graveyard for you</h2>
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

      <figure className={`${quote.quote} ${styles.atlasQuote}`}>
        <blockquote>“Playground showed us where similar startups got stuck. We changed our plan before spending $80,000.”</blockquote>
        <figcaption>
          <span className={quote.rule} aria-hidden="true" />
          <div><strong>Gagan</strong><span>Marketing at FieldsAI</span></div>
          <Image className={quote.avatar} src="/research/startup-graveyard/gagan.png" alt="" width={45} height={45} />
        </figcaption>
      </figure>

      <section className={`${styles.contentSection} ${styles.workflowSection}`} id="how-it-works" aria-labelledby="workflow-title">
        <div className={styles.sectionHeader}>
          <p className={styles.eyebrow}>How it works</p>
          <h2 id="workflow-title">Is your idea ready to launch?</h2>
          <p className={styles.sectionLead}>Use startup history, expert advice and customer feedback to decide what to build, change or leave out.</p>
        </div>
        <ol className={styles.stepGallery} role="list">
          {steps.map(({ image, title, text }, index) => (
            <li key={image}>
              <div className={styles.stepCopy}>
                <span className={styles.stepLabel}>Step 0{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              <Image
                className={styles.stepArt}
                src={`/research/startup-graveyard/workflow/${image}.webp`}
                alt=""
                width={448}
                height={448}
                unoptimized
              />
            </li>
          ))}
        </ol>
      </section>
      <ResearchPreview />

      <section className={styles.comparisonScene} aria-labelledby="comparison-title">
        <div className={styles.contentSection}>
          <div className={styles.sectionHeader}>
            <h2 id="comparison-title">How will you know what to build?</h2>
            <p className={styles.sectionLead}>Compare a standalone AI chat and decision matrix with Playground’s research tools.</p>
          </div>
          <div className={styles.comparisonCards}>
            <article className={styles.comparisonCard} aria-labelledby="tools-title">
              <h3 id="tools-title">AI chat &amp; decision tools</h3>
              <ul className={styles.comparisonPoints}>
                {comparison.map(([point], index) => (
                  <li key={point}>
                    {index < 4 ? <Check size={17} aria-hidden="true" /> : <X className={styles.limit} size={17} aria-hidden="true" />}
                    {point}
                  </li>
                ))}
              </ul>
            </article>
            <article className={`${styles.comparisonCard} ${styles.featuredComparison}`} aria-labelledby="playground-comparison-title">
              <h3 id="playground-comparison-title">Playground Market Intelligence</h3>
              <ul className={styles.comparisonPoints}>
                {comparison.map(([, point]) => (
                  <li key={point}><Check size={17} aria-hidden="true" />{point}</li>
                ))}
              </ul>
              <Link href="/join" className={styles.comparisonAction}>
                Test your idea <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </article>
          </div>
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
