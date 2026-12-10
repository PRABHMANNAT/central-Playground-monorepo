"use client";

import { useState } from "react";
import { ArrowUpRight, FileText, FolderOpen } from "lucide-react";
import Link from "next/link";
import { archiveCases } from "@/lib/archive-cases";
import styles from "@/app/startup-graveyard/archive.module.css";

export function EvidenceDesk() {
  const [selectedSlug, setSelectedSlug] = useState(archiveCases[0].slug);
  const item = archiveCases.find(entry => entry.slug === selectedSlug)!;

  return (
    <section className={styles.desk} aria-labelledby="evidence-title">
      <div className={styles.deskInner}>
        <header className={styles.deskHeading}>
          <h2 id="evidence-title">Follow the evidence</h2>
          <label>Explore a case
            <select value={selectedSlug} onChange={event => setSelectedSlug(event.target.value)}>
              {archiveCases.map(entry => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
            </select>
          </label>
        </header>
        <div className={styles.flow}>
          <div className={styles.sources}>
            {item.sources.map(source => (
              <a key={source.url} href={source.url}><FileText size={19} aria-hidden="true" /><span><small>{source.publisher}</small>{source.title}</span><ArrowUpRight size={15} aria-hidden="true" /></a>
            ))}
          </div>
          <Link className={styles.hub} href={`/startup-graveyard/${item.slug}`}><FolderOpen size={27} aria-hidden="true" /><span>{item.name}</span></Link>
          <div className={styles.event}><small>Recorded outcome</small><strong>{item.outcome}</strong><span>{item.date}</span></div>
        </div>
      </div>
      <figure className={styles.prompt}>
        <figcaption>A question from the {item.name} file</figcaption>
        <blockquote>“{item.question}”</blockquote>
      </figure>
    </section>
  );
}
