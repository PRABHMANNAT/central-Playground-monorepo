import Image from "next/image";
import styles from "./AtlasQuote.module.css";

// Placeholder attribution and draft copy, pending a customer's approval.
export function AtlasQuote() {
  return <figure id="atlas-quote" className={styles.quote} aria-label="Draft Atlas testimonial">
    <figcaption>
      <Image className={styles.avatar} src="/research/atlas-portrait.png" alt="" width={48} height={48} />
      <div><span className={styles.name}>Oliver Bennett</span><span className={styles.role}>Research Architect · Forge AI</span><span className={styles.draft}>Draft testimonial</span></div>
      <span className={styles.rule} aria-hidden="true" />
    </figcaption>
    <blockquote>“Playground Atlas feels like having a great product team to bounce ideas off. It helps me figure out what to test, make sense of what I learn, and decide what to build next. It’s been well worth it.”</blockquote>
  </figure>;
}
