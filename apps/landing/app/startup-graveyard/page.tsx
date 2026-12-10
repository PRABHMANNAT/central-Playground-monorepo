import Link from "next/link";
import { ArrowDown, FolderOpen, Paperclip } from "lucide-react";
import { pageMetadata } from "@/components/editorial/FieldGuide";
import { ArchiveIndex } from "@/components/editorial/ArchiveIndex";
import { EvidenceDesk } from "@/components/editorial/EvidenceDesk";
import { archiveCases } from "@/lib/archive-cases";
import home from "../validation.module.css";
import styles from "./archive.module.css";

export const metadata = pageMetadata("Startup Graveyard", "Read sourced case files on companies that closed and products that disappeared. Search by company or industry and inspect the original announcement.", "/startup-graveyard");

export default function Archive() {
  return (
    <main id="main" className={home.page}>
      <section className={styles.hero} aria-labelledby="archive-title">
        <div className={styles.intro}>
          <p className={styles.kicker}>Playground field notes</p>
          <h1 id="archive-title">Startup <em>Graveyard</em></h1>
          <p className={styles.lead}>What happens when a product disappears? Read the shutdown notices, follow what happened next and take a question back to your own team.</p>
          <a className={home.primary} href="#case-index">Browse case files <ArrowDown size={16} aria-hidden="true" /></a>
        </div>
        <div className={styles.folder} aria-hidden="true">
          <div className={styles.folderBack} />
          {archiveCases.slice(0, 3).map(item => (
            <div key={item.slug} className={styles.slip}>
              <span>{item.year}</span><strong>{item.name}</strong>
            </div>
          ))}
          <div className={styles.pocket}><FolderOpen size={26} strokeWidth={1.4} /><span>The shutdown files</span></div>
          <Paperclip className={styles.clip} size={60} strokeWidth={1.3} />
        </div>
      </section>
      <ArchiveIndex />
      <EvidenceDesk />
      <section className={styles.method} id="method" aria-labelledby="method-title">
        <div>
          <h2 id="method-title">How we write a case</h2>
          <p>Each file starts with a dated event and a first-party source. We record whether a company closed or a product shut down. Then we add our reading of the evidence and a question you can use in an interview.</p>
          <p>We’ve published {archiveCases.length} case files toward our goal of documenting 300,000 startup stories. If you have a better source or spot an error, <Link href="/contact?topic=correction">send a correction</Link>.</p>
        </div>
      </section>
    </main>
  );
}
