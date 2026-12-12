import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Mail } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { SketchIcon } from "../SketchIcon";
import home from "../validation.module.css";
import { Globe } from "./Globe";
import { TiltCard } from "./TiltCard";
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
  ["compass", "Atlas", "Keep track of what you’ve learned and what to test next."],
  ["audience", "Sherlock", "Find a pilot customer, tester or expert to talk to."],
  ["interview", "Meet", "Pick a time and talk face to face in Playground Meet."],
  ["market", "Socrates", "Our market research agent compares competitors."],
] as const;

const moments = [
  ["pitch", "Two presenters sharing an idea on stage"],
  ["listening", "A conversation between attendees at the event"],
  ["together", "Three people taking a mirror selfie between sessions"],
  ["community", "Founders and guests gathered for a group photo at Start-up Tank"],
];

const paths = [
  {
    image: "/about/research-garden.webp",
    label: "Product research",
    title: "Find out what to build.",
    body: "Try your idea with real people. See where they get stuck and what they’d come back for.",
    action: "Explore Playground",
    href: "/product",
  },
  {
    image: "/about/studio-computer.webp",
    label: "Software Solutions",
    title: "Build it with us.",
    body: "Bring us your brief and target date. We’ll agree on what to ship, what it costs and how we’ll check it together.",
    action: "Plan a build",
    href: "/tech-solutions",
  },
];

export default function Page() {
  return <main id="main" className={home.page + " " + styles.about}>
    <header className={styles.hero}>
      <Image src="/about/hillside-wide.webp" alt="" fill preload sizes="(max-width: 680px) 950px, 100vw" />
      <h1>We’re <em>Playground.</em></h1>
      <p>Three founders helping you test your idea with the people it’s for.</p>
      <a href="#story" className={styles.down}>Our story <ArrowDown size={17} aria-hidden /></a>
    </header>

    <section id="story" aria-labelledby="story-title" className={styles.story}>
      <div className={styles.editorialRow}>
        <div className={styles.prose}>
          <span className={styles.kicker}>Our story</span>
          <h2 id="story-title">We built the tool we wanted as founders.</h2>
          <p>Playground is a research workspace for early-stage startups. Find potential customers, talk to them, and put a prototype in their hands before you commit months to building it.</p>
          <p>It started with a question we couldn’t answer from a pitch deck. Would someone change what they do today to use what we were building? To find out, we needed people who lived with the problem to show us how they already solved it.</p>
          <p>We built Playground to make that work easier. Start with the assumption you’re least sure about, find someone who can challenge it, and keep what you learn beside the decision it changes.</p>
        </div>
        <div className={styles.operaArtwork}>
          <Image src="/about/sydney-opera.webp" alt="Watercolour illustration of the Sydney Opera House" fill sizes="(max-width: 760px) 88vw, 48vw" />
        </div>
      </div>

      <div className={styles.editorialRow + " " + styles.vision}>
        <div className={styles.prose}>
          <span className={styles.kicker}>Our vision</span>
          <h2>Test more ideas <em>while they’re still sketches.</em></h2>
          <p>A founder should be able to put a rough prototype in front of someone who might use it and leave the conversation knowing what to try next. We want that to be easy even for teams without a dedicated researcher.</p>
          <p>We want customer evidence to shape what startups ship, what they charge for, and what they decide to cut.</p>
        </div>
        <div className={styles.eyesArtwork}>
          <Image src="/about/marble-eyes.webp" alt="Fragment of a marble sculpture showing two eyes and a nose" fill sizes="(max-width: 760px) 75vw, 37vw" />
        </div>
      </div>

      <div className={styles.gallery}>
        {moments.map(([photo, alt], i) => <div key={photo}>
          <Image src={"/about/" + photo + ".webp"} alt={alt} fill sizes={i % 2 ? "(max-width: 600px) 100vw, (max-width: 1200px) 62vw, 720px" : "(max-width: 600px) 48vw, 37vw"} />
        </div>)}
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

    <section className={styles.toolSection} aria-labelledby="tools-title">
      <h2 id="tools-title">Inside Playground</h2>
      <ul className={styles.tools} aria-labelledby="tools-title">
        {tools.map(([kind, title, description]) => <li key={kind}>
          <span><SketchIcon kind={kind} /></span>
          <h3>{title}</h3>
          <p>{description}</p>
        </li>)}
      </ul>
    </section>

    <section aria-labelledby="testers-title" className={styles.world}>
      <div className={styles.worldCopy}>
        <span className={styles.kicker}>Testers around the world</span>
        <h2 id="testers-title">Try a startup’s first version.</h2>
        <p>Say a founder is building a budgeting app. Open it on your phone and try setting a spending limit. Did you find it right away? What did you expect to happen when you tapped save?</p>
        <p>You don’t need research experience. Just tell the founder what you tried and where you got stuck.</p>
        <Link className={styles.actionLink + " " + styles.testerLink} href="/become-a-tester">
          Become a tester <ArrowUpRight size={18} aria-hidden />
        </Link>
      </div>
      <Globe />
    </section>

    <section className={styles.paths} aria-labelledby="paths-title">
      <h2 id="paths-title">What are you working on?</h2>
      <div className={styles.links}>
        {paths.map(({ image, label, title, body, action, href }) => <TiltCard key={href}>
          <Link href={href} className={styles.pathLink}>
            <div className={styles.cover}>
              <Image src={image} alt="" fill sizes="(max-width: 680px) calc(100vw - 60px), (max-width: 1250px) 44vw, 544px" />
            </div>
            <div className={styles.invitation}>
              <span className={styles.kicker}>{label}</span>
              <h3>{title}</h3>
              <p>{body}</p>
              <span className={styles.actionLink + " " + styles.cardAction}>{action} <ArrowUpRight size={19} aria-hidden /></span>
            </div>
          </Link>
        </TiltCard>)}
      </div>
      <div className={styles.contact}>
        <div className={styles.contactCopy}>
          <span className={styles.contactIcon}><Mail size={21} aria-hidden /></span>
          <div>
            <h3>Get in touch.</h3>
            <p>Ask us about a study, a software project, or testing with Playground.</p>
          </div>
        </div>
        <Link href="/contact" className={styles.actionLink + " " + styles.contactLink}>
          Talk to the team <ArrowUpRight size={18} aria-hidden />
        </Link>
      </div>
    </section>
  </main>;
}
