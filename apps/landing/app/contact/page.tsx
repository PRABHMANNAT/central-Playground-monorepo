import { ContactForm } from "@/components/editorial/ContactForm";
import { ProjectConversation } from "@/components/editorial/ProjectConversation";
import { FieldGuide, pageMetadata } from "@/components/editorial/FieldGuide";
import { archiveCases } from "@/lib/archive-cases";
import { isInquiryTopic } from "@/lib/contact-inquiry";

export const metadata = pageMetadata("Contact Playground", "Contact the Playground team about an archive correction, privacy request or product question.", "/contact");

export default async function Contact({ searchParams }: { searchParams: Promise<{topic?: string|string[]; case?: string|string[]}> }) {
  const query = await searchParams;
  const topic = isInquiryTopic(query.topic) ? query.topic : "general";
  const entry = topic === "correction" && archiveCases.find(item => item.slug === query.case);
  return <FieldGuide section="Contact" title="Contact Playground" intro="Ask about the workspace, suggest a correction to a case file or contact the team about your information.">
    <ProjectConversation messageHref="/contact?topic=project#contact-form" />
    <div id="contact-form" style={{ scrollMarginTop: 110 }}>
      <ContactForm initialTopic={topic} initialMessage={entry ? `Correction for ${entry.name}\n\n` : ""} />
    </div>
  </FieldGuide>;
}
