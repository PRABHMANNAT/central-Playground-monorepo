import Link from "next/link";
import { ArrowUpRight, CalendarDays, Mail } from "lucide-react";
import { ContactForm } from "@/components/editorial/ContactForm";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { archiveCases } from "@/lib/archive-cases";
import { contactEmail, isInquiryTopic } from "@/lib/contact-inquiry";
import home from "../validation.module.css";
import styles from "./contact.module.css";

export const metadata = pageMetadata(
  "Contact Playground",
  "Ask the Playground team about the workspace, send a project brief or suggest a correction to the Startup Graveyard.",
  "/contact",
);

export default async function Contact({ searchParams }: { searchParams: Promise<{ topic?: string | string[]; case?: string | string[] }> }) {
  const query = await searchParams;
  const topic = isInquiryTopic(query.topic) ? query.topic : "general";
  const entry = topic === "correction" && archiveCases.find((item) => item.slug === query.case);

  return (
    <main id="main" className={home.page}>
      <div className={styles.shell}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Contact Playground</p>
          <h1>What’s on <em>your mind?</em></h1>
          <p>Ask about the workspace, tell us what you’re building or flag something we should fix.</p>
        </header>

        <div className={styles.layout}>
          <section id="contact-form" className={styles.panel} aria-labelledby="contact-form-title">
            <h2 id="contact-form-title">Send a message</h2>
            <p className={styles.panelIntro}>Choose a topic and leave an email address where we can reply.</p>
            <ContactForm key={entry ? entry.slug : topic} initialTopic={topic} initialMessage={entry ? `Correction for ${entry.name}\n\n` : ""} />
          </section>

          <aside className={styles.sidebar}>
            <span className={styles.icon}><Mail size={22} aria-hidden="true" /></span>
            <h2>Email us directly</h2>
            <a className={styles.email} href={`mailto:${contactEmail}`}>{contactEmail}</a>
            <div className={styles.sidebarBottom}>
              <h3>Have a software project?</h3>
              <p>Bring a rough brief. We can talk through what to build first in a 30-minute call.</p>
              <Link className={styles.sideLink} href="/schedule-project">
                <CalendarDays size={17} aria-hidden="true" />
                Request a discovery call
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
