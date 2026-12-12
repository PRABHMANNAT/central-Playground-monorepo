import Image from "next/image";
import { ArrowUpRight, Boxes } from "lucide-react";
import { ContactForm } from "@/components/editorial/ContactForm";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import quote from "../FounderQuote.module.css";
import home from "../validation.module.css";
import { QuoteReveal } from "./QuoteReveal";
import { SolutionFinder } from "./SolutionFinder";
import styles from "./studio.module.css";
import { CapabilityGrid, WebsiteShowcase } from "./StudioShowcase";

export const metadata = pageMetadata("Software Solutions", "Websites, AI assistants, automations and custom software shaped around your business. Build your next useful thing with Playground.", "/tech-solutions");
const services = [
  {
    id: "new-product", tone: "blue", art: "launch",
    title: "Launch your first website or app",
    points: [
      "Plan the first version around a customer need.",
      "Build it from scratch and test it with potential customers.",
      "Invite your first users and learn from their feedback.",
    ],
  },
  {
    id: "software-design", tone: "peach", art: "design",
    title: "Turn visits into customers",
    points: [
      "Improve your ranking in local search results.",
      "Reach likely buyers with targeted outreach.",
      "Fix the steps where visitors abandon signup or checkout.",
    ],
  },
  {
    id: "existing-software", tone: "green", art: "takeover",
    title: "Finish a stalled project",
    points: [
      "Review unfinished or AI-generated code.",
      "Fix bugs and complete missing features.",
      "Test security and performance before release.",
    ],
  },
  {
    id: "data-ai", tone: "yellow", art: "automation",
    title: "Upgrade your software",
    points: [
      "Redesign screens that slow your team down.",
      "Move your data to a new platform and verify it.",
      "Add AI to sort requests or draft replies for review.",
    ],
  },
];

export default function TechSolutions() {
  return <main id="main" className={`${home.page} ${styles.page}`}>
    <section className={styles.hero} aria-labelledby="tech-title">
      <div className={styles.heroArt} aria-hidden="true" />
      <div className={styles.heroCopy}><p className={styles.eyebrow}>PLAYGROUND / SOFTWARE SOLUTIONS</p><h1 id="tech-title">Launch on time with<br /> security built in.</h1><p className={styles.lead}>Tell us what your startup needs and when you need it. We’ll match you with engineers, agree on a price and test your software before it goes live.</p><div className={styles.actions}><a className={home.primary} href="#project">Tell us what you need <ArrowUpRight size={18} /></a><a className={home.secondary} href="#services">Explore what we build</a></div></div>
    </section>
    <CapabilityGrid />
    <WebsiteShowcase />
    <figure className={quote.quote + " " + styles.projectQuote}>
      <blockquote><QuoteReveal text="“By our second funding round, hiring engineers was eating into our budget. We gave Playground a brief and a deadline. They shipped on time, stayed on for maintenance and saved us over A$80,000.”" /></blockquote>
      <figcaption>
        <span className={quote.rule} aria-hidden="true" />
        <div><strong>Gagan</strong><span>Marketing at FieldsAI</span></div>
        <Image className={quote.avatar} src="/research/startup-graveyard/gagan.png" alt="" width={45} height={45} />
      </figcaption>
    </figure>
    <section className={styles.services} id="services" aria-labelledby="services-title">
      <div className={styles.sectionIntro}>
        <h2 id="services-title">How can we help your business?</h2>
      </div>
      <article className={styles.retail} id="retail-systems" aria-labelledby="retail-title">
        <div className={styles.retailIntro}>
          <span className={styles.retailIcon}><Boxes size={23} strokeWidth={1.6} aria-hidden="true" /></span>
          <div>
            <h3 id="retail-title">Retail POS &amp; inventory management</h3>
            <p>Connect your point of sale, inventory and online store. We can work with your existing Cin7 setup and build back-office tools around the way your stores operate.</p>
          </div>
        </div>
        <ul className={styles.retailWorkflows}>
          <li><strong>Stock across stores</strong><span>See what’s on hand and manage stocktakes and transfers.</span></li>
          <li><strong>Products and pricing</strong><span>Keep SKUs, pack sizes and prices consistent across channels.</span></li>
          <li><strong>Sales reconciliation</strong><span>Match daily register sales to payments and spot discrepancies.</span></li>
        </ul>
      </article>
      <div className={styles.serviceGrid}>
        {services.map(({ id, title, tone, art, points }) => (
          <article key={id} id={id} className={styles.service + " " + styles[tone]}>
            <div>
              <h3>{title}</h3>
              <ul>{points.map(point => <li key={point}>{point}</li>)}</ul>
            </div>
            <Image className={styles.serviceArt} src={"/tech-solutions/service-" + art + ".webp"} alt="" width={280} height={280} sizes="(max-width: 600px) 64px, (max-width: 950px) 78px, 120px" />
          </article>
        ))}
      </div>
    </section>
    <SolutionFinder />
    <section className={styles.faq} aria-labelledby="questions-title"><div className={styles.faqHeading}><p className={styles.eyebrow}>COMMON QUESTIONS</p><h2 id="questions-title">Before we start.</h2><Image className={styles.faqFigure} src="/tech-solutions/faq-laptop-figure.webp" alt="" width={796} height={1100} sizes="(max-width: 700px) 190px, 300px" /></div><div className={styles.answers}>{[
      ["Do I need a technical brief?", "No. A description of the problem is enough to start. We’ll ask about your customers, your current tools and what a better outcome would look like."],
      ["Can you work with the tools we already use?", "We start by looking at what you have. We’ll check the available APIs, permissions and integration options before recommending how to connect them."],
      ["Can we start with one small thing?", "Yes. A single workflow, landing page or focused prototype can be a sensible first step. We’ll work out the scope together before development starts."],
      ["How much will it cost, and how long will it take?", "That depends on the scope and the systems involved. We’ll discuss a price and timeline after understanding the work, including any ongoing service costs."],
      ["Can you take over an existing project?", "We can review your existing application, discuss what is and isn’t working, and agree on a practical next step before taking on further work."],
      ["Who owns the code?", "Ownership and access are set out in your project agreement. We’ll discuss the code, third-party services and any licences with you before work begins."],
      ["How is security handled?", "We start with what your software must protect. For example, can one customer see another customer’s orders? Before launch, we test permissions, review how your app stores sensitive data and check the services it connects to. We walk you through what we found, what we fixed and who will handle security updates after launch."],
      ["Are there ongoing hosting or software costs?", "There may be costs for hosting, domains or third-party services. We’ll discuss the expected costs and who manages them when we scope your project."],
      ["What happens after launch?", "We’ll show you how to use what we’ve built and discuss maintenance and support. Any ongoing work is agreed with you as part of the project."],
    ].map(([q,a],i)=><details key={q}><summary><span className={styles.faqNumber}>0{i+1}</span><span>{q}</span></summary><p>{a}</p></details>)}</div></section>
    <section className={styles.contact} id="project" aria-labelledby="project-title"><div className={styles.contactCopy}><p className={styles.eyebrow}>LET’S WORK TOGETHER</p><h2 id="project-title">Let’s plan your launch.</h2><p>Tell us who will use your software, what they need to do and your deadline. We’ll match you with engineers and outline what we can deliver, what it will cost and which security checks we’ll run before launch.</p><span className={styles.contactNote}>A rough brief is fine.</span></div><div className={styles.formCard}><div className={styles.formIntro}><span className="brand-mark" aria-hidden="true" /><h3>Start a conversation.</h3></div><ContactForm initialTopic="project" initialMessage="" projectStyle /></div></section>
  </main>;
}

