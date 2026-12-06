import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import styles from "./field-guide.module.css";

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path, siteName: "Playground", images: ["/opengraph-image"] }, twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] } };
}

export type Action = { href: string; label: string };

function GuideLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return href.startsWith("https://")
    ? <a href={href} className={className}>{children}</a>
    : <Link href={href} className={className}>{children}</Link>;
}

export function GuideActions({ actions }: { actions: Action[] }) {
  return <div className={styles.actions}>{actions.map(action =>
    <GuideLink key={action.href} href={action.href} className={styles.action}>{action.label}</GuideLink>
  )}</div>;
}

export function FieldGuide({ section, back, title, intro, actions, aside, children }: {
  section: string; back?: Action; title: string; intro: string; actions?: Action[]; aside?: ReactNode; children: ReactNode;
}) {
  return <main id="main" className={styles.page}><div className={styles.wrap}>
    <nav className={styles.path} aria-label="Breadcrumb"><Link href="/">Playground</Link><ChevronRight aria-hidden="true" size={14} />{back && <><Link href={back.href}>{back.label}</Link><ChevronRight aria-hidden="true" size={14} /></>}<span aria-current="page">{section}</span></nav>
    <header className={styles.heading}><div><h1>{title}</h1><p>{intro}</p>{actions && <GuideActions actions={actions} />}</div>{aside}</header>
    {children}
  </div></main>;
}

export function MarginNote({ label, children }: { label: string; children: ReactNode }) {
  return <aside className={styles.note}><span>{label}</span>{children}</aside>;
}

export function EntryList({ entries }: { entries: { title: string; text: string; action?: Action }[] }) {
  return <div className={styles.entries}>{entries.map(({title,text,action}) => <section className={styles.entry} key={title}><h2>{title}</h2><div><p>{text}</p>{action && <GuideLink href={action.href} className={styles.textLink}>{action.label}</GuideLink>}</div></section>)}</div>;
}
