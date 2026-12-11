import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { SketchIcon } from "../SketchIcon";
import home from "../validation.module.css";
import { Globe } from "./Globe";
import styles from "./about.module.css";

export const metadata = pageMetadata(
  "About Playground",
  "Meet the founders behind Playground and see how we bring teams and testers together to decide what’s worth building.",
  "/about",
);

const founders = [
  ["Prabhmannat Singh", "CTO", "Technology", "prabhmannat.jpeg"],
  ["Veer Virk", "CMO", "Marketing", "veer.jpg"],
  ["Adhiraj Dogra", "CEO", "Company strategy", "adhiraj.png"],
];

const tools = [
  ["compass", "Atlas", "Your AI teammate for market research, competitor tracking and product decisions."],
  ["market", "Sherlock", "Find potential customers, testers and experts who know the problem firsthand."],
  ["interview", "Playground Meet", "Schedule interviews and meet face to face over a video call."],
  ["workspace", "Playground CRM", "Our team uses CRM to track conversations, projects and follow-ups."],
] as const;

const moments = [
  ["pitch", "Two presenters sharing an idea on stage"],
  ["listening", "A conversation between attendees at the event"],
  ["together", "Three people taking a mirror selfie between sessions"],
  ["community", "Founders and guests gathered for a group photo at Start-up Tank"],
];

const paths = [
  ["valley", "Product research", "What should we build?", "Find people who face the problem and see how they use your first version.", "Explore Playground", "/product"],
  ["mountain", "Software Solutions", "Who can build it with us?", "Bring us your brief and target date. We’ll agree on scope, price and how to check the finished work.", "Plan a build", "/tech-solutions"],
];

export default function Page() {
  return <main id="main" className={home.page + " " + styles.about}>
    <header className={styles.hero}>
      <Image src="/about/horizon.webp" alt="" fill preload unoptimized />
      <span className={styles.kicker}>About Playground</span>
      <h1>Good ideas need <em>real people.</em></h1>
      <p>Playground brings founders and testers together to find out what’s worth building.</p>
      <a href="#story" className={styles.down}>Our story <ArrowDown size={17} aria-hidden /></a>
    </header>

    <ul className={styles.tools} aria-label="Inside Playground">
      {tools.map(([kind, title, description]) => <li key={kind}>
        <span><SketchIcon kind={kind} /></span>
        <h2>{title}</h2>
        <p>{description}</p>
      </li>)}
    </ul>

    <section id="story" aria-labelledby="story-title" className={styles.story}>
      <div className={styles.split}>
        <div>
          <span className={styles.kicker}>Our story</span>
          <h2 id="story-title">It started with a question we couldn’t answer alone.</h2>
        </div>
        <div className={styles.prose}>
          <p>How do you know someone will use your product before you spend months building it?</p>
          <p>Friends can cheer you on. A pitch can fill a room. But the person who can show you what’s missing is often someone you haven’t met yet.</p>
          <p>We built Playground to make that first conversation easier. Bring a question, find someone who lives with the problem and watch how they solve it today.</p>
        </div>
      </div>
      <div className={styles.gallery}>
        {moments.map(([photo, alt], i) => <div key={photo}>
          <Image src={"/about/" + photo + ".webp"} alt={alt} fill sizes={i % 2 ? "(max-width: 600px) 100vw, (max-width: 1200px) 62vw, 720px" : "(max-width: 600px) 48vw, 37vw"} />
        </div>)}
      </div>
      <div className={styles.vision}>
        <span className={styles.kicker}>Our vision</span>
        <h2>Give the people who’ll use a product a say in how it’s built.</h2>
        <p>Imagine watching a first-time customer stop at checkout. They’re looking for the delivery date. You were about to redesign the entire page. One conversation just changed what you’ll work on tomorrow.</p>
        <p>We want every founder to have that kind of moment while there’s still time to change course.</p>
      </div>
    </section>

    <section aria-labelledby="testers-title" className={styles.world}>
      <Globe />
      <div className={styles.worldCopy}>
        <span className={styles.kicker}>Testing around the world</span>
        <h2 id="testers-title">A different time zone. <em>A fresh pair of eyes.</em></h2>
        <p>A date that looks clear in one country can mean a different day in another. Testers bring their own languages, devices and everyday habits to the same task.</p>
        <p>Wherever you live, showing a founder how you’d use their product can change what they build next.</p>
        <Link className={home.secondary} href="/become-a-tester">Become a tester <ArrowUpRight size={18} aria-hidden /></Link>
      </div>
    </section>

    <section className={styles.team} id="founders" aria-labelledby="team-title">
      <span className={styles.kicker}>Behind Playground</span>
      <h2 id="team-title">Meet the founders.</h2>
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

    <section className={styles.paths} aria-labelledby="paths-title">
      <h2 id="paths-title">What’s next for you?</h2>
      <div className={styles.links}>
        {paths.map(([art, label, title, body, action, href]) => <article key={href}>
          <div className={styles.cover}>
            <Image src={art === "valley" ? "/brand/process-valley.webp" : "/brand/mountain-dawn.webp"} alt="" fill sizes="(max-width: 680px) 95vw, 560px" />
          </div>
          <div className={styles.invitation}>
            <span className={styles.kicker}>{label}</span>
            <h3>{title}</h3>
            <p>{body}</p>
            <Link href={href} className={home.primary}>{action} <ArrowUpRight size={18} aria-hidden /></Link>
          </div>
        </article>)}
      </div>
      <p>Have a question for us? <Link href="/contact">Talk to the team <ArrowUpRight size={16} aria-hidden /></Link></p>
    </section>
  </main>;
}
