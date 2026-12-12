import Image from "next/image";
import Link from "next/link";
import { WorkspacePreview } from "@/components/demo/WorkspacePreview";
import styles from "./concept.module.css";

export const metadata = {
  title: "A clearer way to build",
  description: "Explore Playground's product research workspace.",
  robots: { index: false, follow: false },
};

export default function PlaygroundConcept() {
  return <main id="main" className={styles.page}>
    <section className={styles.hero}>
      <div className={styles.wrap}>
        <p className={styles.small}>Playground for product teams</p>
        <h1>Good ideas get better with evidence.</h1>
        <p>Bring market research, product tests and conversations together. Make the next decision with a clearer picture of the people you’re building for.</p>
        <div className={styles.actions}><Link href="/join" className={styles.button}>Start a workspace</Link><Link href="/product#walkthrough" className={styles.link}>Explore an example</Link></div>
      </div>
      <div className={styles.image}><Image src="/research/research-studio.webp" alt="" fill sizes="100vw" priority /></div>
    </section>
    <section className={styles.section} id="research">
      <div className={styles.wrap}>
        <div className={styles.heading}><h2>Every question has somewhere to start.</h2><p>Choose the research that fits your next decision. Keep the findings together as the picture changes.</p></div>
        <div className={styles.methods}>
          <article><span>Research</span><h3>Understand the market</h3><p>Compare alternatives and find the customers most likely to have the problem you want to solve.</p><Link href="/market-research">Explore market research</Link></article>
          <article><span>Simulation</span><h3>Find the friction</h3><p>Follow a simulated first visit and turn moments of confusion into questions for a human study.</p><Link href="/simulation-theatre">Explore product simulation</Link></article>
          <article><span>Conversations</span><h3>Hear from people</h3><p>Bring a focused question to prospective customers or industry experts and learn how they work today.</p><Link href="/human-research">Explore human research</Link></article>
        </div>
      </div>
    </section>
    <section className={styles.preview}><div className={styles.wrap}><div className={styles.heading}><h2>See the work take shape.</h2><p>Explore an example project. Review a simulated visit, find potential pilot users and look at the next decision.</p></div><WorkspacePreview /><Link className={styles.link} href="/product#walkthrough">Open the full walkthrough</Link></div></section>
    <section className={styles.questions}><div className={styles.wrap}><div><h2>What would you like to learn?</h2><p>Playground supports founders and established teams through the questions that come before a launch.</p></div><ul><li>Who is this for?</li><li>Where does the experience break?</li><li>What should we test before investing more?</li></ul></div></section>
    <section className={styles.archive}><div className={styles.wrap}><div><h2>Learn from what came before.</h2><p>Explore sourced accounts of products that closed and the decisions their teams described.</p><Link className={styles.button} href="/startup-graveyard">Explore the Startup Graveyard</Link></div><div className={styles.names}><Link href="/startup-graveyard/pocket">Pocket <span>2025</span></Link><Link href="/startup-graveyard/stack-overflow-developer-story">Developer Story <span>2022</span></Link><Link href="/startup-graveyard/rethinkdb">RethinkDB <span>2016</span></Link></div></div></section>
    <section className={styles.end}><div className={styles.wrap}><h2>Make the next move with purpose.</h2><p>Start with the question that matters most to your team.</p><Link className={styles.button} href="/run-a-test">Request a study</Link></div></section>
  </main>;
}
