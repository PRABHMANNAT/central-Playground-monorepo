import { ContactForm } from "@/components/editorial/ContactForm";
import { FieldGuide, pageMetadata } from "@/components/editorial/FieldGuide";

export const metadata = pageMetadata("Schedule a project call", "Request a 30-minute discovery call with the Playground Software Solutions team.", "/schedule-project");

export default function ScheduleProjectPage() {
  return (
    <FieldGuide
      section="Discovery call"
      title="Book a discovery call"
      intro="Tell us when you’re free for a 30-minute conversation about your project."
      back={{ href: "/tech-solutions", label: "Software Solutions" }}
    >
      <ContactForm initialTopic="project" initialMessage="" callRequest />
    </FieldGuide>
  );
}
