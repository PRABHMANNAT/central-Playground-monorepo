import Link from "next/link";
import { FieldGuide, MarginNote, pageMetadata } from "@/components/editorial/FieldGuide";
import { ArchiveIndex } from "@/components/editorial/ArchiveIndex";
import styles from "@/components/editorial/field-guide.module.css";

export const metadata = pageMetadata("Startup Graveyard", "Read sourced case files on companies that closed and products that disappeared. Search by company or industry and inspect the original announcement.", "/startup-graveyard");

export default function Archive() {
  return <FieldGuide section="Startup Graveyard" title="Startup Graveyard" intro="Explore the startups that closed, the products that disappeared and the decisions their teams described." aside={<MarginNote label="The collection"><p>Our goal is to document 300,000 startup stories. The public collection starts with the sourced cases below.</p></MarginNote>}>
    <ArchiveIndex />
    <div className={styles.body}><section id="method"><h2>How we write a case</h2>
      <p>Every file identifies the company or product, the event date and at least one first-party source. A company closure and a product shutdown have different consequences, so we record them separately. The editorial interpretation and interview question are ours.</p>
      <p>We count distinct published case files in this index. New entries need an attributable account, and we revise entries when better evidence appears. If a source is missing or a date looks wrong, <Link href="/contact?topic=correction">send a correction</Link> with the page and source.</p>
    </section></div>
  </FieldGuide>;
}
