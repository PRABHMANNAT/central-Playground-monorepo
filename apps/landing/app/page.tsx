import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { WorkspacePreview } from "@/components/demo/WorkspacePreview";
import { siteOrigin } from "@/lib/site";
import { HeroShowcase } from "./HeroShowcase";
import { FeaturePreviews, PencilIcon } from "./FeaturePreviews";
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
        <div className={styles.heroBackdrop} aria-hidden="true"><Image src="/research/validation-garden.webp" alt="" fill priority sizes="100vw" /></div>
        <div className={styles.heroInner}>
          <h1 id="home-title">A little curiosity.<br />A better next move.</h1>
          <p className={styles.lead}>Product testing for the things you’re about to launch.<br className={styles.desktopBreak} /> Find your customers, test your ideas and know what to build next.</p>
          <div className={styles.actions}><Link href="/join" className={styles.primary}>Join workspace</Link><Link href="/demo" className={styles.secondary}>Explore the demo</Link></div>
        </div>
        <HeroShowcase />
        <p className={styles.heroNote}>Human insight and AI research, working on the same question.</p>
      </section>

      <section className={styles.possibilities} aria-labelledby="possibilities-title">
        <h2 id="possibilities-title">For the idea on your mind.<br />And the questions that come with it.</h2>
        <nav className={styles.sketchLinks} aria-label="Explore Playground features">
          <Link href="#sherlock"><PencilIcon kind="audience" /><span>Find your audience</span></Link>
          <Link href="#agent-testing"><PencilIcon kind="test" /><span>Test your product</span></Link>
          <Link href="/market-research"><PencilIcon kind="market" /><span>Explore your market</span></Link>
          <Link href="#atlas"><PencilIcon kind="evidence" /><span>Keep the evidence</span></Link>
          <Link href="/demo?view=decisions"><PencilIcon kind="decisions" /><span>Decide what’s next</span></Link>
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

      <section className={styles.workspace} aria-labelledby="workspace-title">
        <div className={styles.sectionTitle}>
          <h2 id="workspace-title">All the thinking.<br />Together in one place.</h2>
          <p>Research shouldn’t disappear into another document.<br className={styles.desktopBreak} /> Keep your questions, findings and next decisions in a shared workspace.</p>
          <Link href="/demo" className={styles.textLink}>Take a look inside</Link>
        </div>
        <div className={styles.workspaceFrame}><WorkspacePreview /></div>
      </section>

      <section className={styles.study} aria-labelledby="study-title">
        <div className={styles.studyImage}><Image src="/research/research-studio.webp" alt="Illustrated research desk with product sketches and notes" fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
        <div className={styles.studyCopy}>
          <h2 id="study-title">Big ambitions.<br />Better questions.</h2>
          <p>Whether you’re a founder with a first idea or a product team planning your next release, start with the assumption you can’t afford to get wrong.</p>
          <dl>
            <div><dt>Before you build</dt><dd>Who needs this, and what do they use today?</dd></div>
            <div><dt>Before you launch</dt><dd>Can someone use it without your help?</dd></div>
            <div><dt>Before you go further</dt><dd>What’s worth improving, and what should you leave behind?</dd></div>
          </dl>
          <Link href="/run-a-test" className={styles.textLink}>Tell us what you’re working on</Link>
        </div>
      </section>

      <section className={styles.archive} aria-labelledby="archive-title">
        <div className={styles.archiveHeading}><h2 id="archive-title">Some lessons are<br />already out there.</h2><p>The Startup Graveyard collects the stories behind products that shut down. Read what happened before you make your next bet.</p><Link href="/startup-graveyard" className={styles.textLink}>Explore the Startup Graveyard</Link></div>
        <div className={styles.archiveRecords}>
          <Link href="/startup-graveyard/pocket"><span>2025</span><h3>Pocket</h3><p>Product shutdown</p><span className={styles.recordLink}>Read the case file</span></Link>
          <Link href="/startup-graveyard/rethinkdb"><span>2016</span><h3>RethinkDB</h3><p>Company closure</p><span className={styles.recordLink}>Read the case file</span></Link>
        </div>
      </section>

      <section className={styles.faq} aria-labelledby="faq-title">
        <h2 id="faq-title">A few things you<br />might be wondering.</h2>
        <div className={styles.answers}>
          <details><summary>Do I need a working product?</summary><p>No. Start with an idea and a question about the market, or bring a prototype or live page to test a specific task.</p></details>
          <details><summary>Are agent tests the same as human feedback?</summary><p>No. Agent tests help identify possible friction. Interviews and pilot tests with people help you understand whether those findings matter to your customers.</p></details>
          <details><summary>What does the 48-hour target cover?</summary><p>Our aim is to surface the first weak assumptions or product problems within 48 hours. A full study takes longer depending on the scope and participant recruitment.</p></details>
          <details><summary>Can I try it before requesting a study?</summary><p>Yes. Explore the <Link href="/demo">public demo</Link> to follow an example project from research to its decision board. No account is required.</p></details>
        </div>
      </section>

      <section className={styles.close}>
        <div className={styles.cloudDecoration} aria-hidden="true" />
        <PencilIcon kind="decisions" />
        <h2>Your next idea<br />deserves a good test.</h2>
        <p>Bring your question. Find a better way forward.</p>
        <div className={styles.actions}><Link href="/join" className={styles.primary}>Join workspace</Link><Link href="/run-a-test" className={styles.secondary}>Request a study</Link></div>
      </section>
    </main>
  );
}
