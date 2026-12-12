import Link from "next/link";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { ContactForm } from "@/components/editorial/ContactForm";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import home from "../validation.module.css";
import styles from "../contact/contact.module.css";

export const metadata = pageMetadata(
  "Schedule a project call",
  "Request a 30-minute discovery call with the Playground Software Solutions team.",
  "/schedule-project",
);

export default function ScheduleProjectPage() {
  return (
    <main id="main" className={home.page}>
      <div className={`${styles.shell} ${styles.schedule}`}>
        <header className={styles.intro}>
          <Link className={styles.backLink} href="/tech-solutions">
            <ArrowLeft size={16} aria-hidden="true" /> Software Solutions
          </Link>
          <h1>Book a <em>discovery call.</em></h1>
          <p>Tell us when you’re free. We’ll check our calendar and confirm a time by email.</p>
        </header>

        <div className={styles.layout}>
          <section className={styles.panel} aria-labelledby="call-form-title">
            <h2 id="call-form-title">Plan your call</h2>
            <p className={styles.panelIntro}>Choose your preferred date and time in your local time zone.</p>
            <ContactForm initialTopic="project" initialMessage="" callRequest />
          </section>

          <aside className={styles.sidebar}>
            <span className={styles.icon}><CalendarDays size={22} aria-hidden="true" /></span>
            <h2>Start with your project</h2>
            <p>We’ll spend 30 minutes on what you want to build, who it’s for and what a useful first version could look like.</p>
            <div className={styles.sidebarBottom}>
              <h3>Have something to share?</h3>
              <p>Bring a brief, a sketch or an example of what you use today.</p>
              <Link className={styles.sideLink} href="/contact?topic=project#contact-form">Send a brief instead</Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
