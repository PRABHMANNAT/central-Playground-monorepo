import Image from "next/image";
import { ArrowUpRight, Check, Globe2, Phone, Workflow, PanelsTopLeft, ShoppingBag, Plug, FileSearch, Code2, ChartNoAxesCombined, Smartphone, PenTool } from "lucide-react";
import { ContactForm } from "@/components/editorial/ContactForm";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import home from "../validation.module.css";
import { SolutionFinder } from "./SolutionFinder";
import styles from "./studio.module.css";
import { CapabilityGrid, ServiceGallery, ServicesReel, WebsiteShowcase } from "./StudioShowcase";

export const metadata = pageMetadata("Software Solutions", "Websites, AI assistants, automations and custom software shaped around your business. Build your next useful thing with Playground.", "/tech-solutions");
const services = [
  { id: "website-design", icon: Globe2, title: "Websites that open doors.", text: "Give people a clear picture of your business and an easy way to enquire, book or buy.", tags: "Business websites · Landing pages · Booking sites", tone: "blue" },
  { id: "ai-receptionists", icon: Phone, title: "A helpful first hello.", text: "An AI receptionist can answer everyday questions, collect enquiries and help with bookings, with a clear handover to your team.", tags: "Call answering · Enquiry capture · Human handover", tone: "peach" },
  { id: "automation", icon: Workflow, title: "Give the busywork a break.", text: "Connect the steps you repeat every day, from a new enquiry to a follow-up email or an updated customer record.", tags: "Follow-ups · Admin workflows · CRM connections", tone: "green" },
  { id: "custom-software", icon: Code2, title: "Software that fits your day.", text: "Build a focused first product or an internal tool around the way your team actually works.", tags: "MVPs · Quoting tools · Job management", tone: "yellow" },
];
const extras = [
  { id: "ai-tools", icon: FileSearch, title: "Practical AI tools", text: "Find answers in your documents, organise enquiries and handle routine requests." },
  { id: "dashboards", icon: PanelsTopLeft, title: "Dashboards & portals", text: "One place for customers and colleagues to find documents, updates and the next step." },
  { id: "online-stores", icon: ShoppingBag, title: "Online stores", text: "Bring your catalogue, checkout and order management into one considered experience." },
  { id: "integrations", icon: Plug, title: "Connected systems", text: "Help your existing tools share the right information through supported integrations." },
  { id: "seo-growth", icon: ChartNoAxesCombined, title: "SEO & growth", text: "Make the site easier to find, then measure where visitors get stuck." },
  { id: "mobile-apps", icon: Smartphone, title: "Mobile apps", text: "Design and build an iOS or Android experience around a task people do on the go." },
  { id: "branding", icon: PenTool, title: "Branding & UI/UX", text: "Shape a distinctive visual identity and carry it through your website or product." },
];
export default function TechSolutions() {
  return <main id="main" className={`${home.page} ${styles.page}`}>
    <section className={styles.hero} aria-labelledby="tech-title">
      <div className={styles.heroArt} aria-hidden="true"><Image src="/research/hero-paper-sky.svg" alt="" fill priority sizes="100vw" /></div>
      <div className={styles.heroCopy}><p className={styles.eyebrow}>PLAYGROUND / SOFTWARE SOLUTIONS</p><h1 id="tech-title">Less work around work.<br />More room to grow.</h1><p className={styles.lead}>Websites, AI and custom software for your business.<br />Bring us the thing that’s slowing you down. Let’s build a better way.</p><div className={styles.actions}><a className={home.primary} href="#project">Tell us what you need <ArrowUpRight size={18} /></a><a className={home.secondary} href="#services">Explore what we build</a></div></div>
      <div className={styles.workbench} aria-label="Illustrative business workflow"><div className={styles.benchBar}><span><span className="brand-mark" aria-hidden="true" /> Your business, connected</span><small>An example of what’s possible</small></div><div className={styles.benchGrid}>
        <article className={styles.enquiry}><span className={styles.miniLabel}><Phone size={16} /> NEW ENQUIRY</span><h2>Start with a hello.</h2><p>“Could I book a time to talk about a project?”</p><div className={styles.voice} aria-hidden="true">{[14,26,18,36,28,44,22,38,30,18,34,24,14].map((height,i)=><i key={i} style={{height}} />)}</div><span className={styles.check}><Check size={15} /> Details collected</span></article>
        <article className={styles.calendar}><span className={styles.miniLabel}>A LITTLE MORE ORGANISED</span><h2>Make space for the work.</h2><div className={styles.days}>{["M","T","W","T","F"].map((day,i)=><span key={i}>{day}<b className={i===2?styles.selected:undefined}>{12+i}</b></span>)}</div><div className={styles.appointment}><span>10:00</span><div><strong>Project conversation</strong><small>Details ready. Everyone in the loop.</small></div><Check size={18} /></div></article>
        <article className={styles.followup}><span className={styles.miniLabel}><Workflow size={16} /> THE NEXT STEP</span><h2>Keep things moving.</h2><ul><li><Check size={15} /> Save the enquiry</li><li><Check size={15} /> Confirm the booking</li><li><Check size={15} /> Send a useful follow-up</li></ul><span className={styles.note}>One less thing to remember.</span></article>
      </div></div>
    </section>
    <CapabilityGrid />
    <WebsiteShowcase />
    <ServicesReel />
    <ServiceGallery />
    <section className={styles.services} id="services" aria-labelledby="services-title"><div className={styles.sectionIntro}><p className={styles.eyebrow}>SMALL FIXES. BIGGER POSSIBILITIES.</p><h2 id="services-title">What would make<br />your day easier?</h2><p>A better website. A smoother booking. A job that takes care of itself.<br />We’ll help you turn the right idea into something useful.</p></div><div className={styles.serviceGrid}>{services.map(({icon:Icon,...s},i)=><article key={s.id} id={s.id} className={`${styles.service} ${styles[s.tone]}`}><div className={styles.serviceTop}><span>0{i+1}</span><Icon size={42} strokeWidth={1.35} /></div><h3>{s.title}</h3><p>{s.text}</p><div className={styles.tags}>{s.tags}</div><a href="#project">Let’s talk about it <ArrowUpRight size={18} /></a></article>)}</div><div className={styles.extras}>{extras.map(({id,icon:Icon,title,text})=><article id={id} key={id}><Icon size={32} strokeWidth={1.4} /><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <SolutionFinder />
    <section className={styles.process} aria-labelledby="process-title"><div className={styles.sectionIntro}><p className={styles.eyebrow}>FROM “WHAT IF” TO WORKING</p><h2 id="process-title">A conversation first.<br />A useful thing next.</h2><p>For startups, local businesses and teams with too much on their plate.<br />You know your business. We’ll help with the technology.</p></div><ol className={styles.steps}>{[
      ["Talk it through", "Show us what takes too long, gets missed or makes your day harder."],
      ["Find the right fit", "Together, we agree on a useful first version, the scope, cost and timeline."],
      ["Build it together", "See the work as it takes shape. Try it, share feedback and refine the details."],
      ["Put it to work", "Launch with a clear handover and agree on any support or improvements you need."],
    ].map(([title,text],i)=><li key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol></section>
    <section className={styles.faq} aria-labelledby="questions-title"><div><p className={styles.eyebrow}>A FEW GOOD QUESTIONS</p><h2 id="questions-title">Let’s clear <br />things up.</h2></div><div className={styles.answers}>{[
      ["Do I need a technical brief?", "No. A description of the problem is enough to start. We’ll ask about your customers, your current tools and what a better outcome would look like."],
      ["Can you work with the tools we already use?", "We start by looking at what you have. We’ll check the available APIs, permissions and integration options before recommending how to connect them."],
      ["Can we start with one small thing?", "Yes. A single workflow, landing page or focused prototype can be a sensible first step. We’ll work out the scope together before development starts."],
      ["How much will it cost, and how long will it take?", "That depends on the scope and the systems involved. We’ll discuss a price and timeline after understanding the work, including any ongoing service costs."],
      ["What happens after launch?", "We’ll show you how to use what we’ve built and discuss maintenance and support. Any ongoing work is agreed with you as part of the project."],
    ].map(([q,a],i)=><details key={q}><summary><span className={styles.faqNumber}>0{i+1}</span><span>{q}</span></summary><p>{a}</p></details>)}</div></section>
    <section className={styles.contact} id="project" aria-labelledby="project-title"><div className={styles.contactCopy}><p className={styles.eyebrow}>YOUR NEXT USEFUL THING</p><h2 id="project-title">What’s on <br />your mind?</h2><p>A rough idea is a good start. Tell us about your business and the thing you’d like to make easier.</p><span className={styles.contactNote}>No technical vocabulary required.</span></div><div className={styles.formCard}><div className={styles.formIntro}><span className={styles.formIcon} aria-hidden="true">✳</span><div><h3>Let’s start a conversation.</h3><p>Tell us a little about what you have in mind.</p></div></div><ContactForm initialTopic="project" initialMessage="" projectStyle /></div></section>
  </main>;
}
