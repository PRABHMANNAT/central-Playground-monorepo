import Link from "next/link";
import { ArrowLeft } from "lucide-react";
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

        <section className={booking.panel} aria-labelledby="call-form-title">
          <h1 id="call-form-title">Plan your call</h1>
          <ContactForm initialTopic="project" initialMessage="" callRequest />
        </section>
      </div>
    </main>
  );
}
