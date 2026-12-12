import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, CalendarDays } from "lucide-react";
import { ContactForm } from "@/components/editorial/ContactForm";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import home from "../validation.module.css";
import styles from "../contact/contact.module.css";
import booking from "./schedule.module.css";

export const metadata = pageMetadata(
  "Schedule a project call",
  "Request a 30-minute discovery call with the Playground Software Solutions team.",
  "/schedule-project",
);

export default function ScheduleProjectPage() {
  return (
    <main id="main" className={`${home.page} ${booking.page}`}>
      <div className={`${styles.shell} ${styles.schedule} ${booking.shell}`}>
        <Link className={`${styles.backLink} ${booking.backLink}`} href="/tech-solutions">
          <ArrowLeft size={16} aria-hidden="true" /> Software Solutions
        </Link>

        <div className={booking.layout}>
          <section className={booking.panel} aria-labelledby="call-form-title">
            <h1 id="call-form-title">Plan your call</h1>
            <ContactForm initialTopic="project" initialMessage="" callRequest />
          </section>

          <aside className={booking.sidebar}>
            <div className={booking.details}>
              <h2>Talk through your project</h2>
              <p className={booking.duration}><CalendarDays size={16} aria-hidden="true" /> 30 minutes</p>
              <p className={booking.summary}>We’ll discuss what you want to build and where to start.</p>
              <Link className={styles.sideLink} href="/contact?topic=project#contact-form">
                Send a brief instead <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <Image className={booking.lamp} src="/schedule-project/street-lamp.webp" alt=""
              width={291} height={600} sizes="(max-width: 740px) 105px, 220px" />
          </aside>
        </div>
      </div>
    </main>
  );
}
