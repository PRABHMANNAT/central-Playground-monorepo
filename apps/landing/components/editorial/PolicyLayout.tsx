import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight, BookOpen, Cookie, FileText, Fingerprint, ShieldCheck } from "lucide-react";
import home from "@/app/validation.module.css";
import styles from "./policy.module.css";

const pages = [
  { href: "/about", name: "About", icon: BookOpen },
  { href: "/trust", name: "Trust", icon: ShieldCheck },
  { href: "/privacy", name: "Privacy", icon: Fingerprint },
  { href: "/terms", name: "Terms", icon: FileText },
  { href: "/cookies", name: "Cookies", icon: Cookie },
];

type Section = { title: string; content: ReactNode };

export function PolicyLayout({ page, title, intro, note, sections }: {
  page: string; title: string; intro: string; note: string; sections: Section[];
}) {
  const Icon = pages.find(item => item.href === page)?.icon ?? BookOpen;
  return <main id="main" className={`${home.page} ${styles.page}`} data-page={page}>
    <header className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>The way we work</p>
        <h1>{title}</h1>
        <p className={styles.intro}>{intro}</p>
        <a className={styles.jump} href="#page-content">Take a closer look <ArrowDown size={16} aria-hidden="true" /></a>
      </div>
      <div className={styles.illustration} aria-hidden="true">
        <div className={styles.backSheet} />
        <div className={styles.frontSheet}><Icon size={58} strokeWidth={1.2} /><span>Playground</span><i /><i /><i /></div>
        <span className={styles.seal}><ShieldCheck size={25} strokeWidth={1.5} /></span>
      </div>
    </header>
    <nav className={styles.pageNav} aria-label="About and policies">
      {pages.map(({href,name,icon: NavIcon}) => <Link key={href} href={href} aria-current={href === page ? "page" : undefined}><NavIcon size={18} aria-hidden="true" />{name}</Link>)}
    </nav>
    <div className={styles.reading} id="page-content">
      <aside className={styles.sidebar}>
        <nav aria-label="On this page"><p className={styles.eyebrow}>On this page</p><ol>{sections.map((section,index) => <li key={section.title}><a href={`#section-${index+1}`}><span>{String(index+1).padStart(2,"0")}</span>{section.title}</a></li>)}</ol></nav>
        <p className={styles.note}>{note}</p>
      </aside>
      <article className={styles.document}>
        {sections.map((section,index) => <section key={section.title} id={`section-${index+1}`}><span className={styles.number} aria-hidden="true">{String(index+1).padStart(2,"0")}</span><h2>{section.title}</h2><div>{section.content}</div></section>)}
        <a className={styles.backTop} href="#main">Back to top <ArrowUpRight size={15} aria-hidden="true" /></a>
      </article>
    </div>
    <section className={styles.contact} aria-labelledby="policy-contact-title"><div><p className={styles.eyebrow}>A conversation starts here</p><h2 id="policy-contact-title">Something on your mind?</h2><p>Ask a question, share a concern or tell us what could be clearer.</p></div><Link href={page === "/privacy" || page === "/cookies" ? "/contact?topic=privacy" : "/contact"}>Talk to Playground <ArrowUpRight size={18} aria-hidden="true" /></Link></section>
  </main>;
}
