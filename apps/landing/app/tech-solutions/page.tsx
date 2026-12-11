import Image from "next/image";
import { ArrowUpRight, Globe2, Phone, Workflow, Code2 } from "lucide-react";
import { ContactForm } from "@/components/editorial/ContactForm";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import home from "../validation.module.css";
import { SolutionFinder } from "./SolutionFinder";
import styles from "./studio.module.css";
import { CapabilityGrid, WebsiteShowcase } from "./StudioShowcase";

export const metadata = pageMetadata("Software Solutions", "Websites, AI assistants, automations and custom software shaped around your business. Build your next useful thing with Playground.", "/tech-solutions");
const services = [
  { id: "new-product", icon: Globe2, title: "New product development", text: "Turn an idea into a working product, from the first useful version through to launch and the next round of improvements.", tags: "Product strategy · MVPs · Launch", tone: "blue" },
  { id: "software-design", icon: Phone, title: "Software design & UX", text: "Explore the problem with research, prototypes and interface design before committing to a build.", tags: "User research · Prototypes · Interface design", tone: "peach" },
  { id: "existing-software", icon: Workflow, title: "Existing software takeover", text: "Need help with an existing application? We can review the code, understand the gaps and plan the next improvements.", tags: "Code review · Maintenance · Modernisation", tone: "green" },
  { id: "data-ai", icon: Code2, title: "Data & AI", text: "Bring information and everyday tasks together with dashboards, integrations and AI tools designed around your workflow.", tags: "Dashboards · Integrations · Automation", tone: "yellow" },
];
export default function TechSolutions() {
  return <main id="main" className={`${home.page} ${styles.page}`}>
    <section className={styles.hero} aria-labelledby="tech-title">
      <div className={styles.heroArt} aria-hidden="true" />
      <div className={styles.heroCopy}><p className={styles.eyebrow}>PLAYGROUND / SOFTWARE SOLUTIONS</p><h1 id="tech-title">Custom Software<br />Development Sydney</h1><p className={styles.lead}>Websites, AI and custom software for your business.<br />Bring us the thing that’s slowing you down. Let’s build a better way.</p><div className={styles.actions}><a className={home.primary} href="#project">Tell us what you need <ArrowUpRight size={18} /></a><a className={home.secondary} href="#services">Explore what we build</a></div></div>
    </section>
    <CapabilityGrid />
    <WebsiteShowcase />
    <section className={styles.services} id="services" aria-labelledby="services-title"><div className={styles.sectionIntro}><p className={styles.eyebrow}>WHAT WE BUILD</p><h2 id="services-title">Software built around<br />the work you do.</h2><p>From a new product to an existing system, we help you choose the right place to start and build what your business needs.</p></div><div className={styles.serviceGrid}>{services.map(({icon:Icon,...s},i)=><article key={s.id} id={s.id} className={`${styles.service} ${styles[s.tone]}`}><div className={styles.serviceTop}><span>0{i+1}</span><Icon size={42} strokeWidth={1.35} /></div><h3>{s.title}</h3><p>{s.text}</p><div className={styles.tags}>{s.tags}</div><a href="#project">Discuss this service <ArrowUpRight size={18} /></a></article>)}</div></section>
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
    <section className={styles.contact} id="project" aria-labelledby="project-title"><div className={styles.contactCopy}><p className={styles.eyebrow}>LET’S WORK TOGETHER</p><h2 id="project-title">Tell us about<br />{" "}your project.</h2><p>Share what you want to build or improve. We’ll get back to you to talk through the next steps.</p><span className={styles.contactNote}>An idea is enough to get started.</span></div><div className={styles.formCard}><div className={styles.formIntro}><span className="brand-mark" aria-hidden="true" /><h3>Start a conversation.</h3></div><ContactForm initialTopic="project" initialMessage="" projectStyle /></div></section>
  </main>;
}

