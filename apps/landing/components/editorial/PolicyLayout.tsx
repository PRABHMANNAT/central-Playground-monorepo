import Link from "next/link";
import Image from "next/image";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight, BookOpen, Cookie, FileText, Fingerprint, ShieldCheck } from "lucide-react";
import home from "@/app/validation.module.css";
import legacyStyles from "./policy.module.css";
import illustratedStyles from "./policy-pages.module.css";

const documentSerif = localFont({
  src: "../../public/fonts/newsreader-latin.woff2",
  variable: "--font-policy-serif",
  weight: "200 800",
  display: "swap",
});

const pages = [
  { href: "/trust", artwork: "trust", name: "Trust", icon: ShieldCheck, eyebrow: "Research & responsibility", action: "Read our practices", contactTitle: "Questions about our research?", contactCopy: "Ask about a source, a finding or how we run a study." },
  { href: "/privacy", artwork: "privacy", name: "Privacy", icon: Fingerprint, eyebrow: "Your information", action: "Read the privacy notice", contactTitle: "Questions about your privacy?", contactCopy: "Ask how we handle your information or send us a data request." },
  { href: "/terms", artwork: "terms", name: "Terms", icon: FileText, eyebrow: "Our working agreement", action: "Read the terms", contactTitle: "Questions about these terms?", contactCopy: "Ask us about using Playground or taking part in a study." },
  { href: "/cookies", artwork: "cookies", name: "Cookies", icon: Cookie, eyebrow: "Your browser, your choice", action: "Explore your controls", contactTitle: "Questions about cookies?", contactCopy: "Ask how Playground uses cookies and browser storage." },
];

type Section = { title: string; content: ReactNode };

export function PolicyLayout({ page, title, intro, note, sections }: {
  page: string; title: string; intro: string; note: string; sections: Section[];
}) {
  const policy = pages.find(item => item.href === page);
  const styles = policy ? illustratedStyles : legacyStyles;
  const SectionHeading = policy ? "h3" : "h2";
  const Icon = policy?.icon ?? BookOpen;
  const contact = page === "/privacy" || page === "/cookies" ? "/contact?topic=privacy" : "/contact";
  const contents = <ol>{sections.map((section,index) => <li key={section.title}><a href={`#section-${index+1}`}><span>{String(index+1).padStart(2,"0")}</span>{section.title}</a></li>)}</ol>;
  return <main id="main" className={`${home.page} ${styles.page} ${policy ? documentSerif.variable : ""}`} data-page={page}>
    <header className={styles.hero}>
      {policy && <div className={styles.heroArt} aria-hidden="true"><Image src={`/policies/${policy.artwork}-hero.webp`} alt="" fill sizes="(max-width: 650px) 650px, 100vw" preload /></div>}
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
      {!policy && <aside className={styles.sidebar}>
          <nav aria-label="On this page"><p className={styles.eyebrow}>On this page</p>{contents}</nav>
          <p className={styles.note}>{note}</p>
      </aside>}
      <div className={policy ? styles.documentFrame : undefined}><article className={styles.document}>
        {policy && <header className={styles.documentHeader}><h2 className={styles.documentTitle}>{title}</h2></header>}
        {sections.map((section,index) => <section key={section.title} id={`section-${index+1}`}>{!policy && <span className={styles.number} aria-hidden="true">{String(index+1).padStart(2,"0")}</span>}<SectionHeading>{section.title}</SectionHeading><div>{section.content}</div></section>)}
        <a className={styles.backTop} href="#main">Back to top <ArrowUpRight size={15} aria-hidden="true" /></a>
      </article></div>
    </div>
    {policy ? <section className={styles.contact} aria-labelledby="policy-contact-title">
      <div className={styles.contactCopy}>
        <p className={styles.eyebrow}>Playground support</p>
        <h2 id="policy-contact-title">{policy.contactTitle}</h2>
        <p className={styles.contactDescription}>{policy.contactCopy}</p>
        <Link href={contact} className={styles.contactLink}>
          Contact Playground <ArrowUpRight size={17} strokeWidth={1.6} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.contactArt} aria-hidden="true">
        <Image src={`/policies/${policy.artwork}-support.webp`} alt="" width={640} height={640}
          sizes="(max-width: 540px) 178px, (max-width: 1000px) 26vw, 278px" />
      </div>
    </section> : <section className={styles.contact} aria-labelledby="policy-contact-title"><div><p className={styles.eyebrow}>A conversation starts here</p><h2 id="policy-contact-title">Something on your mind?</h2><p>Ask a question, share a concern or tell us what could be clearer.</p></div><Link href={contact}>Talk to Playground <ArrowUpRight size={18} aria-hidden="true" /></Link></section>}
  </main>;
}
