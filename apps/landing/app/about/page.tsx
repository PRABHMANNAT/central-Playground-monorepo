import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Compass, CodeXml, Plus } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import home from "../validation.module.css";
import styles from "./about.module.css";

export const metadata = pageMetadata("About Playground", "Meet Playground’s founders and see how we help teams test an idea, learn from customers and build software.", "/about");

const founders = [
  ["Prabhmannat Singh", "CTO", "Technology", "prabhmannat.jpeg"],
  ["Veer Virk", "CMO", "Marketing", "veer.jpg"],
  ["Adhiraj Dogra", "CEO", "Company strategy", "adhiraj.png"],
];

const questions = [
  ["What are people doing today?", "Ask someone to show you how they handled the problem last week. The spreadsheet they keep open all day might be your closest competitor."],
  ["Where do they get stuck?", "Give a tester a task and let them try it without a tour. If they stop at signup, ask what they expected to happen next."],
  ["What would change our minds?", "Decide what success looks like before changing the design. Then put the new version in front of someone who has never seen it."],
];

export default function Page() {
  return <main id="main" className={home.page}>
    <header className={styles.hero}>
      <Image src="/research/validation-garden.webp" alt="" fill priority sizes="100vw" />
      <span className={styles.kicker}>About Playground</span>
      <h1>Good products start{" "}<br />with a <em>good question.</em></h1>
      <p>We help founders meet the people they’re building for and learn what’s worth making before they spend months writing code.</p>
      <a className={home.primary} href="#founders">Meet the team <ArrowDown size={17} /></a>
    </header>

    <section className={styles.team} id="founders" aria-labelledby="team-title">
      <h2 id="team-title">Meet the founders.</h2>
      <p>Three perspectives on the same question. What would make someone come back to a product tomorrow?</p>
      <div className={styles.people}>
        {founders.map(([name, role, focus, photo]) => <article key={name}>
          <div className={styles.portrait}>
            <Image src={"/founders/" + photo} alt={name} fill sizes="(max-width: 680px) 90vw, 365px" />
          </div>
          <h3>{name}</h3>
          <p><strong>{role}</strong>{focus}</p>
        </article>)}
      </div>
    </section>

    <section className={styles.studio} aria-labelledby="studio-title">
      <div className={styles.scene}>
        <Image src="/research/research-studio.webp" alt="" fill sizes="(max-width: 850px) 95vw, 560px" />
      </div>
      <div className={styles.notes}>
        <span className={styles.kicker}>How we work</span>
        <h2 id="studio-title">Start with a real task.</h2>
        <p>It’s easy to say yes to “Would you use this?” We learn more by watching someone try. Here are three questions we use to plan a test.</p>
        {questions.map(([question, answer]) => <details key={question}>
          <summary>{question}<Plus size={20} aria-hidden /></summary>
          <p>{answer}</p>
        </details>)}
      </div>
    </section>

    <section className={styles.paths} aria-labelledby="paths-title">
      <h2 id="paths-title">Where are you starting?</h2>
      <div className={styles.links}>
        <Link href="/product">
          <Compass size={36} strokeWidth={1.4} aria-hidden />
          <h3>I have an idea to test.</h3>
          <p>Explore alternatives with Atlas, find pilot customers with Sherlock and keep the evidence behind your next decision.</p>
          <strong>Explore the product <ArrowUpRight size={18} /></strong>
        </Link>
        <Link href="/tech-solutions">
          <CodeXml size={36} strokeWidth={1.4} aria-hidden />
          <h3>I have a project to build.</h3>
          <p>Bring a brief and a target date. We’ll agree on scope, price, delivery and how to check the finished software together.</p>
          <strong>See Software Solutions <ArrowUpRight size={18} /></strong>
        </Link>
      </div>
      <p>Still figuring it out? <Link href="/contact">Talk to us</Link></p>
    </section>
  </main>;
}
