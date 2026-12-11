import Link from "next/link";
import Image from "next/image";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight, BookOpen, Cookie, FileText, Fingerprint, Mail, ShieldCheck } from "lucide-react";
import { PolicyContents } from "./PolicyContents";
import home from "@/app/validation.module.css";
import legacyStyles from "./policy.module.css";
import illustratedStyles from "./policy-pages.module.css";

const documentSerif = localFont({
  src: "../../public/fonts/newsreader-latin.woff2",
  variable: "--font-policy-serif",
  weight: "200 800",
  display: "swap",
});

const documentIntroductions: Record<string, { title: string; description: string }> = {
  "/trust": { title: "How we do research", description: "Our approach to sources, research and product decisions." },
  "/privacy": { title: "Your information, explained", description: "What you share, where it goes and the choices you have." },
  "/terms": { title: "Using Playground", description: "The details of using Playground and taking part in research." },
  "/cookies": { title: "What your browser remembers", description: "What’s stored in your browser, and how to control it." },
};

const pages = [
  { href: "/trust", name: "Trust", icon: ShieldCheck, eyebrow: "Research & responsibility", action: "Read our practices" },
  { href: "/privacy", name: "Privacy", icon: Fingerprint, eyebrow: "Your information", action: "Read the privacy notice" },
  { href: "/terms", name: "Terms", icon: FileText, eyebrow: "Our working agreement", action: "Read the terms" },
  { href: "/cookies", name: "Cookies", icon: Cookie, eyebrow: "Your browser, your choice", action: "Explore your controls" },
];

type Section = { title: string; content: ReactNode };

export function PolicyLayout({ page, title, intro, note, sections }: {
  page: string; title: string; intro: string; note: string; sections: Section[];
}) {
  const policy = pages.find(item => item.href === page);
  const styles = policy ? illustratedStyles : legacyStyles;
  const introduction = documentIntroductions[page];
  const SectionHeading = policy ? "h3" : "h2";
  const Icon = policy?.icon ?? BookOpen;
  const contact = page === "/privacy" || page === "/cookies" ? "/contact?topic=privacy" : "/contact";
  const contactTitle = page === "/trust" ? "Questions about our research?" : page === "/terms" ? "Questions about these terms?" : page === "/cookies" ? "Questions about cookies?" : "Questions about your privacy?";
  const contents = <ol>{sections.map((section,index) => <li key={section.title}><a href={`#section-${index+1}`}><span>{String(index+1).padStart(2,"0")}</span>{section.title}</a></li>)}</ol>;
  return <main id="main" className={`${home.page} ${styles.page} ${policy ? documentSerif.variable : ""}`} data-page={page}>
    <header className={styles.hero}>
      {policy && <div className={styles.heroArt} aria-hidden="true"><Image src={`/policies/${policy.name.toLowerCase()}-hero.webp`} alt="" fill sizes="(max-width: 650px) 650px, 100vw" preload /></div>}
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>{policy?.eyebrow ?? "The way we work"}</p>
        <h1>{title}</h1>
        <p className={styles.intro}>{intro}</p>
        <a className={styles.jump} href="#page-content">{policy?.action ?? "Take a closer look"} <ArrowDown size={16} aria-hidden="true" /></a>
      </div>
      {!policy && <div className={styles.illustration} aria-hidden="true">
        <div className={styles.backSheet} />
        <div className={styles.frontSheet}><Icon size={58} strokeWidth={1.2} /><span>Playground</span><i /><i /><i /></div>
        <span className={styles.seal}><ShieldCheck size={25} strokeWidth={1.5} /></span>
      </div>}
    </header>
    <nav className={styles.pageNav} aria-label="Policies">
      {pages.map(({href,name,icon: NavIcon}) => <Link key={href} href={href} aria-current={href === page ? "page" : undefined}><NavIcon size={18} aria-hidden="true" />{name}</Link>)}
    </nav>
    <div className={styles.reading} id="page-content">
      {policy && <header className={styles.documentIntro}>
        <p className={styles.documentEyebrow}>The details</p>
        <h2>{introduction.title}</h2>
        <p>{introduction.description}</p>
      </header>}
      <aside className={styles.sidebar}>
        {policy ? <PolicyContents titles={sections.map(section => section.title)} /> : <>
          <nav aria-label="On this page"><p className={styles.eyebrow}>On this page</p>{contents}</nav>
          <p className={styles.note}>{note}</p>
        </>}
      </aside>
      <div className={policy ? styles.documentFrame : undefined}><article className={styles.document}>
        {policy && <header className={styles.documentHeader}><h2 className={styles.documentTitle}>{title}</h2></header>}
        {sections.map((section,index) => <section key={section.title} id={`section-${index+1}`}>{!policy && <span className={styles.number} aria-hidden="true">{String(index+1).padStart(2,"0")}</span>}<SectionHeading>{section.title}</SectionHeading><div>{section.content}</div></section>)}
        <a className={styles.backTop} href="#main">Back to top <ArrowUpRight size={15} aria-hidden="true" /></a>
      </article></div>
    </div>
    {policy ? <section className={styles.contact} aria-labelledby="policy-contact-title">
      <div className={styles.contactCopy}><p className={styles.eyebrow}>Playground support</p><h2 id="policy-contact-title">{contactTitle}</h2><p>Send your question to the Playground team.</p></div>
      <Link href={contact} className={styles.contactLink}><Mail size={24} strokeWidth={1.4} aria-hidden="true" /><span><strong>Contact Playground</strong><small>Write to our team</small></span><span className={styles.contactArrow}><ArrowUpRight size={20} aria-hidden="true" /></span></Link>
    </section> : <section className={styles.contact} aria-labelledby="policy-contact-title"><div><p className={styles.eyebrow}>A conversation starts here</p><h2 id="policy-contact-title">Something on your mind?</h2><p>Ask a question, share a concern or tell us what could be clearer.</p></div><Link href={contact}>Talk to Playground <ArrowUpRight size={18} aria-hidden="true" /></Link></section>}
  </main>;
}
