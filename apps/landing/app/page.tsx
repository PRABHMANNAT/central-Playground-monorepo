import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { siteOrigin } from "@/lib/site";
import { FeaturePreviews, PencilIcon } from "./FeaturePreviews";
import { SketchIcon } from "./SketchIcon";
import { ProductRail } from "./ProductRail";
import { SherlockSection } from "./SherlockSection";
import { FounderQuote } from "./FounderQuote";
import { AtlasQuote } from "./AtlasQuote";
import { WorkflowQuote } from "./WorkflowQuote";
import { DecisionComparison } from "./DecisionComparison";
import { ConnectedResearch } from "./ConnectedResearch";
import { TesterMarquee } from "@/components/home/TesterMarquee";
import styles from "./validation.module.css";

const description = "Test a product idea before you build it. Playground combines AI market research, simulated product tests and customer interviews to show you what to build next.";
export const metadata: Metadata = { description, alternates: { canonical: "/" } };

export default function Home() {
  return (
    <main id="main" className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Organization", name: "Playground",
        url: siteOrigin, description, logo: siteOrigin + "/brand/icon-180.png",
      }) }} />
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.heroBackdrop} aria-hidden="true"><Image src="/auth/playground-meadow.webp" alt="" fill priority sizes="100vw" /></div>
        <div className={styles.heroCloudLeft} aria-hidden="true" />
        <div className={styles.heroCloudRight} aria-hidden="true" />
        <div className={styles.heroInner}>
          <h1 id="home-title">Test your idea with real people.</h1>
          <p className={styles.lead}>Find pilot customers, speak with experts in your field and use AI research to decide what to build next.</p>
          <div className={styles.actions}><Link href="/join" className={styles.primary}>Join workspace</Link><Link href="/product#walkthrough" className={styles.secondary}>Explore the demo</Link></div>
        </div>
      </section>

      <section className={styles.possibilities} id="explore-playground" aria-labelledby="possibilities-title">
        <h2 id="possibilities-title">Know your customers. Test your ideas.</h2>
        <nav className={styles.sketchLinks} aria-label="Ways to use Playground">
          <Link href="/human-research"><SketchIcon kind="audience" /><span>Customer discovery</span></Link>
          <Link href="/market-research"><SketchIcon kind="market" /><span>Market research</span></Link>
          <Link href="/simulation-theatre" className={styles.featuredWay}><SketchIcon kind="test" /><span>Product testing</span></Link>
          <Link href="/run-a-test"><SketchIcon kind="pilot" /><span>Pilot studies</span></Link>
          <Link href="/product?view=decisions#walkthrough"><SketchIcon kind="next" /><span>Next steps</span></Link>
        </nav>
      </section>

      <section className={styles.features} id="how-it-works" aria-labelledby="features-title">
        <div className={styles.cloudDecoration} aria-hidden="true" />
        <div className={styles.sectionTitle}>
          <h2 id="features-title">Different ways to test.<br />A clearer picture of what matters.</h2>
          <p>Meet the people, test the experience and connect the evidence.<br className={styles.desktopBreak} /> Three tools that help you turn a promising idea into an informed decision.</p>
        </div>
        <FeaturePreviews />
      </section>

      <FounderQuote />
      <TesterMarquee />

      <SherlockSection />
      <AtlasQuote />

      <ConnectedResearch />

      <ProductRail />

      <WorkflowQuote />

      <DecisionComparison />

      <section className={styles.faqScene} aria-labelledby="faq-title">
        <div className={styles.faqCloud} aria-hidden="true" />
        <div className={styles.faq}>
          <div className={styles.faqIntro}>
            <h2 id="faq-title">Playground FAQ</h2>
            <div className={styles.faqIllustration} aria-hidden="true">
              <Image className={styles.faqArt} src="/tech-solutions/faq-laptop-figure.webp" alt="" width={796} height={1100} sizes="(max-width: 760px) 140px, 220px" />
            </div>
          </div>
          <div className={styles.answers}>
            <details><summary>Do I need a working product?</summary><p>No. Start with an idea and a question you need answered. If you already have a prototype or live page, pick one task you want people to try.</p></details>
            <details><summary>Who can I talk to through Playground?</summary><p>Use Sherlock to find potential customers, pilot testers or people with expertise in your field. Tell it who you need and what you want to learn. You can then invite relevant people to a call on Playground Meet.</p></details>
            <details><summary>When should I use agent testing?</summary><p>Use agents to check a flow like signup before launch and flag steps worth reviewing. Use interviews and pilot tests to see which issues matter to real customers and hear why.</p></details>
            <details><summary>What can I learn in the first 48 hours?</summary><p>We aim to flag the first assumptions or product issues worth checking within 48 hours. A full study takes longer when it involves recruiting and interviewing participants.</p></details>
            <details><summary>What should I include in a study request?</summary><p>Tell us who you want to reach, the question or task you want to test, and when you need to decide. A prototype link is helpful if you have one.</p></details>
            <details><summary>What does Atlas give me?</summary><p>Bring a question about your market or customers. Atlas helps you compare alternatives, review the sources and identify what you still need to test.</p></details>
            <details><summary>Can I try it before requesting a study?</summary><p>Yes. Explore the <Link href="/product#walkthrough">public demo</Link> to see how an example team turns research and pilot feedback into a decision. The demo is open to everyone.</p></details>
          </div>
        </div>
      </section>

      <section className={styles.close} aria-labelledby="home-close-title">
        <div className={styles.cloudDecoration} aria-hidden="true" />
        <PencilIcon kind="decisions" />
        <h2 id="home-close-title">Find out what’s worth building.</h2>
        <p>Bring an idea or prototype. Get feedback before you commit.</p>
        <div className={styles.actions}><Link href="/join" className={styles.primary}>Join workspace</Link><Link href="/run-a-test" className={styles.secondary}>Request a study</Link></div>
      </section>
    </main>
  );
}
