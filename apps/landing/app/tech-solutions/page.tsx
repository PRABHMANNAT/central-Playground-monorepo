import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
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
    title: "Launch a first version",
    text: "Start with the one task your website or app needs to do well. We’ll build it, put it in people’s hands, and help you launch.",
  },
  {
    id: "software-design", tone: "peach", art: "design",
    title: "Design a simpler experience",
    text: "Turn a confusing signup, checkout or dashboard into a prototype your customers can try before you pay to build it.",
  },
  {
    id: "existing-software", tone: "green", art: "takeover",
    title: "Take over existing software",
    text: "We’ll review your code and hosting, flag urgent repairs, and explain which parts are worth keeping.",
  },
  {
    id: "data-ai", tone: "yellow", art: "automation",
    title: "Connect data and automate work",
    text: "Bring data from the tools you use into one dashboard. Automate tasks such as copying orders or routing incoming requests.",
  },
];

export default function TechSolutions() {
  return <main id="main" className={`${home.page} ${styles.page}`}>
    <section className={styles.hero} aria-labelledby="tech-title">
      <div className={styles.heroArt} aria-hidden="true" />
      <div className={styles.heroCopy}><p className={styles.eyebrow}>PLAYGROUND / SOFTWARE SOLUTIONS</p><h1 id="tech-title">Give us a scope<br />and a ship date.</h1><p className={styles.lead}>An external engineering team for your website, app or internal tools. We agree on the price, delivery date and acceptance checks with you before we start.</p><div className={styles.actions}><a className={home.primary} href="#project">Tell us what you need <ArrowUpRight size={18} /></a><a className={home.secondary} href="#services">Explore what we build</a></div></div>
    </section>
    <CapabilityGrid />
    <WebsiteShowcase />
    <figure className={quote.quote + " " + styles.projectQuote}>
      <blockquote><QuoteReveal text="“Can you take us from prototype to launch and give us one price for the work?”" /></blockquote>
      <figcaption>
        <span className={quote.rule} aria-hidden="true" />
        <div><strong>Example project brief</strong><span>Fixed scope and pricing</span></div>
        <Image className={quote.avatar} src="/tech-solutions/service-design.webp" alt="" width={45} height={45} />
      </figcaption>
    </figure>
    <section className={styles.services} id="services" aria-labelledby="services-title">
      <div className={styles.sectionIntro}>
        <h2 id="services-title">Build new. Improve what’s there.</h2>
      </div>
      <div className={styles.serviceGrid}>
        {services.map(({ id, title, tone, art, text }) => (
          <article key={id} id={id} className={styles.service + " " + styles[tone]}>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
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
      ["How is security handled?", "We consider access, data handling and the services your project uses as part of the build. The specific security measures and any ongoing reviews are agreed for your project."],
      ["Are there ongoing hosting or software costs?", "There may be costs for hosting, domains or third-party services. We’ll discuss the expected costs and who manages them when we scope your project."],
      ["What happens after launch?", "We’ll show you how to use what we’ve built and discuss maintenance and support. Any ongoing work is agreed with you as part of the project."],
    ].map(([q,a],i)=><details key={q}><summary><span className={styles.faqNumber}>0{i+1}</span><span>{q}</span></summary><p>{a}</p></details>)}</div></section>
    <section className={styles.contact} id="project" aria-labelledby="project-title"><div className={styles.contactCopy}><p className={styles.eyebrow}>LET’S WORK TOGETHER</p><h2 id="project-title">Tell us about<br />{" "}your project.</h2><p>Tell us who will use it, what they need to do and when you’d like to launch. We’ll follow up to discuss scope and cost.</p><span className={styles.contactNote}>A rough brief is fine.</span></div><div className={styles.formCard}><div className={styles.formIntro}><span className="brand-mark" aria-hidden="true" /><h3>Start a conversation.</h3></div><ContactForm initialTopic="project" initialMessage="" projectStyle /></div></section>
  </main>;
}

