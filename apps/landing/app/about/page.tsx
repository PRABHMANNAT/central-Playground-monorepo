import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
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
        <div className={styles.eyes} aria-hidden="true">
          <Image src="/about/vision.webp" alt="" width={215} height={215} />
        </div>
        <div className={styles.bloom} aria-hidden="true">
          <svg viewBox="0 0 128 128" fill="none">
            <g stroke="#172f2b" strokeWidth="2.5">
              <path fill="#ffce45" d="M63 31C45-17 12 11 35 44-7 29-8 82 33 73-2 106 39 132 54 91c-2 54 49 38 29-1 39 27 56-18 11-23 53-11 25-57-7-26C104 0 64-12 63 31Z" />
              <circle cx="63" cy="62" r="24" fill="#fff7db" />
              <path d="M55 54v6m15-6v6m-18 8q11 13 22-1" strokeLinecap="round" />
            </g>
          </svg>
        </div>
        <span className={styles.kicker}>Our vision</span>
        <h2>We want every founder to see <em>what their customers see.</em></h2>
        <p>You’re ready to redesign checkout. Then a customer shows you why they stopped. They just wanted to know when the parcel would arrive.</p>
        <p>We want moments like that to happen while the idea is still a sketch.</p>
      </div>
    </section>

    <section aria-labelledby="testers-title" className={styles.world}>
      <Globe />
      <div className={styles.worldCopy}>
        <span className={styles.kicker}>Testers around the world</span>
        <h2 id="testers-title">“My postcode has <em>six digits.”</em></h2>
        <p>Imagine trying to place an order, but the form only lets you type five digits. A team halfway around the world might never spot that until you show them.</p>
        <p>Try a product on your own device and tell the founder where you got stuck. You don’t need to be a researcher.</p>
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
              <span className={styles.cardAction}>{action} <ArrowUpRight size={19} aria-hidden /></span>
            </div>
          </Link>
        </TiltCard>)}
      </div>
      <p>Have a question for us? <Link href="/contact">Talk to the team <ArrowUpRight size={16} aria-hidden /></Link></p>
    </section>
  </main>;
}
